import React, { useEffect, useRef, useState } from 'react';
import VideoCallOverlay from './VideoCallOverlay';

export default function NotificationCenter(){
  const [items, setItems] = useState([]);
  const [activeCall, setActiveCall] = useState(null);
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const counter = useRef(1);

  useEffect(() => {
    function onIncoming(e){
      const detail = e.detail || {};
      const id = 'n'+(counter.current++);
      const n = { id, type: 'call', from: detail.from, createdAt: Date.now() };
      setItems(prev => [...prev, n]);
    }
    window.addEventListener('incoming-call', onIncoming);
    return () => window.removeEventListener('incoming-call', onIncoming);
  }, []);

  function remove(id){ setItems(prev => prev.filter(i => i.id !== id)); }

  function accept(n){
    remove(n.id);
    setActiveCall({ name: n.from?.name, avatar: n.from?.avatar });
  }

  return (
    <>
      <div className="notify-container">
        {items.map(n => (
          <div key={n.id} className="notify-card">
            <div className="notify-left">
              <div className="notify-avatar">
                <img src={n.from?.avatar || '/placeholder.png'} alt="" onError={(e)=>{ e.target.src = '/placeholder.png'; }} />
              </div>
              <div>
                <div className="fw-semibold">Incoming video call</div>
                <div className="text-muted small">{n.from?.name || 'Someone'} is calling…</div>
              </div>
            </div>
            <div className="notify-actions">
              <button className="btn btn-success btn-sm" onClick={()=>accept(n)}><i className="bi bi-camera-video"></i> Accept</button>
              <button className="btn btn-outline-danger btn-sm" onClick={()=>remove(n.id)}><i className="bi bi-x-lg"></i> Decline</button>
            </div>
          </div>
        ))}
      </div>

      <VideoCallOverlay
        isOpen={!!activeCall}
        onClose={()=>setActiveCall(null)}
        callee={activeCall}
        muted={muted}
        cameraOn={cameraOn}
        onToggleMute={()=>setMuted(v=>!v)}
        onToggleCamera={()=>setCameraOn(v=>!v)}
      />
    </>
  );
}


