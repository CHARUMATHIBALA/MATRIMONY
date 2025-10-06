import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ProfileModal from '../components/ProfileModal';

const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

function ProfileCard({ profile, onViewDetails }) {
  const profileImage = profile.profilePicture || profile.photos?.[0] || '/placeholder.png';
  
  return (
    <div className="profile-card">
      <div className="profile-card-body">
        <div className="profile-info">
          <div className="profile-img-lg">
            <img 
              src={profileImage.startsWith('http') ? profileImage : `${API_BASE}${profileImage}`}
              alt={profile.name}
              className="w-100 h-100"
              onError={(e) => {
                e.target.src = '/placeholder.png';
              }}
            />
          </div>
          <div className="profile-details">
            <h3 className="profile-name">{profile.name}</h3>
            <p className="profile-age">{profile.age} years</p>
          </div>
        </div>
        
        <div className="profile-meta">
          {profile.location && (
            <div className="profile-meta-item">
              <i className="bi bi-geo-alt profile-meta-icon"></i>
              {profile.location}
            </div>
          )}
          {profile.education && (
            <div className="profile-meta-item">
              <i className="bi bi-mortarboard profile-meta-icon"></i>
              {profile.education}
            </div>
          )}
          {profile.occupation && (
            <div className="profile-meta-item">
              <i className="bi bi-briefcase profile-meta-icon"></i>
              {profile.occupation}
            </div>
          )}
        </div>
        
        <button
          onClick={() => onViewDetails(profile)}
          className="btn btn-primary w-100"
        >
          See Full Details
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [profiles, setProfiles] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [filters, setFilters] = useState({
    ageMin: '',
    ageMax: '',
    religion: '',
    caste: '',
    location: '',
    hasPhoto: false
  });
  const [sort, setSort] = useState(''); // '', 'recent', 'ageAsc', 'ageDesc', 'verifiedFirst'
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const computeCompatibility = (me, other) => {
    if (!me || !other) return 0;
    let score = 0;
    let total = 0;
    // education match
    total += 1; if (me.education && other.education && me.education === other.education) score += 1;
    // zodiac match (simple exact)
    total += 1; if (me.zodiac && other.zodiac && me.zodiac === other.zodiac) score += 1;
    // location partial match
    total += 1; if (me.location && other.location && me.location.toLowerCase() === other.location.toLowerCase()) score += 1;
    // hobbies overlap
    total += 1; if (Array.isArray(me.hobbies) && Array.isArray(other.hobbies)) {
      const overlap = me.hobbies.filter(h => other.hobbies.includes(h)).length; if (overlap > 0) score += 1;
    }
    // likes overlap
    total += 1; if (Array.isArray(me.likes) && Array.isArray(other.likes)) {
      const overlap = me.likes.filter(h => other.likes.includes(h)).length; if (overlap > 0) score += 1;
    }
    return Math.round((score / total) * 100);
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token) {
      navigate('/login');
      return;
    }

    if (user) {
      setCurrentUser(JSON.parse(user));
    }

    fetchProfiles();
  }, [navigate]);

  const fetchProfiles = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      if (filters.ageMin) params.append('ageMin', filters.ageMin);
      if (filters.ageMax) params.append('ageMax', filters.ageMax);
      // simplified filters only
      if (filters.religion) params.append('religion', filters.religion);
      if (filters.caste) params.append('caste', filters.caste);
      if (filters.location) params.append('location', filters.location);
      if (filters.hasPhoto) params.append('hasPhoto', 'true');
      if (sort) params.append('sort', sort.toLowerCase());

      const response = await axios.get(`${API_BASE}/api/dashboard/profiles?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const me = JSON.parse(localStorage.getItem('user') || '{}');
      const items = Array.isArray(response.data?.items) ? response.data.items : (Array.isArray(response.data) ? response.data : []);
      const withScore = items.map(p => ({ ...p, _compat: computeCompatibility(me, p) }));
      setProfiles(withScore);
      
    } catch (error) {
      console.error('Error fetching profiles:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProfiles();
  };

  // Debounce fetch on filters/sort/page/limit changes
  useEffect(() => {
    const t = setTimeout(() => {
      fetchProfiles();
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sort]);

  const resetFilters = () => {
    setFilters({
      ageMin: '',
      ageMax: '',
      religion: '',
      caste: '',
      location: '',
      hasPhoto: false
    });
    setSort('');
  };

  const getGenderTitle = () => {
    if (!currentUser) return 'Profiles';
    return currentUser.gender === 'male' ? 'Bride Profiles' : 'Groom Profiles';
  };

  const getWelcomeMessage = () => {
    if (!currentUser) return 'Welcome';
    const genderEmoji = currentUser.gender === 'male' ? '🤵' : '👰';
    return `Welcome ${genderEmoji} ${currentUser.name}`;
  };

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      
      <div className="container py-4">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="display-5 fw-bold text-dark mb-2">{getWelcomeMessage()}</h1>
          <p className="text-muted">Find your perfect life partner</p>
        </div>

        {/* Filters */}
        <div className="search-filters mb-4 neon-panel">
          <h2 className="h5 fw-semibold text-dark mb-3 neon-title">Search Filters</h2>
          <form onSubmit={handleFilterSubmit}>
            <div className="row g-3 mb-3">
              <div className="col-md-3">
                <input
                  type="number"
                  placeholder="Min Age"
                  value={filters.ageMin}
                  onChange={(e) => setFilters({...filters, ageMin: e.target.value})}
                  className="form-control neon-input"
                />
              </div>
              <div className="col-md-3">
                <input
                  type="number"
                  placeholder="Max Age"
                  value={filters.ageMax}
                  onChange={(e) => setFilters({...filters, ageMax: e.target.value})}
                  className="form-control neon-input"
                />
              </div>
              <div className="col-md-3">
                <input
                  type="text"
                  placeholder="Religion"
                  value={filters.religion}
                  onChange={(e) => setFilters({...filters, religion: e.target.value})}
                  className="form-control neon-input"
                />
              </div>
              <div className="col-md-3">
                <input
                  type="text"
                  placeholder="Location"
                  value={filters.location}
                  onChange={(e) => setFilters({...filters, location: e.target.value})}
                  className="form-control neon-input"
                />
              </div>
            </div>
            <div className="row g-3 mb-3">
              <div className="col-md-3">
                <input
                  type="text"
                  placeholder="Caste"
                  value={filters.caste}
                  onChange={(e) => setFilters({ ...filters, caste: e.target.value })}
                  className="form-control neon-input"
                />
              </div>
              <div className="col-md-3 d-flex align-items-center">
                <div className="form-check">
                  <input
                    id="hasPhoto"
                    type="checkbox"
                    className="form-check-input"
                    checked={filters.hasPhoto}
                    onChange={(e) => setFilters({ ...filters, hasPhoto: e.target.checked })}
                  />
                  <label htmlFor="hasPhoto" className="form-check-label ms-2">Has Photo</label>
                </div>
              </div>
              <div className="col-md-3">
                <select
                  className="form-select neon-input"
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                >
                  <option value="">Boosted & Recent</option>
                  <option value="recent">Recent</option>
                  <option value="ageAsc">Age: Low to High</option>
                  <option value="ageDesc">Age: High to Low</option>
                  <option value="verifiedFirst">Verified First</option>
                </select>
              </div>
              
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-neon px-4"
            >
              <i className="bi bi-search me-2"></i>Search Profiles
            </button>
            <button
              type="button"
              className="btn btn-outline-primary ms-2"
              onClick={resetFilters}
            >
              Reset
            </button>
          </form>
        </div>

        {/* Profiles Grid */}
        <div className="mb-4">
          <h2 className="h3 fw-bold text-dark mb-4">{getGenderTitle()}</h2>
          
          {loading ? (
            <div className="text-center py-5">
              <div className="loading-spinner mx-auto mb-3"></div>
              <p className="text-muted">Loading profiles...</p>
            </div>
          ) : profiles.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted fs-5">No profiles found matching your criteria.</p>
              <p className="text-muted mt-2">Try adjusting your search filters.</p>
            </div>
          ) : (
              <div className="row g-4">
              {profiles.map((profile) => (
                <div key={profile._id} className="col-lg-3 col-md-4 col-sm-6">
                  <ProfileCard
                    profile={profile}
                    onViewDetails={setSelectedProfile}
                  />
                  <div className="text-center mt-2 small text-muted">Compatibility: <span className="fw-semibold">{Number.isFinite(profile._compat) ? `${profile._compat}%` : '—'}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination removed as requested */}
      </div>

      {/* Profile Modal */}
      {selectedProfile && (
        <ProfileModal
          profile={selectedProfile}
          onClose={() => setSelectedProfile(null)}
        />
      )}
    </div>
  );
}
