import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

export default function ProfileEdit(){ 
  const [me, setMe] = useState(null); 
  const [form, setForm] = useState({}); 
  const [loading, setLoading] = useState(false);
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const nav = useNavigate();

  useEffect(() => { 
    const token = localStorage.getItem('token'); 
    if(!token){ 
      nav('/login'); 
      return; 
    } 
    
    axios.get(`${API_BASE}/api/me`, { 
      headers:{ Authorization:'Bearer '+token } 
    }).then(r => { 
      setMe(r.data); 
      setForm(r.data); 
    }).catch(() => nav('/login')); 
  }, [nav]);

  async function save(){ 
    setLoading(true);
    try {
      const token = localStorage.getItem('token'); 
      const response = await axios.put(`${API_BASE}/api/me`, form, { 
        headers:{ Authorization:'Bearer '+token } 
      }); 
      setMe(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      alert('Profile updated successfully!'); 
    } catch (error) {
      console.error('Profile update error:', error);
      const errorMessage = error.response?.data?.error || 'Error updating profile';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  async function uploadIntroVideo(e){
    const file = e.target.files[0];
    if (!file) return;
    setUploadingVideo(true);
    try {
      const fd = new FormData();
      fd.append('video', file);
      const token = localStorage.getItem('token');
      const r = await axios.post(`${API_BASE}/api/me/intro-video`, fd, {
        headers: { Authorization: 'Bearer ' + token, 'Content-Type':'multipart/form-data' }
      });
      setMe(r.data);
      setForm(r.data);
      alert('Intro video uploaded!');
    } catch (e) {
      alert('Error uploading video');
    } finally { setUploadingVideo(false); }
  }

  async function uploadProfilePicture(e){ 
    const file = e.target.files[0]; 
    if (!file) return;
    
    setUploadingProfile(true);
    try {
      const fd = new FormData(); 
      fd.append('profilePicture', file); 
      const token = localStorage.getItem('token'); 
      const r = await axios.post(`${API_BASE}/api/me/profile-picture`, fd, { 
        headers:{ 
          Authorization:'Bearer '+token, 
          'Content-Type':'multipart/form-data' 
        } 
      }); 
      setMe(r.data); 
      setForm(r.data);
      localStorage.setItem('user', JSON.stringify(r.data));
      alert('Profile picture updated!');
    } catch (error) {
      alert('Error uploading profile picture');
    } finally {
      setUploadingProfile(false);
    }
  }

  async function uploadGalleryPhoto(e){ 
    const file = e.target.files[0]; 
    if (!file) return;
    
    setUploadingGallery(true);
    try {
      const fd = new FormData(); 
      fd.append('photo', file); 
      const token = localStorage.getItem('token'); 
      const r = await axios.post(`${API_BASE}/api/me/photo`, fd, { 
        headers:{ 
          Authorization:'Bearer '+token, 
          'Content-Type':'multipart/form-data' 
        } 
      }); 
      setMe(r.data); 
      setForm(r.data);
      alert('Photo added to gallery!');
    } catch (error) {
      alert('Error uploading photo');
    } finally {
      setUploadingGallery(false);
    }
  }

  async function deleteGalleryPhoto(photoPath){
    const ok = window.confirm('Remove this photo from your gallery?');
    if(!ok) return;
    try {
      const token = localStorage.getItem('token');
      const r = await axios.delete(`${API_BASE}/api/me/photo`, {
        headers: { Authorization: 'Bearer ' + token },
        data: { path: photoPath }
      });
      setMe(r.data);
      setForm(r.data);
    } catch (e) {
      alert('Error deleting photo');
    }
  }

  const getProfileImageUrl = () => {
    if (me?.profilePicture) {
      return `${API_BASE}${me.profilePicture}`;
    }
    if (me?.photos && me.photos.length > 0) {
      return `${API_BASE}${me.photos[0]}`;
    }
    return '/placeholder.png';
  };

  if(!me) return (
    <div className="min-vh-100">
      <Navbar />
      <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-3"></div>
          <p className="text-muted">Loading profile...</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-vh-100">
      <Navbar />
      <div className="min-vh-100 bg-light py-4">
        <div className="container">
          <h1 className="display-5 fw-bold text-dark mb-4">Edit Profile</h1>
          
          <div className="row g-4">
            {/* Profile Picture Section */}
            <div className="col-lg-4">
              <div className="card">
                <div className="card-body text-center">
                  <h2 className="h5 fw-semibold text-dark mb-4">Profile Picture</h2>
                  
                  <div className="profile-initials-lg mx-auto mb-4">
                    <img
                      src={getProfileImageUrl()}
                      alt="Profile"
                      className="w-100 h-100 rounded-circle object-fit-cover"
                      onError={(e) => {
                        e.target.src = '/placeholder.png';
                      }}
                    />
                  </div>
                  
                  <label className="btn btn-primary">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={uploadProfilePicture}
                      className="d-none"
                      disabled={uploadingProfile}
                    />
                    {uploadingProfile ? 'Uploading...' : 'Change Picture'}
                  </label>
                </div>

                {/* Gallery Section */}
                <div className="mt-4">
                  <h3 className="h6 fw-semibold text-dark mb-3">Photo Gallery</h3>
                  
                  <div className="row g-2 mb-3">
                    {me.photos?.map((photo, index) => (
                      <div key={index} className="col-6">
                        <div className="ratio ratio-1x1 rounded overflow-hidden bg-light">
                            <img
                            src={`${API_BASE}${photo}`}
                            alt={`Gallery ${index + 1}`}
                            className="object-fit-cover"
                            onError={(e) => {
                              e.target.src = '/placeholder.png';
                            }}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-light position-absolute m-1"
                            onClick={() => deleteGalleryPhoto(photo)}
                            title="Remove photo"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <label className="btn btn-outline-primary w-100">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        // Upload sequentially for simplicity
                        (async () => {
                          for (const f of files) {
                            const evt = { target: { files: [f] } };
                            await uploadGalleryPhoto(evt);
                          }
                        })();
                        e.target.value = '';
                      }}
                      className="d-none"
                      disabled={uploadingGallery}
                    />
                    {uploadingGallery ? 'Uploading...' : '+ Add Photo(s)'}
                  </label>
                </div>

                {/* Intro Video Section */}
                <div className="mt-4">
                  <h3 className="h6 fw-semibold text-dark mb-3">Intro Video (30s)</h3>
                  {me.introVideo ? (
                    <div className="ratio ratio-16x9 rounded overflow-hidden bg-dark mb-2">
                      <video src={`${API_BASE}${me.introVideo}`} controls style={{ width: '100%', height: '100%' }} />
                    </div>
                  ) : (
                    <p className="text-muted">No intro video uploaded.</p>
                  )}
                  <label className="btn btn-outline-secondary w-100">
                    <input type="file" accept="video/*" onChange={uploadIntroVideo} className="d-none" disabled={uploadingVideo} />
                    {uploadingVideo ? 'Uploading...' : (me.introVideo ? 'Replace Video' : 'Upload Video')}
                  </label>
                </div>
              </div>
            </div>

            {/* Profile Details Form */}
            <div className="col-lg-8">
              <div className="card">
                <div className="card-body">
                  <h2 className="h5 fw-semibold text-dark mb-4">Personal Information</h2>
                  {/* Basic Information */}
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="name"
                          type="text"
                          placeholder='Full Name' 
                          value={form.name || ''} 
                          onChange={e => setForm({...form, name: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="name">Full Name</label>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="age"
                          type="number"
                          placeholder='Age' 
                          value={form.age || ''} 
                          onChange={e => setForm({...form, age: parseInt(e.target.value) || ''})}
                          className="form-control"
                        />
                        <label htmlFor="age">Age</label>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <select 
                          id="gender"
                          value={form.gender || ''} 
                          onChange={e => setForm({...form, gender: e.target.value})}
                          className={`form-select ${form.gender ? 'has-value' : ''}`}
                        >
                          <option value="">Select Gender</option>
                          <option value="female">👰 Bride</option>
                          <option value="male">🤵 Groom</option>
                        </select>
                        <label htmlFor="gender">Gender</label>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="location"
                          type="text"
                          placeholder='City, State' 
                          value={form.location || ''} 
                          onChange={e => setForm({...form, location: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="location">Location</label>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="phone"
                          type="tel"
                          placeholder='Phone Number' 
                          value={form.phone || ''} 
                          onChange={e => setForm({...form, phone: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="phone">Phone Number</label>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="weight"
                          type="text"
                          placeholder='Weight' 
                          value={form.weight || ''} 
                          onChange={e => setForm({...form, weight: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="weight">Weight</label>
                      </div>
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="education"
                          type="text"
                          placeholder='Highest Education' 
                          value={form.education || ''} 
                          onChange={e => setForm({...form, education: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="education">Education</label>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="occupation"
                          type="text"
                          placeholder='Job Title' 
                          value={form.occupation || ''} 
                          onChange={e => setForm({...form, occupation: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="occupation">Occupation</label>
                      </div>
                    </div>
                  </div>

                  <div className="form-floating mb-3">
                    <input 
                      id="income"
                      type="text"
                      placeholder='e.g., 5-10 Lakhs' 
                      value={form.income || ''} 
                      onChange={e => setForm({...form, income: e.target.value})}
                      className="form-control"
                    />
                    <label htmlFor="income">Annual Income</label>
                  </div>

                  {/* Personal Details */}
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="religion"
                          type="text"
                          placeholder='Religion' 
                          value={form.religion || ''} 
                          onChange={e => setForm({...form, religion: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="religion">Religion</label>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="caste"
                          type="text"
                          placeholder='Caste' 
                          value={form.caste || ''} 
                          onChange={e => setForm({...form, caste: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="caste">Caste</label>
                      </div>
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input 
                          id="height"
                          type="text"
                          placeholder="e.g., 5'6&quot;" 
                          value={form.height || ''} 
                          onChange={e => setForm({...form, height: e.target.value})}
                          className="form-control"
                        />
                        <label htmlFor="height">Height</label>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <div className="form-floating">
                        <select 
                          id="maritalStatus"
                          value={form.maritalStatus || ''} 
                          onChange={e => setForm({...form, maritalStatus: e.target.value})}
                          className={`form-select ${form.maritalStatus ? 'has-value' : ''}`}
                        >
                          <option value="">Select Status</option>
                          <option value="single">Single</option>
                          <option value="divorced">Divorced</option>
                          <option value="widowed">Widowed</option>
                        </select>
                        <label htmlFor="maritalStatus">Marital Status</label>
                      </div>
                    </div>
                  </div>

                  <div className="form-floating mb-3">
                    <input 
                      id="motherTongue"
                      type="text"
                      placeholder='Mother Tongue' 
                      value={form.motherTongue || ''} 
                      onChange={e => setForm({...form, motherTongue: e.target.value})}
                      className="form-control"
                    />
                    <label htmlFor="motherTongue">Mother Tongue</label>
                  </div>

                  {/* Bio */}
                  <div className="form-floating mb-4">
                    <textarea 
                      id="bio"
                      placeholder='Tell us about yourself...' 
                      value={form.bio || ''} 
                      onChange={e => setForm({...form, bio: e.target.value})}
                      rows="4"
                      className="form-control"
                      style={{height: '120px', resize: 'none'}}
                    />
                    <label htmlFor="bio">About Me</label>
                  </div>

                  <h2 className="h5 fw-semibold text-dark mb-3">Interests & Compatibility</h2>
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          id="hobbies"
                          type="text"
                          placeholder='e.g., music, travel, cooking'
                          value={(form.hobbies || []).join(', ')}
                          onChange={e => setForm({...form, hobbies: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                          className="form-control"
                        />
                        <label htmlFor="hobbies">Hobbies (comma-separated)</label>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="form-floating">
                        <input
                          id="likes"
                          type="text"
                          placeholder='e.g., movies, cricket, hiking'
                          value={(form.likes || []).join(', ')}
                          onChange={e => setForm({...form, likes: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})}
                          className="form-control"
                        />
                        <label htmlFor="likes">Likes (comma-separated)</label>
                      </div>
                    </div>
                  </div>
                  <div className="form-floating mb-3">
                    <select
                      id="zodiac"
                      className={`form-select ${form.zodiac ? 'has-value' : ''}`}
                      value={form.zodiac || ''}
                      onChange={e => setForm({...form, zodiac: e.target.value})}
                    >
                      <option value="">Select Zodiac</option>
                      <option value="aries">Aries</option>
                      <option value="taurus">Taurus</option>
                      <option value="gemini">Gemini</option>
                      <option value="cancer">Cancer</option>
                      <option value="leo">Leo</option>
                      <option value="virgo">Virgo</option>
                      <option value="libra">Libra</option>
                      <option value="scorpio">Scorpio</option>
                      <option value="sagittarius">Sagittarius</option>
                      <option value="capricorn">Capricorn</option>
                      <option value="aquarius">Aquarius</option>
                      <option value="pisces">Pisces</option>
                    </select>
                    <label htmlFor="zodiac">Zodiac</label>
                  </div>

                  <h2 className="h5 fw-semibold text-dark mb-3">Verification</h2>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <button type="button" className={`btn btn-sm ${me.isEmailVerified ? 'btn-success' : 'btn-outline-secondary'}`} onClick={async ()=>{
                      const token = localStorage.getItem('token');
                      const r = await axios.post(`${API_BASE}/api/me/verify`, { type:'email', value: true }, { headers:{ Authorization:'Bearer '+token } });
                      setMe(r.data); setForm(r.data);
                    }}>Email {me.isEmailVerified ? 'Verified ✓' : 'Verify'}</button>
                    <button type="button" className={`btn btn-sm ${me.isPhoneVerified ? 'btn-success' : 'btn-outline-secondary'}`} onClick={async ()=>{
                      const token = localStorage.getItem('token');
                      const r = await axios.post(`${API_BASE}/api/me/verify`, { type:'phone', value: true }, { headers:{ Authorization:'Bearer '+token } });
                      setMe(r.data); setForm(r.data);
                    }}>Phone {me.isPhoneVerified ? 'Verified ✓' : 'Verify'}</button>
                    <button type="button" className={`btn btn-sm ${me.isAadhaarVerified ? 'btn-success' : 'btn-outline-secondary'}`} onClick={async ()=>{
                      const token = localStorage.getItem('token');
                      const r = await axios.post(`${API_BASE}/api/me/verify`, { type:'aadhaar', value: true }, { headers:{ Authorization:'Bearer '+token } });
                      setMe(r.data); setForm(r.data);
                    }}>Aadhaar {me.isAadhaarVerified ? 'Verified ✓' : 'Verify'}</button>
                  </div>

                  <button 
                    type="button"
                    onClick={save}
                    disabled={loading}
                    className="btn btn-primary w-100 py-3 fw-semibold"
                  >
                    {loading ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
