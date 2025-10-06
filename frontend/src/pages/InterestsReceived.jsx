import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

export default function InterestsReceived(){
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replies, setReplies] = useState({});
  const [chatWith, setChatWith] = useState(null); // user object from .from
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatPollRef = useRef(null);
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const fetchIncoming = async () => {
    try{
      setLoading(true);
      const r = await axios.get(`${API_BASE}/api/interests/incoming`, { headers:{ Authorization:`Bearer ${token}` } });
      setItems(r.data || []);
    }catch(e){
      console.error('Failed to load interests', e);
    }finally{ setLoading(false); }
  };

  useEffect(()=>{ if(token) fetchIncoming(); else setLoading(false); }, [token]);

  const getImg = (u) => {
    const p = u?.profilePicture || (u?.photos?.[0]);
    if(!p) return '/placeholder.png';
    return p.startsWith('http') ? p : `${API_BASE}${p}`;
  };

  const respond = async (id, action) => {
    try{
      await axios.post(`${API_BASE}/api/interest/${id}/respond`, { action }, { headers:{ Authorization:`Bearer ${token}` } });
      await fetchIncoming();
    }catch(e){ alert('Failed to respond'); }
  };

  const sendReply = async (id) => {
    const text = (replies[id] || '').trim();
    if(!text){ alert('Please write a reply'); return; }
    try{
      await axios.post(`${API_BASE}/api/interest/${id}/reply`, { text, publish: true }, { headers:{ Authorization:`Bearer ${token}` } });
      setReplies(prev => ({ ...prev, [id]: '' }));
      await fetchIncoming();
      // Optionally notify user
    }catch(e){
      alert('Failed to send reply');
    }
  };

  // Chat logic
  const fetchMessages = async (otherId) => {
    if (!otherId) return;
    try{
      setChatLoading(true);
      const r = await axios.get(`${API_BASE}/api/messages/${otherId}`, { headers:{ Authorization:`Bearer ${token}` } });
      setChatMessages(r.data || []);
    }catch(e){
      console.error('Failed to load messages', e);
    }finally{ setChatLoading(false); }
  };

  const openChat = async (user) => {
    setChatWith(user);
    await fetchMessages(user?._id);
    if (chatPollRef.current) clearInterval(chatPollRef.current);
    chatPollRef.current = setInterval(() => fetchMessages(user?._id), 4000);
  };

  const closeChat = () => {
    setChatWith(null);
    setChatMessages([]);
    setChatInput('');
    if (chatPollRef.current) { clearInterval(chatPollRef.current); chatPollRef.current = null; }
  };

  const sendMessage = async () => {
    const text = chatInput.trim();
    if (!chatWith || !text) return;
    try{
      await axios.post(`${API_BASE}/api/message`, { to: chatWith._id, text }, { headers:{ Authorization:`Bearer ${token}` } });
      setChatInput('');
      await fetchMessages(chatWith._id);
    }catch(e){
      alert('Failed to send message');
    }
  };

  useEffect(() => {
    return () => { if (chatPollRef.current) clearInterval(chatPollRef.current); };
  }, []);

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h1 className="h3 fw-bold mb-0">Interests Received</h1>
          <button className="btn btn-outline-secondary" onClick={fetchIncoming}>Refresh</button>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="loading-spinner mx-auto mb-3"></div>
            <p className="text-muted">Loading interests…</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-muted">No interests yet.</p>
          </div>
        ) : (
          <div className="row g-3">
            {items.map((it) => (
              <div key={it._id} className="col-md-6 col-lg-4">
                <div className="card h-100">
                  <div className="card-body d-flex gap-3">
                    <div style={{ width: 64, height: 64 }} className="rounded-circle overflow-hidden bg-light flex-shrink-0">
                      <img src={getImg(it.from)} alt={it.from?.name} className="w-100 h-100 object-fit-cover" onError={(e)=>{e.target.src='/placeholder.png'}} />
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center justify-content-between">
                        <h2 className="h6 fw-bold mb-1">{it.from?.name}</h2>
                        <span className="badge bg-light text-dark text-capitalize">{it.type}</span>
                      </div>
                      <div className="text-muted small mb-2">
                        {(it.from?.age ? `${it.from.age} yrs` : '')}{it.from?.location ? ` • ${it.from.location}` : ''}
                      </div>
                      {it.message && <div className="mb-2">“{it.message}”</div>}
                      <div className="d-flex gap-2 mb-2">
                        <button className="btn btn-success btn-sm" onClick={()=>respond(it._id,'accept')}>Accept</button>
                        <button className="btn btn-outline-danger btn-sm" onClick={()=>respond(it._id,'reject')}>Reject</button>
                        <button className="btn btn-primary btn-sm" onClick={()=>openChat(it.from)}>Chat</button>
                      </div>
                      {/* Reply Box */}
                      <div className="d-flex gap-2">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Reply with a compliment…"
                          value={replies[it._id] || ''}
                          onChange={(e)=>setReplies(prev => ({ ...prev, [it._id]: e.target.value }))}
                          onKeyDown={(e)=>{ if(e.key==='Enter') sendReply(it._id); }}
                        />
                        <button className="btn btn-primary btn-sm" onClick={()=>sendReply(it._id)} title="Send and publish to public feed">
                          <i className="bi bi-send"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Floating Chat Panel */}
      {chatWith && (
        <div style={{ position:'fixed', right: 16, bottom: 16, width: 360, zIndex: 1050 }} className="slide-up">
          <div className="card chat-window">
            <div className="card-body p-0 d-flex flex-column">
              <div className="d-flex align-items-center justify-content-between p-3 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <div className="bubble-avatar">
                    <img src={(chatWith.profilePicture || chatWith.photos?.[0]) ? ((chatWith.profilePicture || chatWith.photos?.[0]).startsWith('http') ? (chatWith.profilePicture || chatWith.photos?.[0]) : `${API_BASE}${(chatWith.profilePicture || chatWith.photos?.[0])}`) : '/placeholder.png'} alt={chatWith.name} onError={(e)=>{e.target.src='/placeholder.png'}} />
                  </div>
                  <div>
                    <div className="fw-semibold">{chatWith.name}</div>
                    <div className="small text-muted">{chatLoading ? 'Loading…' : 'Online'}</div>
                  </div>
                </div>
                <button className="btn btn-light btn-sm btn-close-pill" onClick={closeChat}><i className="bi bi-x"></i></button>
              </div>
              <div className="flex-1 chat-messages">
                {chatMessages.map(m => (
                  <div key={m._id} className={`bubble-row ${String(m.from) === String(chatWith._id) ? 'theirs' : 'mine'}`}>
                    <div className="bubble">
                      <div className="bubble-text">{m.text}</div>
                      <div className="bubble-meta"></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="chat-input">
                <input
                  type="text"
                  className="form-control"
                  placeholder={`Message ${chatWith.name}…`}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if(e.key === 'Enter') sendMessage(); }}
                />
                <button className="btn btn-primary" onClick={sendMessage} disabled={chatLoading}><i className="bi bi-send"></i></button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


