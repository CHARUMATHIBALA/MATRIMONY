import React, { useState } from 'react';
import Navbar from '../components/Navbar';

export default function Contacts(){
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const { name, email, message } = form;
    if(!name || !email || !message){
      alert('Please fill all fields');
      return;
    }
    setSending(true);
    // Demo only
    setTimeout(() => {
      alert('Thanks! Your message has been sent (demo).');
      setForm({ name: '', email: '', message: '' });
      setSending(false);
    }, 600);
  };

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      <div className="container py-4">
        {/* About Website Section */}
        <div className="card neon-panel mb-3">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <h2 className="h5 fw-semibold neon-title mb-1">About Our Matrimony</h2>
                <p className="text-muted mb-2" style={{ maxWidth: '720px' }}>
                  We connect verified profiles with modern features like advanced search, interests, voice notes, and quick video calls — helping you find your perfect match safely and easily.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <span className="chip-neon">100% Verified Profiles</span>
                  <span className="chip-neon">Advanced Search & Filters</span>
                  <span className="chip-neon">Secure Messaging</span>
                  <span className="chip-neon">Success Stories</span>
                </div>
              </div>
              <div className="text-end small">
                <div className="mb-1"><i className="bi bi-envelope me-1"></i> support@matrimony.example</div>
                <div className="mb-1"><i className="bi bi-telephone me-1"></i> +91 90000 00000</div>
                <div className=""><i className="bi bi-geo-alt me-1"></i> Chennai, India</div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Details & Form (no chat) */}
        <div className="row g-3">
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h2 className="h5 fw-semibold mb-3">Get in touch</h2>
                <p className="text-muted">We’d love to hear from you. Reach us via:</p>
                <ul className="list-unstyled mb-0">
                  <li className="mb-2"><i className="bi bi-envelope me-2"></i>support@matrimony.example</li>
                  <li className="mb-2"><i className="bi bi-telephone me-2"></i>+91 90000 00000</li>
                  <li className="mb-2"><i className="bi bi-clock me-2"></i>Mon–Sat, 9:00 AM – 6:00 PM</li>
                  <li className=""><i className="bi bi-geo-alt me-2"></i>Chennai, India</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card form-card">
              <div className="card-body">
                <h2 className="h5 fw-semibold mb-3">Send a message</h2>
                <form onSubmit={submit}>
                  <div className="mb-3">
                    <input
                      type="text"
                      className="form-control neon-input"
                      placeholder="Your Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <input
                      type="email"
                      className="form-control neon-input"
                      placeholder="Your Email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <textarea
                      rows={4}
                      className="form-control neon-input"
                      placeholder="How can we help?"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>
                  <button className="btn btn-primary btn-neon" type="submit" disabled={sending}>
                    {sending ? 'Sending…' : 'Send Message'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


