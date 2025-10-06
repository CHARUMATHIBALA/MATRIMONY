const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

// Debug environment variables
console.log('Environment variables loaded:');
console.log('MONGO_URI:', process.env.MONGO_URI);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Present' : 'Missing');

const app = express();
// CORS: allow frontend dev origin and credentials
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Basic request/response logger
app.use((req, res, next) => {
  const startedAtMs = Date.now();
  const { method, url } = req;
  const requestId = Math.random().toString(36).slice(2, 10);
  console.log(`[REQ ${requestId}]`, method, url, 'headers=', JSON.stringify({
    authorization: req.headers.authorization ? 'Bearer <redacted>' : undefined,
    'content-type': req.headers['content-type']
  }), 'body=', method !== 'GET' ? JSON.stringify(req.body) : undefined);

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const durationMs = Date.now() - startedAtMs;
    console.log(`[RES ${requestId}]`, method, url, res.statusCode, `${durationMs}ms`, 'body=', JSON.stringify(body));
    return originalJson(body);
  };

  next();
});

const User = require('./models/User');
const Shortlist = require('./models/Shortlist');
const Message = require('./models/Message');
const Testimonial = require('./models/Testimonial');
const Interest = require('./models/Interest');
const LoveStory = require('./models/LoveStory');
const CallSession = require('./models/CallSession');
const VoiceNote = require('./models/VoiceNote');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Provide safer defaults for local development
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/matrimony';
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// upload setup
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) { cb(null, Date.now() + '-' + file.originalname); }
});
if (!require('fs').existsSync(uploadDir)) require('fs').mkdirSync(uploadDir, { recursive: true });
const upload = multer({ storage });

app.use('/uploads', express.static(path.join(__dirname, uploadDir)));

