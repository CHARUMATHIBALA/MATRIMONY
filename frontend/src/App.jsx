import React, { useEffect, useState } from 'react';
import axios from 'axios';
const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';
import { useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Testimonials from './components/Testimonials';

export default function App(){
  const [stats, setStats] = useState({ users: 0, testimonials: 0 });
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');

  useEffect(() => {
    // If user is logged in, redirect to dashboard
    if (isLoggedIn) {
      navigate('/dashboard');
      return;
    }
    
    // Fetch basic stats for landing page
    fetchStats();
  }, [isLoggedIn, navigate]);

  async function fetchStats() {
    try {
      const [usersRes, testimonialsRes] = await Promise.all([
        axios.get(`${API_BASE}/api/users`),
        axios.get(`${API_BASE}/api/testimonials`)
      ]);
      setStats({
        users: usersRes.data.length,
        testimonials: testimonialsRes.data.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }

  return (
    <div className="min-vh-100">
      <Navbar />
      
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content text-center">
            <h1 className="display-2 fw-bold text-dark mb-4">
              Find Your Perfect
              <span className="text-primary"> Life Partner</span>
            </h1>
            <p className="lead text-muted mb-5 mx-auto" style={{maxWidth: '600px'}}>
              Join thousands of happy couples who found their soulmate through our trusted matrimony platform. 
              Your journey to eternal happiness starts here.
            </p>
            
            <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center mb-5">
              <button
                onClick={() => navigate('/register')}
                className="btn btn-primary btn-lg px-5 py-3"
              >
                Join Free Today
              </button>
              <button
                onClick={() => navigate('/login')}
                className="btn btn-outline-primary btn-lg px-5 py-3"
              >
                Sign In
              </button>
            </div>

            {/* Stats */}
            <div className="row justify-content-center mt-5">
              <div className="col-6 col-md-3">
                <div className="stats-card">
                  <div className="stats-number">{stats.users}+</div>
                  <div className="stats-label">Active Members</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="stats-card">
                  <div className="stats-number">{stats.testimonials}+</div>
                  <div className="stats-label">Success Stories</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-4 fw-bold text-dark mb-3">Why Choose Our Platform?</h2>
            <p className="lead text-muted">We make finding your perfect match simple, safe, and successful</p>
          </div>

          <div className="row g-4">
            <div className="col-lg-4 col-md-6">
              <div className="feature-card">
                <div className="feature-icon text-primary">
                  <i className="bi bi-shield-check"></i>
                </div>
                <h3 className="h4 fw-semibold text-dark mb-3">100% Verified Profiles</h3>
                <p className="text-muted">All profiles are manually verified to ensure authenticity and safety.</p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="feature-card">
                <div className="feature-icon text-primary">
                  <i className="bi bi-search-heart"></i>
                </div>
                <h3 className="h4 fw-semibold text-dark mb-3">Advanced Search</h3>
                <p className="text-muted">Find your ideal match with our intelligent search and filtering system.</p>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="feature-card">
                <div className="feature-icon text-primary">
                  <i className="bi bi-heart-fill"></i>
                </div>
                <h3 className="h4 fw-semibold text-dark mb-3">Success Stories</h3>
                <p className="text-muted">Join thousands of couples who found their perfect match through us.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-4 fw-bold text-dark mb-3">How It Works</h2>
            <p className="lead text-muted">Simple steps to find your life partner</p>
          </div>

          <div className="row g-4">
            <div className="col-lg-3 col-md-6">
              <div className="text-center">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-4" style={{width: '60px', height: '60px'}}>1</div>
                <h3 className="h5 fw-semibold text-dark mb-2">Create Profile</h3>
                <p className="text-muted">Sign up and create your detailed profile with photos</p>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="text-center">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-4" style={{width: '60px', height: '60px'}}>2</div>
                <h3 className="h5 fw-semibold text-dark mb-2">Browse Profiles</h3>
                <p className="text-muted">Search and browse through verified profiles</p>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="text-center">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-4" style={{width: '60px', height: '60px'}}>3</div>
                <h3 className="h5 fw-semibold text-dark mb-2">Connect</h3>
                <p className="text-muted">Send messages and connect with potential matches</p>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="text-center">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-4" style={{width: '60px', height: '60px'}}>4</div>
                <h3 className="h5 fw-semibold text-dark mb-2">Find Love</h3>
                <p className="text-muted">Meet in person and start your journey together</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-5 bg-white">
        <div className="container">
          <Testimonials />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-5 text-white" style={{background: 'var(--gradient-primary)'}}>
        <div className="container text-center">
          <h2 className="display-4 fw-bold mb-4">Ready to Find Your Soulmate?</h2>
          <p className="lead mb-4" style={{color: 'rgba(255,255,255,0.9)'}}>Join our community today and start your journey to happiness</p>
          <button
            onClick={() => navigate('/register')}
            className="btn btn-light btn-lg px-5 py-3"
          >
            Get Started Now - It's Free!
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-3 col-md-6">
              <h3 className="h4 fw-bold mb-3">💕 Matrimony</h3>
              <p className="text-muted">Connecting hearts, creating families. Your trusted partner in finding true love.</p>
            </div>
            <div className="col-lg-3 col-md-6">
              <h5>Quick Links</h5>
              <ul className="list-unstyled">
                <li className="mb-2"><button onClick={() => navigate('/register')} className="btn btn-link p-0 text-start">Join Now</button></li>
                <li className="mb-2"><button onClick={() => navigate('/login')} className="btn btn-link p-0 text-start">Sign In</button></li>
                <li className="mb-2"><button onClick={() => navigate('/testimonials')} className="btn btn-link p-0 text-start">Success Stories</button></li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-6">
              <h5>Support</h5>
              <ul className="list-unstyled">
                <li className="mb-2"><a href="#" className="text-decoration-none">Help Center</a></li>
                <li className="mb-2"><a href="#" className="text-decoration-none">Contact Us</a></li>
                <li className="mb-2"><a href="#" className="text-decoration-none">Privacy Policy</a></li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-6">
              <h5>Connect</h5>
              <ul className="list-unstyled">
                <li className="mb-2"><a href="#" className="text-decoration-none"><i className="bi bi-facebook me-2"></i>Facebook</a></li>
                <li className="mb-2"><a href="#" className="text-decoration-none"><i className="bi bi-instagram me-2"></i>Instagram</a></li>
                <li className="mb-2"><a href="#" className="text-decoration-none"><i className="bi bi-twitter me-2"></i>Twitter</a></li>
              </ul>
            </div>
          </div>
          <hr className="my-4" />
          <div className="text-center">
            <p className="mb-0">&copy; 2024 Matrimony Platform. All rights reserved. Built with React + Vite + Bootstrap</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
