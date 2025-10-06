import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';

const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

export default function MyGallery(){
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    async function load(){
      try{
        const r = await axios.get(`${API_BASE}/api/me`, { headers:{ Authorization: `Bearer ${token}` } });
        setMe(r.data);
      }catch(e){
        console.error(e);
      }finally{ setLoading(false); }
    }
    if(token) load(); else setLoading(false);
  }, [token]);

  const addPhotos = async (files) => {
    setUploading(true);
    try {
      for (const f of files) {
        const fd = new FormData();
        fd.append('photo', f);
        await axios.post(`${API_BASE}/api/me/photo`, fd, { headers:{ Authorization: `Bearer ${token}`, 'Content-Type':'multipart/form-data' } });
      }
      const r = await axios.get(`${API_BASE}/api/me`, { headers:{ Authorization: `Bearer ${token}` } });
      setMe(r.data);
    } catch (e) {
      alert('Error uploading photos');
    } finally { setUploading(false); }
  };

  const removePhoto = async (path) => {
    const ok = window.confirm('Remove this photo?');
    if(!ok) return;
    try {
      const r = await axios.delete(`${API_BASE}/api/me/photo`, { headers:{ Authorization: `Bearer ${token}` }, data:{ path } });
      setMe(r.data);
    } catch (e) {
      alert('Error deleting photo');
    }
  };

  const getUrl = (p) => p ? (p.startsWith('http') ? p : `${API_BASE}${p}`) : '/placeholder.png';

  if(loading){
    return (
      <div className="min-vh-100">
        <Navbar />
        <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
          <div className="text-center">
            <div className="loading-spinner mx-auto mb-3"></div>
            <p className="text-muted">Loading gallery...</p>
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

  const gallery = me.photos || [];

  return (
    <div className="min-vh-100">
      <Navbar />
      <div className="bg-light py-4">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h1 className="h3 fw-bold mb-0">My Gallery</h1>
            <label className="btn btn-primary mb-0">
              <input type="file" accept="image/*" multiple className="d-none" onChange={(e)=>{ const files = Array.from(e.target.files||[]); if(files.length) addPhotos(files); e.target.value=''; }} disabled={uploading} />
              {uploading ? 'Uploading...' : '+ Add Photos'}
            </label>
          </div>

          {gallery.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No photos yet. Click "+ Add Photos" to upload.</p>
            </div>
          ) : (
            <div className="row g-3">
              {gallery.map((p, i) => (
                <div key={i} className="col-6 col-md-3">
                  <div className="position-relative">
                    <div className="ratio ratio-1x1 rounded overflow-hidden bg-light">
                      <img src={getUrl(p)} alt="" className="object-fit-cover" onClick={()=>window.open(getUrl(p),'_blank')} style={{cursor:'zoom-in'}} onError={(e)=>{e.target.src='/placeholder.png'}} />
                    </div>
                    <button type="button" className="btn btn-sm btn-light position-absolute m-1" style={{right:0, top:0}} onClick={()=>removePhoto(p)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


