const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female'], required: true },
  religion: String,
  caste: String,
  occupation: String,
  income: String,
  education: String,
  location: String,
  photos: [String],
  bio: String,
  email: { type: String, unique: true, required: true },
  phone: String,
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  isPremium: { type: Boolean, default: false },
  profilePicture: String, // Main profile picture
  height: String,
  weight: String,
  maritalStatus: { type: String, enum: ['single', 'divorced', 'widowed'], default: 'single' },
  motherTongue: String,
  // Enhancements
  isEmailVerified: { type: Boolean, default: false },
  isPhoneVerified: { type: Boolean, default: false },
  isAadhaarVerified: { type: Boolean, default: false },
  introVideo: String,
  hobbies: [String],
  likes: [String],
  zodiac: String,
  // Premium features
  boostUntil: { type: Date },
  contactUnlockUntil: { type: Date },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('User', UserSchema);
