import React, { useEffect, useRef, useState } from 'react';

export default function VideoCallOverlay({ isOpen, onClose, callee, onToggleMute, onToggleCamera, muted, cameraOn }){
  const overlayRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const streamRef = useRef(null);
  const displayStreamRef = useRef(null);
  const dummyRemoteRef = useRef(null);
  const dummyRemoteStreamRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);
  const [devices, setDevices] = useState({ cams: [], mics: [] });
  const [selectedCam, setSelectedCam] = useState('');
  const [selectedMic, setSelectedMic] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [drag, setDrag] = useState({ active: false, x: 0, y: 0 });
  const [bgTheme, setBgTheme] = useState('soft');

  useEffect(() => {
    function onKey(e){
      if(e.key === 'Escape') onClose?.();
      if(e.key.toLowerCase() === 'm') onToggleMute?.();
      if(e.key.toLowerCase() === 'c') onToggleCamera?.();
    }
    if(isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    async function openDevices(){
      try{
        const constraints = {
          video: selectedCam ? { deviceId: { exact: selectedCam } } : true,
          audio: selectedMic ? { deviceId: { exact: selectedMic } } : true
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        if(localVideoRef.current){ localVideoRef.current.srcObject = stream; }
        // Setup a dummy remote feed by mirroring local stream with small delay
        try{
          const dummy = new MediaStream();
          stream.getTracks().forEach(t => dummy.addTrack(t.clone()));
          dummyRemoteStreamRef.current = dummy;
          if(remoteVideoRef.current){ remoteVideoRef.current.srcObject = dummy; }
        }catch(err){ console.warn('dummy remote failed', err); }
        // enumerate devices
        try{
          const list = await navigator.mediaDevices.enumerateDevices();
          const cams = list.filter(d=>d.kind==='videoinput');
          const mics = list.filter(d=>d.kind==='audioinput');
          setDevices({ cams, mics });
          if(!selectedCam && cams[0]) setSelectedCam(cams[0].deviceId);
          if(!selectedMic && mics[0]) setSelectedMic(mics[0].deviceId);
        }catch{}
        // start timer
        timerRef.current && clearInterval(timerRef.current);
        const start = Date.now();
        timerRef.current = setInterval(()=> setElapsed(Math.floor((Date.now()-start)/1000)), 1000);
      }catch(e){
        console.error('getUserMedia failed', e);
      }
    }
    function cleanup(){
      const s = streamRef.current;
      if(s){ s.getTracks().forEach(t=>t.stop()); streamRef.current = null; }
      if(localVideoRef.current){ localVideoRef.current.srcObject = null; }
      if(remoteVideoRef.current){ remoteVideoRef.current.srcObject = null; }
      if(dummyRemoteStreamRef.current){ dummyRemoteStreamRef.current.getTracks().forEach(t=>t.stop()); dummyRemoteStreamRef.current = null; }
      if(displayStreamRef.current){ displayStreamRef.current.getTracks().forEach(t=>t.stop()); displayStreamRef.current = null; }
      timerRef.current && clearInterval(timerRef.current);
      setElapsed(0);
      setIsSharing(false);
    }
    if(isOpen){ openDevices(); }
    return cleanup;
  }, [isOpen, selectedCam, selectedMic]);

  useEffect(() => {
    const s = streamRef.current;
    if(!s) return;
    s.getAudioTracks().forEach(t => t.enabled = !muted);
  }, [muted]);

  useEffect(() => {
    const s = streamRef.current;
    if(!s) return;
    s.getVideoTracks().forEach(t => t.enabled = !!cameraOn);
  }, [cameraOn]);

  if(!isOpen) return null;

  return (
    <div className="vc-overlay" ref={overlayRef}>
      <div className={`vc-container slide-up vc-bg-${bgTheme}`}>
        <div className="vc-header">
          <div className="d-flex align-items-center gap-2">
            <div className="vc-avatar">
              <img src={callee?.avatar || '/placeholder.png'} alt={callee?.name || 'User'} onError={(e)=>{ e.target.src = '/placeholder.png'; }} />
            </div>
            <div>
              <div className="fw-semibold">{callee?.name || 'Calling...'}</div>
              <div className="text-muted small">Video call • <span className="mono">{String(Math.floor(elapsed/60)).padStart(2,'0')}:{String(elapsed%60).padStart(2,'0')}</span></div>
            </div>
          </div>
          <button className="btn btn-light" onClick={onClose}><i className="bi bi-x-lg"></i></button>
        </div>

        <div className="vc-body">
          <video className="vc-remote rounded-4" ref={remoteVideoRef} autoPlay playsInline muted></video>
          <video className="vc-local rounded-4 draggable" ref={localVideoRef} autoPlay playsInline muted
            onMouseDown={(e)=> setDrag({ active:true, x:e.clientX, y:e.clientY })}
          ></video>
        </div>

        <div className="vc-controls">
          <button className={`vc-btn ${muted ? 'vc-btn-active' : ''}`} onClick={onToggleMute} title={muted ? 'Unmute (M)' : 'Mute (M)'}>
            <i className={`bi ${muted ? 'bi-mic-mute-fill' : 'bi-mic-fill'}`}></i>
          </button>
          <button className={`vc-btn ${!cameraOn ? 'vc-btn-active' : ''}`} onClick={onToggleCamera} title={cameraOn ? 'Turn off camera (C)' : 'Turn on camera (C)'}>
            <i className={`bi ${cameraOn ? 'bi-camera-video-fill' : 'bi-camera-video-off-fill'}`}></i>
          </button>
          <button className={`vc-btn ${isSharing ? 'vc-btn-active' : ''}`} onClick={async ()=>{
            if(isSharing){
              if(displayStreamRef.current){ displayStreamRef.current.getTracks().forEach(t=>t.stop()); displayStreamRef.current=null; }
              // revert to camera
              if(streamRef.current && localVideoRef.current){ localVideoRef.current.srcObject = streamRef.current; }
              setIsSharing(false);
              return;
            }
            try{
              const ds = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
              displayStreamRef.current = ds;
              if(localVideoRef.current){ localVideoRef.current.srcObject = ds; }
              setIsSharing(true);
              ds.getVideoTracks()[0].addEventListener('ended', ()=>{
                if(streamRef.current && localVideoRef.current){ localVideoRef.current.srcObject = streamRef.current; }
                setIsSharing(false);
              });
            }catch(err){ console.error('share failed', err); }
          }} title={isSharing ? 'Stop sharing' : 'Share screen'}>
            <i className="bi bi-display"></i>
          </button>
          <div className="d-flex align-items-center gap-2">
            <span className="small text-muted">Background</span>
            <select className="form-select form-select-sm" value={bgTheme} onChange={(e)=>setBgTheme(e.target.value)}>
              <option value="soft">Soft</option>
              <option value="hearts">Hearts</option>
              <option value="bokeh">Bokeh</option>
              <option value="gradient">Gradient</option>
            </select>
          </div>
          <div className="vc-device-select">
            <select className="form-select form-select-sm" value={selectedCam} onChange={(e)=>setSelectedCam(e.target.value)} title="Camera">
              {devices.cams.map(d=> <option key={d.deviceId} value={d.deviceId}>{d.label || 'Camera'}</option>)}
            </select>
            <select className="form-select form-select-sm" value={selectedMic} onChange={(e)=>setSelectedMic(e.target.value)} title="Microphone">
              {devices.mics.map(d=> <option key={d.deviceId} value={d.deviceId}>{d.label || 'Microphone'}</option>)}
            </select>
          </div>
          <button className="vc-btn vc-btn-end" onClick={onClose} title="End call">
            <i className="bi bi-telephone-x-fill"></i>
          </button>
        </div>
      </div>
    </div>
  );
}

// Drag handling for local preview
document.addEventListener('mousemove', (e) => {
  const els = document.getElementsByClassName('draggable');
  if(!els || !els.length) return;
});



