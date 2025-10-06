import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

export default function Profile(){
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    async function load(){
      try{
        const r = await axios.get(`${API_BASE}/api/me`, { headers:{ Authorization: `Bearer ${token}` } });
        setMe(r.data);
      }catch(e){
        console.error('Load profile failed', e);
      }finally{
        setLoading(false);
      }
    }
    if(token) load(); else setLoading(false);
  }, [token]);

  const getImageUrl = (p) => p ? (p.startsWith('http') ? p : `${API_BASE}${p}`) : '/placeholder.png';

  if(loading){
    return (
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
  }

  if(!me){
    return (
      <div className="min-vh-100">
        <Navbar />
        <div className="container py-5">
          <div className="alert alert-warning">You are not logged in.</div>
        </div>
      </div>
    );
  }

  const gallery = [me.profilePicture, ...(me.photos || [])].filter(Boolean);

  async function boostProfile(){
    try{
      const r = await axios.post(`${API_BASE}/api/premium/boost`, {}, { headers:{ Authorization:`Bearer ${token}` } });
      alert('Profile boosted!');
      setMe(r.data.user || me);
    }catch(e){
      alert('Failed to boost profile');
    }
  }

  async function unlockContacts(){
    try{
      const r = await axios.post(`${API_BASE}/api/premium/unlock-contacts`, {}, { headers:{ Authorization:`Bearer ${token}` } });
      alert('Contacts unlocked for 30 days');
      setMe(r.data.user || me);
    }catch(e){
      alert('Failed to activate contact unlock');
    }
  }

  return (
    <div className="min-vh-100">
      <Navbar />
      <div className="bg-light py-4">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="card">
                <div className="card-body text-center">
                  <div className="profile-initials-lg mx-auto mb-3">
                    <img
                      src={getImageUrl(me.profilePicture || me.photos?.[0])}
                      alt="Profile"
                      className="w-100 h-100 rounded-circle object-fit-cover"
                      onError={(e) => { e.target.src = '/placeholder.png'; }}
                    />
                  </div>
                  <h2 className="h4 fw-bold mb-1">{me.name}</h2>
                  <p className="text-muted mb-0">{me.age} years • {me.gender}</p>
                  {me.location && <p className="text-muted mt-1">{me.location}</p>}
                </div>
              </div>
            </div>

            <div className="col-lg-8">
              <div className="card mb-4">
                <div className="card-body">
                  <h3 className="h5 fw-semibold mb-3">About</h3>
                  <p className="mb-0 text-muted">{me.bio || 'No bio added yet.'}</p>
                </div>
              </div>

              <div className="card mb-4">
                <div className="card-body d-flex flex-wrap gap-2">
                  <button onClick={boostProfile} className="btn btn-warning">🌟 Boost Profile (7 days)</button>
                  <button onClick={unlockContacts} className="btn btn-success">📞 Unlock Contacts (30 days)</button>
                </div>
              </div>

              <div className="card">
                <div className="card-body">
                  <h3 className="h5 fw-semibold mb-3">Gallery</h3>
                  {gallery.length === 0 ? (
                    <p className="text-muted mb-0">No photos yet.</p>
                  ) : (
                    <div className="row g-2">
                      {gallery.map((p, i) => (
                        <div key={i} className="col-6 col-md-4">
                          <div className="ratio ratio-1x1 rounded overflow-hidden bg-light">
                            <img
                              src={getImageUrl(p)}
                              alt=""
                              className="object-fit-cover"
                              onClick={() => window.open(getImageUrl(p), '_blank')}
                              style={{ cursor: 'zoom-in' }}
                              onError={(e) => { e.target.src = '/placeholder.png'; }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


