import React, { useState } from 'react';
import VideoCallOverlay from './VideoCallOverlay';
import axios from 'axios';

const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

export default function ProfileModal({ profile, onClose }){
  const [msg, setMsg] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  const profileImages = [
    profile.profilePicture,
    ...(profile.photos || [])
  ].filter(Boolean);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder.png';
    return imagePath.startsWith('http') ? imagePath : `${API_BASE}${imagePath}`;
  };

  // Your existing functions remain the same...
  async function shortlist(){ 
    const token = localStorage.getItem('token'); 
    if(!token){ 
      alert('Please login first'); 
      return; 
    } 
    
    setLoading(true);
    try {
      await axios.post('http://localhost:4000/api/shortlist', 
        { to: profile._id }, 
        { headers:{ Authorization:'Bearer '+token } }
      ); 
      alert('Profile shortlisted successfully!'); 
    } catch (error) {
      alert('Error shortlisting profile');
    } finally {
      setLoading(false);
    }
  }

  async function sendInterest(type = 'heart'){
    const token = localStorage.getItem('token');
    if(!token){ alert('Please login first'); return; }
    const shortMsg = prompt('Add a short message (optional, 200 chars):') || '';
    setLoading(true);
    try{
      await axios.post(`${API_BASE}/api/interest`, { to: profile._id, type, message: shortMsg?.slice(0,200) }, { headers:{ Authorization:'Bearer '+token } });
      alert('Interest sent! The user will be notified.');
    }catch(e){
      alert('Failed to send interest');
    }finally{
      setLoading(false);
    }
  }

  async function viewContact(){
    const token = localStorage.getItem('token');
    if(!token){ alert('Please login first'); return; }
    try{
      const r = await axios.get(`${API_BASE}/api/users/${profile._id}/contact`, { headers:{ Authorization:'Bearer '+token } });
      alert(`Email: ${r.data.email || '-'}\nPhone: ${r.data.phone || '-'}`);
    }catch(e){
      if(e?.response?.status === 403) alert('Please unlock contacts to view details.'); else alert('Failed to fetch contact');
    }
  }

  async function horoscopeMatch(){
    const token = localStorage.getItem('token');
    if(!token){ alert('Please login first'); return; }
    try{
      const my = JSON.parse(localStorage.getItem('user') || '{}');
      if(!my?.zodiac || !profile?.zodiac){
        alert('Zodiac not available for one of the profiles');
        return;
      }
      const r = await axios.post(`${API_BASE}/api/horoscope/match`, { myZodiac: my.zodiac, otherZodiac: profile.zodiac }, { headers:{ Authorization:'Bearer '+token } });
      alert(`Horoscope Match Score: ${r.data.score}%`);
    }catch(e){
      alert('Failed to compute horoscope match');
    }
  }

  async function requestVideoCall(){
    const token = localStorage.getItem('token');
    if(!token){ alert('Please login first'); return; }
    try{
      const r = await axios.post(`${API_BASE}/api/call/create`, { to: profile._id, type: 'video', provider: 'webrtc' }, { headers:{ Authorization:'Bearer '+token } });
      setShowCall(true);
      // Emit a dummy incoming-call notification for the other user (simulated)
      const meUser = JSON.parse(localStorage.getItem('user') || '{}');
      setTimeout(() => {
        const event = new CustomEvent('incoming-call', { detail: { from: { name: meUser?.name || 'Caller', avatar: getImageUrl(meUser?.profilePicture || meUser?.photos?.[0]) } } });
        window.dispatchEvent(event);
      }, 800);
    }catch(e){
      if(e?.response?.status === 403) alert('Video call requires mutual accepted interest.'); else alert('Failed to create call');
    }
  }

  const [showCall, setShowCall] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);

  async function sendVoiceNote(file){
    const token = localStorage.getItem('token');
    if(!token){ alert('Please login first'); return; }
    const form = new FormData();
    form.append('audio', file);
    form.append('to', profile._id);
    try{
      await axios.post(`${API_BASE}/api/voice-note`, form, { headers:{ Authorization:'Bearer '+token } });
      alert('Voice note sent');
    }catch(e){
      alert('Failed to send voice note');
    }
  }

  async function send(){ 
    const token = localStorage.getItem('token'); 
    if(!token){ 
      alert('Please login first'); 
      return; 
    }
    if(!msg.trim()) {
      alert('Please enter a message');
      return;
    }
    
    setLoading(true);
    try {
      await axios.post('http://localhost:4000/api/message', 
        { to: profile._id, text: msg }, 
        { headers:{ Authorization:'Bearer '+token } }
      ); 
      alert('Message sent successfully!'); 
      setMsg(''); 
    } catch (error) {
      alert('Error sending message');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="modal d-block profile-modal-overlay">
        <div className="modal-dialog modal-xl modal-dialog-scrollable">
          <div className="modal-content profile-modal-content">
            {/* Enhanced Header */}
            <div className="profile-header">
              <div 
                className="profile-header-bg"
                style={{ 
                  backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.5)), url('${getImageUrl(profileImages[0])}')` 
                }}
              ></div>
              
              <div className="profile-header-content">
                <div className="d-flex align-items-start justify-content-between w-100">
                  <div className="d-flex align-items-start gap-4">
                    <div className="profile-avatar-container">
                      <div className="profile-avatar">
                        <img
                          src={getImageUrl(profile.profilePicture || profile.photos?.[0])}
                          alt={profile.name}
                          onError={(e)=>{ e.target.src = '/placeholder.png'; }}
                        />
                        {(profile.isEmailVerified || profile.isPhoneVerified || profile.isAadhaarVerified) && (
                          <div className="verified-badge">
                            <i className="bi bi-patch-check-fill"></i>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="profile-info">
                      <div className="d-flex align-items-center gap-3 mb-2">
                        <h1 className="profile-name">{profile.name}</h1>
                        <span className="profile-age">{profile.age} years</span>
                      </div>
                      
                      <div className="profile-meta">
                        {profile.location && (
                          <span className="meta-item">
                            <i className="bi bi-geo-alt"></i>
                            {profile.location}
                          </span>
                        )}
                        {profile.occupation && (
                          <span className="meta-item">
                            <i className="bi bi-briefcase"></i>
                            {profile.occupation}
                          </span>
                        )}
                        {profile.education && (
                          <span className="meta-item">
                            <i className="bi bi-mortarboard"></i>
                            {profile.education}
                          </span>
                        )}
                      </div>

                      <div className="profile-tags mt-3">
                        {profile.zodiac && (
                          <span className="tag tag-primary">
                            <i className="bi bi-stars"></i>
                            {profile.zodiac}
                          </span>
                        )}
                        {profile.religion && (
                          <span className="tag tag-secondary">
                            {profile.religion}
                          </span>
                        )}
                        {profile.maritalStatus && (
                          <span className="tag tag-info">
                            {profile.maritalStatus}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button 
                    type="button"
                    className="btn btn-close-modal"
                    onClick={onClose}
                    aria-label="Close"
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-body">
              {/* Navigation Tabs */}
              <div className="profile-tabs mb-4">
                <nav className="nav nav-pills nav-pills-custom">
                  <button 
                    className={`nav-link ${activeTab === 'details' ? 'active' : ''}`}
                    onClick={() => setActiveTab('details')}
                  >
                    <i className="bi bi-person me-2"></i>
                    Details
                  </button>
                  <button 
                    className={`nav-link ${activeTab === 'gallery' ? 'active' : ''}`}
                    onClick={() => setActiveTab('gallery')}
                  >
                    <i className="bi bi-images me-2"></i>
                    Gallery
                  </button>
                  <button 
                    className={`nav-link ${activeTab === 'connect' ? 'active' : ''}`}
                    onClick={() => setActiveTab('connect')}
                  >
                    <i className="bi bi-chat-heart me-2"></i>
                    Connect
                  </button>
                </nav>
              </div>

              <div className="row g-4">
                {/* Left Column - Gallery */}
                <div className="col-lg-6">
                  {activeTab === 'gallery' || activeTab === 'details' ? (
                    <>
                      {/* Main Image */}
                      <div className="main-image-container mb-4">
                        <div className="ratio ratio-4x3 rounded-4 overflow-hidden main-image">
                          <img 
                            src={getImageUrl(profileImages[currentImageIndex])}
                            alt={profile.name}
                            className="object-fit-cover"
                            onError={(e) => { e.target.src = '/placeholder.png'; }}
                          />
                          {profileImages.length > 1 && (
                            <div className="image-nav">
                              <button 
                                className="nav-btn prev"
                                onClick={() => setCurrentImageIndex((prev) => (prev - 1 + profileImages.length) % profileImages.length)}
                              >
                                <i className="bi bi-chevron-left"></i>
                              </button>
                              <button 
                                className="nav-btn next"
                                onClick={() => setCurrentImageIndex((prev) => (prev + 1) % profileImages.length)}
                              >
                                <i className="bi bi-chevron-right"></i>
                              </button>
                            </div>
                          )}
                        </div>
                        
                        <div className="d-flex justify-content-between align-items-center mt-3">
                          <span className="text-muted small">
                            {currentImageIndex + 1} of {profileImages.length}
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => window.open(getImageUrl(profileImages[currentImageIndex]), '_blank')}
                          >
                            <i className="bi bi-arrows-fullscreen me-1"></i>
                            Fullscreen
                          </button>
                        </div>
                      </div>

                      {/* Thumbnail Gallery */}
                      {profileImages.length > 1 && (
                        <div className="thumbnail-gallery">
                          <h6 className="section-title mb-3">All Photos</h6>
                          <div className="row g-2">
                            {profileImages.map((image, index) => (
                              <div key={index} className="col-4 col-sm-3">
                                <button
                                  onClick={() => setCurrentImageIndex(index)}
                                  className={`thumbnail-btn ${index === currentImageIndex ? 'active' : ''}`}
                                >
                                  <div className="ratio ratio-1x1 rounded overflow-hidden">
                                    <img
                                      src={getImageUrl(image)}
                                      alt=""
                                      className="object-fit-cover"
                                      onError={(e) => { e.target.src = '/placeholder.png'; }}
                                    />
                                  </div>
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Intro Video */}
                      {profile.introVideo && (
                        <div className="intro-video mt-4">
                          <h6 className="section-title mb-3">Intro Video</h6>
                          <div className="ratio ratio-16x9 rounded-3 overflow-hidden bg-dark">
                            <video 
                              src={getImageUrl(profile.introVideo)} 
                              controls 
                              className="w-100 h-100"
                              poster={getImageUrl(profileImages[0])}
                            />
                          </div>
                        </div>
                      )}
                    </>
                  ) : null}
                </div>

                {/* Right Column - Content */}
                <div className="col-lg-6">
                  {activeTab === 'details' && (
                    <div className="details-content">
                      {/* Bio Section */}
                      {profile.bio && (
                        <div className="bio-section mb-4">
                          <h4 className="section-title mb-3">About Me</h4>
                          <div className="bio-card">
                            <i className="bi bi-quote text-primary"></i>
                            <p className="bio-text">{profile.bio}</p>
                          </div>
                        </div>
                      )}

                      {/* Personal Details */}
                      <div className="details-section mb-4">
                        <h4 className="section-title mb-3">Personal Details</h4>
                        <div className="details-grid">
                          {profile.height && (
                            <div className="detail-item">
                              <i className="bi bi-rulers text-primary"></i>
                              <div>
                                <span className="detail-label">Height</span>
                                <span className="detail-value">{profile.height}</span>
                              </div>
                            </div>
                          )}
                          {profile.income && (
                            <div className="detail-item">
                              <i className="bi bi-currency-dollar text-primary"></i>
                              <div>
                                <span className="detail-label">Income</span>
                                <span className="detail-value">{profile.income}</span>
                              </div>
                            </div>
                          )}
                          {profile.maritalStatus && (
                            <div className="detail-item">
                              <i className="bi bi-heart text-primary"></i>
                              <div>
                                <span className="detail-label">Status</span>
                                <span className="detail-value text-capitalize">{profile.maritalStatus}</span>
                              </div>
                            </div>
                          )}
                          {profile.religion && (
                            <div className="detail-item">
                              <i className="bi bi-peace text-primary"></i>
                              <div>
                                <span className="detail-label">Religion</span>
                                <span className="detail-value">{profile.religion}</span>
                              </div>
                            </div>
                          )}
                          {profile.caste && (
                            <div className="detail-item">
                              <i className="bi bi-people text-primary"></i>
                              <div>
                                <span className="detail-label">Caste</span>
                                <span className="detail-value">{profile.caste}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Hobbies */}
                      {Array.isArray(profile.hobbies) && profile.hobbies.length > 0 && (
                        <div className="hobbies-section">
                          <h4 className="section-title mb-3">Hobbies & Interests</h4>
                          <div className="hobbies-list">
                            {profile.hobbies.map((hobby, index) => (
                              <span key={index} className="hobby-tag">
                                {hobby}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'connect' && (
                    <div className="connect-content">
                      {/* Quick Actions */}
                      <div className="quick-actions mb-4">
                        <h4 className="section-title mb-3">Quick Actions</h4>
                        <div className="row g-2">
                          <div className="col-6">
                            <button 
                              onClick={shortlist}
                              disabled={loading}
                              className="btn btn-action btn-primary w-100"
                            >
                              <i className="bi bi-star-fill me-2"></i>
                              {loading ? 'Adding...' : 'Shortlist'}
                            </button>
                          </div>
                          <div className="col-6">
                            <button 
                              onClick={viewContact}
                              className="btn btn-action btn-outline-primary w-100"
                            >
                              <i className="bi bi-telephone-fill me-2"></i>
                              Contact
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Send Interest */}
                      <div className="interest-actions mb-4">
                        <h4 className="section-title mb-3">Send Interest</h4>
                        <div className="row g-2">
                          <div className="col-4">
                            <button 
                              onClick={() => sendInterest('heart')}
                              disabled={loading}
                              className="btn btn-interest btn-heart w-100"
                            >
                              <i className="bi bi-heart-fill"></i>
                              Heart
                            </button>
                          </div>
                          <div className="col-4">
                            <button 
                              onClick={() => sendInterest('flower')}
                              disabled={loading}
                              className="btn btn-interest btn-flower w-100"
                            >
                              <i className="bi bi-flower1"></i>
                              Flower
                            </button>
                          </div>
                          <div className="col-4">
                            <button 
                              onClick={horoscopeMatch}
                              className="btn btn-interest btn-horoscope w-100"
                            >
                              <i className="bi bi-stars"></i>
                              Match
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Communication */}
                      <div className="communication-actions mb-4">
                        <h4 className="section-title mb-3">Communication</h4>
                        <div className="row g-2">
                          <div className="col-6">
                            <button 
                              onClick={requestVideoCall}
                              className="btn btn-action btn-video w-100"
                            >
                              <i className="bi bi-camera-video-fill me-2"></i>
                              Video Call
                            </button>
                          </div>
                          <div className="col-6">
                            <label className="btn btn-action btn-voice w-100 mb-0">
                              <i className="bi bi-mic-fill me-2"></i>
                              Voice Note
                              <input 
                                type="file" 
                                accept="audio/*" 
                                hidden 
                                onChange={(e) => e.target.files?.[0] && sendVoiceNote(e.target.files[0])} 
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Message Section */}
                      <div className="message-section">
                        <h4 className="section-title mb-3">Send Message</h4>
                        <div className="message-composer">
                          <textarea 
                            value={msg} 
                            onChange={e => setMsg(e.target.value)} 
                            placeholder="Write a personalized message..."
                            className="form-control message-input"
                            rows="4"
                          />
                          <div className="d-flex justify-content-between align-items-center mt-3">
                            <small className="text-muted">
                              {msg.length}/500 characters
                            </small>
                            <button 
                              onClick={send}
                              disabled={loading || !msg.trim()}
                              className="btn btn-primary btn-send"
                            >
                              {loading ? (
                                <>
                                  <span className="spinner-border spinner-border-sm me-2"></span>
                                  Sending...
                                </>
                              ) : (
                                <>
                                  <i className="bi bi-send-fill me-2"></i>
                                  Send Message
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <VideoCallOverlay
        isOpen={showCall}
        onClose={() => setShowCall(false)}
        callee={{ name: profile?.name, avatar: getImageUrl(profile.profilePicture || profile.photos?.[0]) }}
        muted={muted}
        cameraOn={cameraOn}
        onToggleMute={() => setMuted(v => !v)}
        onToggleCamera={() => setCameraOn(v => !v)}
      />

      <style jsx>{`
        .profile-modal-overlay {
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(10px);
        }
        
        .profile-modal-content {
          border: none;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
        
        .profile-header {
          position: relative;
          color: white;
          padding: 0;
          overflow: hidden;
        }
        
        .profile-header-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-size: cover;
          background-position: center;
          filter: blur(8px);
          transform: scale(1.1);
        }
        
        .profile-header-content {
          position: relative;
          padding: 2.5rem;
          background: linear-gradient(transparent, rgba(0,0,0,0.8));
        }
        
        .profile-avatar-container {
          position: relative;
        }
        
        .profile-avatar {
          width: 120px;
          height: 120px;
          border-radius: 20px;
          overflow: hidden;
          border: 4px solid rgba(255,255,255,0.9);
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        .profile-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .verified-badge {
          position: absolute;
          bottom: 8px;
          right: 8px;
          background: #007bff;
          border-radius: 50%;
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid white;
        }
        
        .profile-name {
          font-size: 2rem;
          font-weight: 700;
          margin: 0;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
        }
        
        .profile-age {
          background: rgba(255,255,255,0.2);
          padding: 4px 12px;
          border-radius: 20px;
          font-weight: 600;
          backdrop-filter: blur(10px);
        }
        
        .profile-meta {
          display: flex;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        
        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 500;
        }
        
        .profile-tags {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        
        .tag {
          padding: 4px 12px;
          border-radius: 15px;
          font-size: 0.875rem;
          font-weight: 500;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.2);
        }
        
        .tag-primary { background: rgba(0,123,255,0.3); }
        .tag-secondary { background: rgba(108,117,125,0.3); }
        .tag-info { background: rgba(23,162,184,0.3); }
        
        .btn-close-modal {
          background: rgba(255,255,255,0.2);
          border: none;
          color: white;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(10px);
          transition: all 0.3s ease;
        }
        
        .btn-close-modal:hover {
          background: rgba(255,255,255,0.3);
          transform: scale(1.1);
        }
        
        .profile-tabs {
          border-bottom: 1px solid #e9ecef;
        }
        
        .nav-pills-custom .nav-link {
          border-radius: 10px 10px 0 0;
          padding: 12px 24px;
          font-weight: 600;
          color: #6c757d;
          border: none;
          background: transparent;
          transition: all 0.3s ease;
        }
        
        .nav-pills-custom .nav-link.active {
          color: #007bff;
          background: transparent;
          border-bottom: 3px solid #007bff;
        }
        
        .nav-pills-custom .nav-link:hover {
          color: #007bff;
          background: rgba(0,123,255,0.1);
        }
        
        .section-title {
          font-weight: 600;
          color: #2c3e50;
          font-size: 1.1rem;
          border-bottom: 2px solid #f8f9fa;
          padding-bottom: 0.5rem;
        }
        
        .main-image-container {
          position: relative;
        }
        
        .main-image {
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        
        .image-nav {
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          transform: translateY(-50%);
          display: flex;
          justify-content: space-between;
          padding: 0 1rem;
        }
        
        .nav-btn {
          background: rgba(255,255,255,0.9);
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 15px rgba(0,0,0,0.2);
          transition: all 0.3s ease;
        }
        
        .nav-btn:hover {
          background: white;
          transform: scale(1.1);
        }
        
        .thumbnail-btn {
          border: 3px solid transparent;
          border-radius: 12px;
          padding: 0;
          background: none;
          transition: all 0.3s ease;
          overflow: hidden;
        }
        
        .thumbnail-btn.active,
        .thumbnail-btn:hover {
          border-color: #007bff;
          transform: translateY(-2px);
        }
        
        .thumbnail-btn img {
          transition: transform 0.3s ease;
        }
        
        .thumbnail-btn:hover img {
          transform: scale(1.1);
        }
        
        .bio-card {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 1.5rem;
          border-left: 4px solid #007bff;
          position: relative;
        }
        
        .bio-card .bi-quote {
          position: absolute;
          top: 1rem;
          left: 1rem;
          font-size: 1.5rem;
          opacity: 0.3;
        }
        
        .bio-text {
          margin: 0;
          color: #495057;
          line-height: 1.6;
          padding-left: 2rem;
        }
        
        .details-grid {
          display: grid;
          gap: 1rem;
        }
        
        .detail-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 10px;
          transition: all 0.3s ease;
        }
        
        .detail-item:hover {
          background: #e9ecef;
          transform: translateX(5px);
        }
        
        .detail-item i {
          font-size: 1.25rem;
          width: 24px;
        }
        
        .detail-label {
          display: block;
          font-size: 0.875rem;
          color: #6c757d;
          font-weight: 500;
        }
        
        .detail-value {
          display: block;
          font-weight: 600;
          color: #2c3e50;
        }
        
        .hobbies-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        
        .hobby-tag {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 500;
        }
        
        .btn-action {
          padding: 12px;
          border-radius: 12px;
          font-weight: 600;
          border: none;
          transition: all 0.3s ease;
        }
        
        .btn-action:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }
        
        .btn-interest {
          padding: 12px;
          border-radius: 12px;
          font-weight: 600;
          border: none;
          transition: all 0.3s ease;
        }
        
        .btn-heart { background: linear-gradient(135deg, #ff6b6b, #ee5a52); color: white; }
        .btn-flower { background: linear-gradient(135deg, #51cf66, #40c057); color: white; }
        .btn-horoscope { background: linear-gradient(135deg, #fcc419, #fab005); color: white; }
        
        .btn-interest:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        }
        
        .btn-video { background: linear-gradient(135deg, #339af0, #228be6); color: white; }
        .btn-voice { background: linear-gradient(135deg, #845ef7, #7950f2); color: white; }
        
        .message-input {
          border-radius: 12px;
          border: 2px solid #e9ecef;
          padding: 1rem;
          font-size: 0.95rem;
          resize: none;
          transition: all 0.3s ease;
        }
        
        .message-input:focus {
          border-color: #007bff;
          box-shadow: 0 0 0 0.2rem rgba(0,123,255,0.1);
        }
        
        .btn-send {
          padding: 10px 24px;
          border-radius: 25px;
          font-weight: 600;
          border: none;
        }
        
        @media (max-width: 768px) {
          .profile-header-content {
            padding: 1.5rem;
          }
          
          .profile-avatar {
            width: 80px;
            height: 80px;
          }
          
          .profile-name {
            font-size: 1.5rem;
          }
          
          .profile-meta {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </>
  )
}

