import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

export default function Login(){ 
  const [form, setForm] = useState({ email:'', password:'' }); 
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const nav = useNavigate();

  async function submit(e){ 
    e.preventDefault(); 
    setError('');
    setIsLoading(true);
    
    try{ 
      const payload = { email: form.email.trim(), password: form.password };
      const r = await axios.post(`${API_BASE}/api/auth/login`, payload, { validateStatus: () => true }); 
      if (r.status >= 400) {
        const code = r.data?.error;
        const message = code === 'invalid' ? 'Invalid email or password' : code === 'blocked' ? 'Your account is blocked' : (code || 'Login failed');
        setError(message);
        return;
      }
      // Save token and fetch full profile like register flow
      localStorage.setItem('token', r.data.token);
      try{
        const meRes = await axios.get(`${API_BASE}/api/me`, { headers:{ Authorization: `Bearer ${r.data.token}` } });
        localStorage.setItem('user', JSON.stringify(meRes.data));
      }catch(_){
        // fallback to user from login response
        localStorage.setItem('user', JSON.stringify(r.data.user));
      }
      nav('/dashboard'); 
    }catch(err){ 
      setError(err.response?.data?.error || 'Cannot reach server. Check API URL.'); 
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      <div className="container py-5">
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-7">
            <div className="h-100 p-4 p-md-5 rounded-4" style={{
              background: 'linear-gradient(135deg, #6f42c1 0%, #0d6efd 100%)',
              color: '#fff'
            }}>
              <h2 className="fw-bold mb-3">Welcome back to Matrimony</h2>
              <p className="mb-4 opacity-75">Sign in to continue your journey and connect with compatible matches curated for you.</p>
              <ul className="mb-0 ps-3">
                <li className="mb-2">Pick up where you left off</li>
                <li className="mb-2">Message, shortlist, and connect</li>
                <li className="mb-0">Your privacy and safety come first</li>
              </ul>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body p-4 p-md-4">
                <h3 className="fw-semibold mb-3">Sign in</h3>
                <p className="text-muted mb-4">Access your account securely.</p>

                {error && (
                  <div className="alert alert-danger" role="alert">{error}</div>
                )}

                <form onSubmit={submit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input id="email" name="email" type="email" className="form-control" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} placeholder="you@example.com" required />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="password" className="form-label">Password</label>
                    <div className="input-group">
                      <input id="password" name="password" type={showPassword ? 'text' : 'password'} className="form-control" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} placeholder="••••••••" required />
                      <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPassword(v => !v)} aria-label="Toggle password visibility">{showPassword ? 'Hide' : 'Show'}</button>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary w-100 mt-1 py-2" disabled={isLoading || !form.email || !form.password} aria-busy={isLoading}>
                    {isLoading ? 'Signing in…' : 'Sign In'}
                  </button>

                  <p className="text-center text-muted mt-3 mb-0">
                    New here? <button type="button" className="btn btn-link p-0" onClick={() => nav('/register')}>Create an account</button>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
