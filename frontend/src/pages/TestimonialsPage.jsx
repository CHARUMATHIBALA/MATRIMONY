import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

function TestimonialCard({ testimonial }) {
  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder.png';
    return imagePath.startsWith('http') ? imagePath : `http://localhost:4000${imagePath}`;
  };

  return (
    <div className="testimonial-card">
      <div className="testimonial-text">
        "{testimonial.story}"
      </div>
      <div className="testimonial-author">
        <img
          src={getImageUrl(testimonial.photo)}
          alt={testimonial.name}
          className="testimonial-avatar"
          onError={(e) => {
            e.target.src = '/placeholder.png';
          }}
        />
        <div className="testimonial-info">
          <h6 className="mb-0">{testimonial.name}</h6>
          <small className="text-muted">{new Date(testimonial.createdAt).toLocaleDateString()}</small>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:4000/api/testimonials');
      setTestimonials(response.data);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTestimonial = async (e) => {
    e.preventDefault();
    
    if (!isLoggedIn) {
      alert('Please login to add a testimonial');
      navigate('/login');
      return;
    }

    if (!story.trim()) {
      alert('Please enter your story');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:4000/api/testimonial', 
        { story: story.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Thank you for sharing your story!');
      setStory('');
      setShowForm(false);
      fetchTestimonials(); // Refresh testimonials
    } catch (error) {
      alert('Error submitting testimonial. Please try again.');
      console.error('Error submitting testimonial:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 bg-light">
      <Navbar />
      
      <div className="container py-4">
        {/* Header */}
        <div className="text-center mb-5">
          <h1 className="display-4 fw-bold text-dark mb-3">Success Stories</h1>
          <p className="lead text-muted mb-4">
            Real couples, real love stories. Read how our platform helped them find their perfect match.
          </p>
          
          {isLoggedIn && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn btn-primary btn-lg px-4"
            >
              {showForm ? 'Cancel' : '💕 Share Your Story'}
            </button>
          )}
        </div>

        {/* Add Testimonial Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Share Your Success Story</h2>
            <form onSubmit={handleSubmitTestimonial}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Story
                </label>
                <textarea
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  placeholder="Tell us about your journey and how you found your perfect match through our platform..."
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
                  required
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-gradient-to-r from-pink-500 to-pink-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-pink-600 hover:to-pink-700 transition duration-200 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Story'}
                </button>
                
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-400 transition duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Login Prompt for Non-logged Users */}
        {!isLoggedIn && (
          <div className="bg-pink-50 border border-pink-200 rounded-lg p-6 mb-8 text-center">
            <h3 className="text-lg font-semibold text-pink-800 mb-2">Want to Share Your Story?</h3>
            <p className="text-pink-600 mb-4">Join our community and share your success story with others!</p>
            <div className="space-x-4">
              <button
                onClick={() => navigate('/login')}
                className="bg-pink-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-pink-600 transition duration-200"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="bg-white text-pink-600 border border-pink-500 px-6 py-2 rounded-lg font-semibold hover:bg-pink-50 transition duration-200"
              >
                Join Now
              </button>
            </div>
          </div>
        )}

        {/* Testimonials Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
            <p className="mt-2 text-gray-600">Loading testimonials...</p>
          </div>
        ) : testimonials.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💕</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Stories Yet</h3>
            <p className="text-gray-600">Be the first to share your success story!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial._id} testimonial={testimonial} />
            ))}
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center mt-16 bg-gradient-to-r from-pink-500 to-pink-600 rounded-lg p-8 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Find Your Perfect Match?</h2>
          <p className="text-xl mb-6">Join thousands of happy couples who found love through our platform.</p>
          {!isLoggedIn ? (
            <div className="space-x-4">
              <button
                onClick={() => navigate('/register')}
                className="bg-white text-pink-600 px-8 py-3 rounded-lg font-semibold hover:bg-pink-50 transition duration-200"
              >
                Get Started Today
              </button>
              <button
                onClick={() => navigate('/login')}
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-pink-600 transition duration-200"
              >
                Sign In
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-white text-pink-600 px-8 py-3 rounded-lg font-semibold hover:bg-pink-50 transition duration-200"
            >
              Browse Profiles
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