// Healthcheck
app.get('/api/health', async (req, res) => {
  try {
    const state = mongoose.connection.readyState; // 1 = connected
    res.json({ ok: true, uptimeSec: Math.round(process.uptime()), mongoConnected: state === 1 });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
});

// auth middleware
function auth(req, res, next){
  const token = req.headers.authorization?.split(' ')[1];
  if(!token) return res.status(401).json({ error: 'No token' });
  try { const data = jwt.verify(token, JWT_SECRET); req.user = data; next(); } 
  catch(err){ res.status(401).json({ error: 'Invalid token' }); }
}
function adminOnly(req, res, next){ if(req.user?.isAdmin) return next(); return res.status(403).json({ error: 'Forbidden' }); }

// auth
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, age, gender } = req.body;
    
    // Comprehensive validation
    if (!name || !email || !password || !age || !gender) {
      return res.status(400).json({ 
        success: false,
        error: 'All required fields must be filled: name, email, password, age, and gender' 
      });
    }
    
    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        error: 'Please enter a valid email address' 
      });
    }
    
    // Password validation
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false,
        error: 'Password must be at least 6 characters long' 
      });
    }
    
    // Age validation
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
      return res.status(400).json({ 
        success: false,
        error: 'Age must be between 18 and 100' 
      });
    }
    
    // Gender validation
    if (!['male', 'female'].includes(gender)) {
      return res.status(400).json({ 
        success: false,
        error: 'Please select a valid gender' 
      });
    }
    
    // Check if user already exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ 
        success: false,
        error: 'An account with this email already exists. Please use a different email or try logging in.' 
      });
    }
    
    // Hash password
    const hash = await bcrypt.hash(password, 12);
    
    // Create user with validated data
    const userData = {
      ...req.body,
      email: email.toLowerCase(),
      age: ageNum,
      password: hash
    };
    
    const user = await User.create(userData);
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin }, 
      JWT_SECRET, 
      { expiresIn: '7d' }
    );
    
    // Return success response
    res.status(201).json({ 
      success: true,
      message: 'Account created successfully! Welcome to Matrimony!',
      token, 
      user: { 
        _id: user._id, 
        name: user.name, 
        email: user.email, 
        age: user.age,
        gender: user.gender,
        location: user.location,
        isAdmin: user.isAdmin,
        isPremium: user.isPremium || false
      } 
    });
    
  } catch(error) { 
    console.error('Registration error:', error); 
    
    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false,
        error: messages.join('. ') 
      });
    }
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false,
        error: 'An account with this email already exists' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Server error occurred. Please try again later.' 
    }); 
  }
});
app.post('/api/auth/login', async (req, res) => {
  try{ const { email,password } = req.body; const e = (email || '').toLowerCase(); const u = await User.findOne({ email: e }); if(!u) return res.status(400).json({ error:'invalid' });
    const ok = await bcrypt.compare(password, u.password || ''); if(!ok) return res.status(400).json({ error:'invalid' });
    if(u.isBlocked) return res.status(403).json({ error:'blocked' });
    const token = jwt.sign({ id:u._id, isAdmin:u.isAdmin }, JWT_SECRET, { expiresIn:'7d' });
    res.json({ token, user:{ _id:u._id, name:u.name, email:u.email, isAdmin:u.isAdmin, isPremium:u.isPremium } });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

// upload photo for profile (authenticated)
app.post('/api/me/photo', auth, upload.single('photo'), async (req, res) => {
  if(!req.file) return res.status(400).json({ error:'no file' });
  const url = '/uploads/' + req.file.filename;
  const user = await User.findByIdAndUpdate(req.user.id, { $push: { photos: url } }, { new:true }).select('-password');
  res.json(user);
});

// Set profile picture
app.post('/api/me/profile-picture', auth, upload.single('profilePicture'), async (req, res) => {
  try {
    if(!req.file) return res.status(400).json({ error:'no file' });
    const url = '/uploads/' + req.file.filename;
    const user = await User.findByIdAndUpdate(req.user.id, { profilePicture: url }, { new:true }).select('-password');
    res.json(user);
  } catch(e) {
    console.error(e);
    res.status(500).json({ error:'server' });
  }
});

// upload short intro video (up to ~30s, small files recommended)
app.post('/api/me/intro-video', auth, upload.single('video'), async (req, res) => {
  try {
    if(!req.file) return res.status(400).json({ error:'no file' });
    const url = '/uploads/' + req.file.filename;
    const user = await User.findByIdAndUpdate(req.user.id, { introVideo: url }, { new:true }).select('-password');
    res.json(user);
  } catch(e) {
    console.error(e);
    res.status(500).json({ error:'server' });
  }
});

// set verification flags (email/phone/aadhaar) - simulate verification flow
app.post('/api/me/verify', auth, async (req, res) => {
  try {
    const { type, value } = req.body || {};
    const update = {};
    if (type === 'email') update.isEmailVerified = !!value;
    else if (type === 'phone') update.isPhoneVerified = !!value;
    else if (type === 'aadhaar') update.isAadhaarVerified = !!value;
    else return res.status(400).json({ error: 'invalid verification type' });
    const user = await User.findByIdAndUpdate(req.user.id, update, { new:true }).select('-password');
    res.json(user);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error:'server' });
  }
});

// delete a photo from gallery
app.delete('/api/me/photo', auth, async (req, res) => {
  try {
    const { path: photoPath } = req.body || {};
    if (!photoPath) return res.status(400).json({ error: 'photo path required' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Normalize path to stored format (ensure leading slash)
    const normalized = photoPath.startsWith('/') ? photoPath : '/' + photoPath;

    // Remove from photos array
    user.photos = (user.photos || []).filter(p => p !== normalized);
    // If it is profilePicture, clear it
    if (user.profilePicture === normalized) {
      user.profilePicture = undefined;
    }
    await user.save();
    const sanitized = await User.findById(req.user.id).select('-password');
    res.json(sanitized);
  } catch (e) {
    console.error('Delete photo error:', e);
    res.status(500).json({ error: 'server' });
  }
});

// profiles with filters
app.get('/api/users', async (req, res) => {
  try{
    const q = {};
    if(req.query.ageMin) q.age = { $gte: parseInt(req.query.ageMin) };
    if(req.query.ageMax) q.age = Object.assign(q.age||{}, { $lte: parseInt(req.query.ageMax) });
    if(req.query.religion) q.religion = req.query.religion;
    if(req.query.caste) q.caste = req.query.caste;
    if(req.query.location) q.location = { $regex: req.query.location, $options: 'i' };
    if(req.query.gender) q.gender = req.query.gender;
    const users = await User.find(q).select('-email -phone -password');
    res.json(users);
  }catch(e){ res.status(500).json({ error:'server' }); }
});

// Get profiles for dashboard (gender-based filtering)
app.get('/api/dashboard/profiles', auth, async (req, res) => {
  try{
    const currentUser = await User.findById(req.user.id);
    if(!currentUser) return res.status(404).json({ error: 'User not found' });

    // Show opposite gender profiles
    const oppositeGender = currentUser.gender === 'male' ? 'female' : 'male';
    const q = { gender: oppositeGender, _id: { $ne: req.user.id } };

    // Filters
    if (req.query.ageMin) q.age = { $gte: parseInt(req.query.ageMin) };
    if (req.query.ageMax) q.age = Object.assign(q.age || {}, { $lte: parseInt(req.query.ageMax) });
    if (req.query.religion) q.religion = req.query.religion;
    if (req.query.caste) q.caste = req.query.caste;
    if (req.query.maritalStatus) q.maritalStatus = req.query.maritalStatus;
    if (req.query.education) q.education = req.query.education;
    if (req.query.occupation) q.occupation = req.query.occupation;
    if (req.query.motherTongue) q.motherTongue = req.query.motherTongue;
    if (req.query.location) q.location = { $regex: req.query.location, $options: 'i' };
    if (req.query.hasPhoto === 'true') {
      q.$or = [ { profilePicture: { $exists: true, $ne: null } }, { photos: { $exists: true, $not: { $size: 0 } } } ];
    }

    // Pagination
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    // Sorting
    // default: boosted first then recent
    const sortParam = String(req.query.sort || '').toLowerCase();
    let sort = { boostUntil: -1, createdAt: -1 };
    if (sortParam === 'recent') sort = { createdAt: -1 };
    else if (sortParam === 'ageasc') sort = { age: 1 };
    else if (sortParam === 'agedesc') sort = { age: -1 };
    else if (sortParam === 'verifiedfirst') sort = { isEmailVerified: -1, isPhoneVerified: -1, createdAt: -1 };

    const [total, items] = await Promise.all([
      User.countDocuments(q),
      User.find(q)
        .select('-email -phone -password')
        .sort(sort)
        .skip(skip)
        .limit(limit)
    ]);

    res.json({ items, total, page, limit });
  }catch(e){ console.error(e); res.status(500).json({ error:'server' }); }
});

// get my profile
app.get('/api/me', auth, async (req,res)=>{ const u = await User.findById(req.user.id).select('-password'); res.json(u); });

// update profile
app.put('/api/me', auth, async (req, res) => {
  try {
    const updateData = { ...req.body };
    
    // Remove sensitive fields that shouldn't be updated via this endpoint
    delete updateData.password;
    delete updateData.email;
    delete updateData.isAdmin;
    delete updateData.isBlocked;
    delete updateData.isPremium;
    
    // Validate gender if provided
    if (updateData.gender && !['male', 'female'].includes(updateData.gender)) {
      return res.status(400).json({ 
        error: 'Please select a valid gender (male or female)' 
      });
    }
    
    // Validate age if provided
    if (updateData.age) {
      const ageNum = parseInt(updateData.age);
      if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
        return res.status(400).json({ 
          error: 'Age must be between 18 and 100' 
        });
      }
      updateData.age = ageNum;
    }
    
    // Validate marital status if provided
    if (updateData.maritalStatus && !['single', 'divorced', 'widowed'].includes(updateData.maritalStatus)) {
      return res.status(400).json({ 
        error: 'Please select a valid marital status' 
      });
    }
    
    const user = await User.findByIdAndUpdate(
      req.user.id, 
      updateData, 
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Profile update error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed: ' + Object.values(error.errors).map(e => e.message).join(', ')
      });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Shortlist endpoints
app.post('/api/shortlist', auth, async (req,res)=>{
  const { to } = req.body;
  if(!to) return res.status(400).json({ error:'to required' });
  await Shortlist.create({ from: req.user.id, to });
  res.json({ ok:true });
});
app.get('/api/shortlist/my', auth, async (req,res)=>{
  const list = await Shortlist.find({ from: req.user.id }).populate('to','name age location photos');
  res.json(list);
});

// Messaging (simple)
// send message
app.post('/api/message', auth, async (req,res)=>{
  const { to, text } = req.body;
  if(!to || !text) return res.status(400).json({ error:'to+text required' });
  const m = await Message.create({ from: req.user.id, to, text });
  res.json(m);
});
// get messages between me and other
app.get('/api/messages/:other', auth, async (req,res)=>{
  const other = req.params.other;
  const msgs = await Message.find({ $or: [ { from: req.user.id, to: other }, { from: other, to: req.user.id } ] }).sort('createdAt');
  res.json(msgs);
});

// Testimonials
app.post('/api/testimonial', auth, async (req,res)=>{
  try {
    const { story } = req.body;
    if(!story) return res.status(400).json({ error: 'Story is required' });
    
    const user = await User.findById(req.user.id);
    const t = await Testimonial.create({ 
      name: user.name, 
      story, 
      photo: user.profilePicture || user.photos?.[0],
      userId: req.user.id
    });
    res.json(t);
  } catch(e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
});
app.get('/api/testimonials', async (req,res)=>{
  const t = await Testimonial.find().sort('-createdAt').limit(20);
  res.json(t);
});

// Love Stories CRUD (basic)
app.post('/api/love-stories', auth, async (req, res) => {
  try {
    const { coupleNames, story, photos, weddingDate } = req.body || {};
    if (!coupleNames || !story) return res.status(400).json({ error: 'coupleNames and story required' });
    const ls = await LoveStory.create({ coupleNames, story, photos: photos || [], weddingDate });
    res.json(ls);
  } catch (e) { console.error(e); res.status(500).json({ error: 'server' }); }
});
app.get('/api/love-stories', async (req, res) => {
  const list = await LoveStory.find().sort('-createdAt').limit(50);
  res.json(list);
});
app.delete('/api/love-stories/:id', auth, adminOnly, async (req, res) => {
  await LoveStory.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Horoscope match (simple zodiac compatibility)
function zodiacCompatibility(a, b){
  if(!a || !b) return 0;
  const pairs = new Set([
    'aries-leo','leo-aries','aries-sagittarius','sagittarius-aries',
    'taurus-virgo','virgo-taurus','taurus-capricorn','capricorn-taurus',
    'gemini-libra','libra-gemini','gemini-aquarius','aquarius-gemini',
    'cancer-scorpio','scorpio-cancer','cancer-pisces','pisces-cancer'
  ]);
  const key = `${a.toLowerCase()}-${b.toLowerCase()}`;
  if(pairs.has(key)) return 90;
  if(a.toLowerCase() === b.toLowerCase()) return 75;
  return 55;
}
app.post('/api/horoscope/match', auth, async (req, res) => {
  try{
    const { myZodiac, otherZodiac } = req.body || {};
    if(!myZodiac || !otherZodiac) return res.status(400).json({ error: 'myZodiac and otherZodiac required' });
    const score = zodiacCompatibility(myZodiac, otherZodiac);
    res.json({ score });
  }catch(e){ console.error(e); res.status(500).json({ error: 'server' }); }
});

// Wedding vendors suggestions (static examples)
app.get('/api/vendors/suggestions', async (req, res) => {
  const { location } = req.query || {};
  const city = (location || 'Chennai').toLowerCase();
  const vendors = [
    { category: 'Hall', name: 'Grand Palace Convention', city: 'Chennai', rating: 4.7 },
    { category: 'Makeup', name: 'Blush & Glow Studio', city: 'Chennai', rating: 4.6 },
    { category: 'Photography', name: 'EverAfter Frames', city: 'Chennai', rating: 4.8 }
  ].filter(v => v.city.toLowerCase() === city);
  res.json(vendors);
});

// Helper: check mutual interest acceptance
async function hasMutualAcceptance(userA, userB){
  const incoming = await Interest.findOne({ from: userB, to: userA, status: 'accepted' });
  const outgoing = await Interest.findOne({ from: userA, to: userB, status: 'accepted' });
  return !!(incoming && outgoing);
}

// Calls: create 5-min session (requires mutual acceptance)
app.post('/api/call/create', auth, async (req, res) => {
  try{
    const { to, type, provider } = req.body || {};
    if(!to) return res.status(400).json({ error: 'to required' });
    const ok = await hasMutualAcceptance(req.user.id, to);
    if(!ok) return res.status(403).json({ error: 'mutual_interest_required' });
    const expiresAt = new Date(Date.now() + 5*60*1000);
    const roomId = Math.random().toString(36).slice(2,10);
    const token = Math.random().toString(36).slice(2,14);
    const sess = await CallSession.create({ caller: req.user.id, callee: to, type: type || 'video', provider: provider || 'webrtc', roomId, token, expiresAt });
    res.json({ roomId: sess.roomId, token: sess.token, provider: sess.provider, type: sess.type, expiresAt: sess.expiresAt });
  }catch(e){ console.error(e); res.status(500).json({ error: 'server' }); }
});

// Calls: get latest session with someone (for callee)
app.get('/api/call/with/:other', auth, async (req, res) => {
  const other = req.params.other;
  const now = new Date();
  const sess = await CallSession.findOne({ callee: req.user.id, caller: other, expiresAt: { $gt: now } }).sort('-createdAt');
  if(!sess) return res.status(404).json({ error: 'not_found' });
  res.json({ roomId: sess.roomId, token: sess.token, provider: sess.provider, type: sess.type, expiresAt: sess.expiresAt });
});

// Voice notes: upload (multer)
const audioUpload = upload.single('audio');
app.post('/api/voice-note', auth, (req, res) => {
  audioUpload(req, res, async (err) => {
    if(err) return res.status(400).json({ error: 'upload_failed' });
    try{
      const { to } = req.body || {};
      if(!to) return res.status(400).json({ error: 'to required' });
      if(!req.file) return res.status(400).json({ error: 'no file' });
      const audioPath = '/uploads/' + req.file.filename;
      // Stub transcription/translation
      const transcript = 'Auto transcript (stub)';
      const translation = 'Auto translation (stub)';
      const vn = await VoiceNote.create({ from: req.user.id, to, audioPath, transcript, translation });
      res.json(vn);
    }catch(e){ console.error(e); res.status(500).json({ error: 'server' }); }
  });
});
app.get('/api/voice-notes/:other', auth, async (req, res) => {
  const other = req.params.other;
  const list = await VoiceNote.find({ $or: [ { from: req.user.id, to: other }, { from: other, to: req.user.id } ] }).sort('-createdAt');
  res.json(list);
});

// Kundli/Jathagam 36-point score using DOBs (stub calculation)
function kundliScoreFromDOB(dobStr){
  if(!dobStr) return 0;
  const d = new Date(dobStr);
  const seed = (d.getFullYear()*100 + (d.getMonth()+1)*10 + d.getDate()) % 36;
  return seed;
}
app.post('/api/horoscope/kundli', auth, async (req, res) => {
  try{
    const { brideDOB, groomDOB } = req.body || {};
    if(!brideDOB || !groomDOB) return res.status(400).json({ error: 'brideDOB and groomDOB required' });
    const a = kundliScoreFromDOB(brideDOB);
    const b = kundliScoreFromDOB(groomDOB);
    let total = (a + b) % 37; // 0..36
    if(total === 0) total = 18; // avoid zero
    res.json({ score: total, max: 36, verdict: total >= 23 ? 'good' : 'average' });
  }catch(e){ console.error(e); res.status(500).json({ error: 'server' }); }
});

// Premium: Boost profile for 7 days
app.post('/api/premium/boost', auth, async (req, res) => {
  try {
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    const user = await User.findById(req.user.id);
    const base = user.boostUntil && user.boostUntil > new Date() ? user.boostUntil : new Date();
    const boostUntil = new Date(base.getTime() + sevenDaysMs);
    user.boostUntil = boostUntil;
    await user.save();
    const sanitized = await User.findById(user._id).select('-password');
    res.json({ ok: true, boostUntil: user.boostUntil, user: sanitized });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
});

// Premium: Contact unlock subscription (30 days)
app.post('/api/premium/unlock-contacts', auth, async (req, res) => {
  try {
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const user = await User.findById(req.user.id);
    const base = user.contactUnlockUntil && user.contactUnlockUntil > new Date() ? user.contactUnlockUntil : new Date();
    const contactUnlockUntil = new Date(base.getTime() + thirtyDaysMs);
    user.contactUnlockUntil = contactUnlockUntil;
    await user.save();
    const sanitized = await User.findById(user._id).select('-password');
    res.json({ ok: true, contactUnlockUntil: user.contactUnlockUntil, user: sanitized });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
});

// Contacts: fetch phone/email of a user if subscriber
app.get('/api/users/:id/contact', auth, async (req, res) => {
  try {
    const me = await User.findById(req.user.id);
    const allowed = me.contactUnlockUntil && me.contactUnlockUntil > new Date();
    if (!allowed) return res.status(403).json({ error: 'subscription_required' });
    const target = await User.findById(req.params.id).select('email phone name _id');
    if (!target) return res.status(404).json({ error: 'not_found' });
    res.json({ email: target.email, phone: target.phone, name: target.name, _id: target._id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
});

// Interests: send a gift/interest
app.post('/api/interest', auth, async (req, res) => {
  try {
    const { to, type, message } = req.body || {};
    if (!to) return res.status(400).json({ error: 'to required' });
    const interest = await Interest.create({ from: req.user.id, to, type: type || 'heart', message });
    const populated = await Interest.findById(interest._id)
      .populate('from', 'name age location profilePicture photos')
      .populate('to', 'name');
    res.json(populated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
});

// Interests: respond accept/reject
app.post('/api/interest/:id/respond', auth, async (req, res) => {
  try {
    const { action } = req.body || {};
    const interest = await Interest.findById(req.params.id);
    if (!interest) return res.status(404).json({ error: 'not_found' });
    if (String(interest.to) !== String(req.user.id)) return res.status(403).json({ error: 'forbidden' });
    if (action === 'accept') interest.status = 'accepted';
    else if (action === 'reject') interest.status = 'rejected';
    else return res.status(400).json({ error: 'invalid_action' });
    await interest.save();
    res.json(interest);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
});

// Interests: reply (create a message back to the sender)
app.post('/api/interest/:id/reply', auth, async (req, res) => {
  try {
    const { text, publish } = req.body || {};
    if (!text || !text.trim()) return res.status(400).json({ error: 'text_required' });
    const interest = await Interest.findById(req.params.id);
    if (!interest) return res.status(404).json({ error: 'not_found' });
    if (String(interest.to) !== String(req.user.id)) return res.status(403).json({ error: 'forbidden' });

    // Create a direct message as the reply
    const message = await Message.create({ from: req.user.id, to: interest.from, text: String(text).trim() });

    // Optionally: if publish flag is set, we might create a testimonial or public note in future
    // For now, we ignore publish and just acknowledge success
    res.json({ ok: true, messageId: message._id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server' });
  }
});

// Interests: lists
app.get('/api/interests/incoming', auth, async (req, res) => {
  const list = await Interest.find({ to: req.user.id }).sort('-createdAt').populate('from', 'name age location profilePicture photos');
  res.json(list);
});
app.get('/api/interests/sent', auth, async (req, res) => {
  const list = await Interest.find({ from: req.user.id }).sort('-createdAt').populate('to', 'name profilePicture photos');
  res.json(list);
});

// Admin endpoints
app.get('/api/admin/users', auth, adminOnly, async (req,res)=>{ const users = await User.find().select('-password'); res.json(users); });
app.post('/api/admin/block', auth, adminOnly, async (req,res)=>{ const { userId, block } = req.body; await User.findByIdAndUpdate(userId, { isBlocked: !!block }); res.json({ ok:true }); });
// analytics: counts
app.get('/api/admin/analytics', auth, adminOnly, async (req,res)=>{
  const users = await User.countDocuments();
  const premium = await User.countDocuments({ isPremium:true });
  const testimonials = await Testimonial.countDocuments();
  res.json({ users, premium, testimonials });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=>console.log('Server running on', PORT));
