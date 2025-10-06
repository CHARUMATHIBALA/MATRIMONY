import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Navbar(){
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const logged = !!localStorage.getItem('token');

  useEffect(() => {
    if (logged) {
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      } else {
        // Fetch user data if not in localStorage
        fetchUserData();
      }
    }
  }, [logged]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:4000/api/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const getProfileImage = () => {
    if (user?.profilePicture) {
      return `http://localhost:4000${user.profilePicture}`;
    }
    if (user?.photos && user.photos.length > 0) {
      return `http://localhost:4000${user.photos[0]}`;
    }
    return '/placeholder.png';
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-custom">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center w-100">
          {/* Logo */}
          <Link to={logged ? '/dashboard' : '/'} className="navbar-brand">
            💕 Matrimony
          </Link>

          {/* Navigation Links */}
          <div className="navbar-nav d-none d-lg-flex flex-row">
            <Link to={logged ? '/dashboard' : '/'} className="nav-link">
              Home
            </Link>
            <Link to="/search" className="nav-link">
              Search
            </Link>
            {/* Chat removed */}
            {logged && (
              <Link to="/interests" className="nav-link">
                Interests
              </Link>
            )}
            <Link to="/testimonials" className="nav-link">
              Testimonials
            </Link>
            <Link to="/contact" className="nav-link">
              Contact
            </Link>
          </div>

          {/* User Menu */}
          <div className="d-flex align-items-center">
            {logged ? (
              <div className="dropdown">
                <button
                  className="btn btn-link nav-link dropdown-toggle d-flex align-items-center"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  {/* Profile Circle */}
                  <div className="profile-img me-2">
                    <img
                      src={getProfileImage()}
                      alt={user?.name || 'Profile'}
                      className="w-100 h-100 rounded-circle"
                      onError={(e) => {
                        e.target.src = '/placeholder.png';
                      }}
                    />
                  </div>
                  <span className="d-none d-md-inline">{user?.name}</span>
                </button>

                {/* Dropdown Menu */}
                <ul className={`dropdown-menu ${showDropdown ? 'show' : ''}`}>
                  <li>
                    <Link
                      to="/interests"
                      className="dropdown-item"
                      onClick={() => setShowDropdown(false)}
                    >
                      <i className="bi bi-bell me-2"></i>Interests Received
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setShowDropdown(false)}
                    >
                      <i className="bi bi-person me-2"></i>My Profile
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/edit"
                      className="dropdown-item"
                      onClick={() => setShowDropdown(false)}
                    >
                      <i className="bi bi-pencil me-2"></i>Edit Profile
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/my-gallery"
                      className="dropdown-item"
                      onClick={() => setShowDropdown(false)}
                    >
                      <i className="bi bi-images me-2"></i>My Gallery
                    </Link>
                  </li>
                  {user?.isAdmin && (
                    <li>
                      <Link
                        to="/admin"
                        className="dropdown-item"
                        onClick={() => setShowDropdown(false)}
                      >
                        <i className="bi bi-gear me-2"></i>Admin Panel
                      </Link>
                    </li>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="dropdown-item"
                    >
                      <i className="bi bi-box-arrow-right me-2"></i>Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex align-items-center">
                <Link
                  to="/login"
                  className="nav-link me-3"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-light"
                >
                  Join Now
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
