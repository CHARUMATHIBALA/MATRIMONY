import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import Navbar from '../components/Navbar';

function UserCard({ user, onToggleBlock }) {
  const getProfileImage = () => {
    if (user.profilePicture) return `http://localhost:4000${user.profilePicture}`;
    if (user.photos && user.photos.length > 0) return `http://localhost:4000${user.photos[0]}`;
    return '/placeholder.png';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
          <img
            src={getProfileImage()}
            alt={user.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = '/placeholder.png'; }}
          />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{user.name}</h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              user.isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
            }`}>
              {user.isBlocked ? 'Blocked' : 'Active'}
            </span>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600 mb-4">
            <p><span className="font-medium">Email:</span> {user.email}</p>
            <p><span className="font-medium">Age:</span> {user.age || 'N/A'}</p>
            <p><span className="font-medium">Gender:</span> {user.gender ? (user.gender === 'male' ? '🤵 Groom' : '👰 Bride') : 'N/A'}</p>
            <p><span className="font-medium">Location:</span> {user.location || 'N/A'}</p>
            <p><span className="font-medium">Joined:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
            {user.isPremium && <p className="text-yellow-600 font-medium">⭐ Premium User</p>}
            {user.isAdmin && <p className="text-blue-600 font-medium">👑 Admin</p>}
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => onToggleBlock(user)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition duration-200 ${
                user.isBlocked 
                  ? 'bg-green-500 text-white hover:bg-green-600' 
                  : 'bg-red-500 text-white hover:bg-red-600'
              }`}
            >
              {user.isBlocked ? 'Unblock' : 'Block'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel(){
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const [usersResponse, analyticsResponse] = await Promise.all([
        axios.get('http://localhost:4000/api/admin/users', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:4000/api/admin/analytics', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setUsers(usersResponse.data);
      setAnalytics(analyticsResponse.data);
    } catch (error) {
      console.error('Admin access error:', error);
      if (error.response?.status === 403) {
        alert('Admin access required');
        navigate('/');
      } else if (error.response?.status === 401) {
        alert('Please login as admin');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }

  async function toggleBlock(user) {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:4000/api/admin/block', {
        userId: user._id,
        block: !user.isBlocked
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchData(); // Refresh data
    } catch (error) {
      alert('Error updating user status');
    }
  }

  const getFilteredUsers = () => {
    switch (filter) {
      case 'blocked':
        return users.filter(u => u.isBlocked);
      case 'active':
        return users.filter(u => !u.isBlocked);
      case 'premium':
        return users.filter(u => u.isPremium);
      case 'brides':
        return users.filter(u => u.gender === 'female');
      case 'grooms':
        return users.filter(u => u.gender === 'male');
      default:
        return users;
    }
  };

  const getGenderStats = () => {
    const brides = users.filter(u => u.gender === 'female').length;
    const grooms = users.filter(u => u.gender === 'male').length;
    return [
      { name: 'Brides', value: brides, color: '#ff6fa3' },
      { name: 'Grooms', value: grooms, color: '#6366f1' }
    ];
  };

  const getUserStatusStats = () => {
    const active = users.filter(u => !u.isBlocked).length;
    const blocked = users.filter(u => u.isBlocked).length;
    return [
      { name: 'Active', value: active, color: '#10b981' },
      { name: 'Blocked', value: blocked, color: '#ef4444' }
    ];
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
            <p className="mt-2 text-gray-600">Loading admin panel...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage users and view platform statistics</p>
        </div>

        {/* Statistics Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.users}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Premium Users</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.premium}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-pink-100 text-pink-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Testimonials</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.testimonials}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-100 text-green-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900">{users.filter(u => !u.isBlocked).length}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts */}
        {analytics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Gender Distribution</h3>
              <div className="flex justify-center">
                <PieChart width={300} height={200}>
                  <Pie
                    data={getGenderStats()}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                  >
                    {getGenderStats().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">User Status</h3>
              <div className="flex justify-center">
                <PieChart width={300} height={200}>
                  <Pie
                    data={getUserStatusStats()}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                  >
                    {getUserStatusStats().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </div>
            </div>
          </div>
        )}

        {/* User Management */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 sm:mb-0">User Management</h2>
              
              <div className="flex space-x-2">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="all">All Users ({users.length})</option>
                  <option value="active">Active ({users.filter(u => !u.isBlocked).length})</option>
                  <option value="blocked">Blocked ({users.filter(u => u.isBlocked).length})</option>
                  <option value="premium">Premium ({users.filter(u => u.isPremium).length})</option>
                  <option value="brides">Brides ({users.filter(u => u.gender === 'female').length})</option>
                  <option value="grooms">Grooms ({users.filter(u => u.gender === 'male').length})</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            {getFilteredUsers().length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No users found for the selected filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {getFilteredUsers().map(user => (
                  <UserCard
                    key={user._id}
                    user={user}
                    onToggleBlock={toggleBlock}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
