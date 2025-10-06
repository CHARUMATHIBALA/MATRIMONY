import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
// Bootstrap is loaded via CDN in index.html
import App from './App';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProfileEdit from './pages/ProfileEdit';
import Profile from './pages/Profile';
import MyGallery from './pages/MyGallery';
import InterestsReceived from './pages/InterestsReceived';
import AdminPanel from './pages/AdminPanel';
import TestimonialsPage from './pages/TestimonialsPage';
import Contacts from './pages/Contacts';
import './global.css';
import NotificationCenter from './components/NotificationCenter';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <NotificationCenter />
      <Routes>
        <Route path='/' element={<App />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/dashboard' element={<Dashboard />} />
        <Route path='/edit' element={<ProfileEdit />} />
        <Route path='/profile' element={<Profile />} />
        <Route path='/my-gallery' element={<MyGallery />} />
        <Route path='/interests' element={<InterestsReceived />} />
        <Route path='/gallery' element={<MyGallery />} />
        <Route path='/admin' element={<AdminPanel />} />
        <Route path='/testimonials' element={<TestimonialsPage />} />
        <Route path='/search' element={<Dashboard />} />
        <Route path='/contact' element={<Contacts />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
