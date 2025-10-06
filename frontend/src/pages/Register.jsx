import React, { useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function Register() {
  const API_BASE = import.meta.env?.VITE_API_BASE || 'http://localhost:4000';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    gender: '',
    location: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (errors.general) setErrors(prev => ({ ...prev, general: '' }));
  };

  const validateForm = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!form.name.trim()) nextErrors.name = 'Name is required';
    if (!form.email.trim()) nextErrors.email = 'Email is required';
    else if (!emailRegex.test(form.email)) nextErrors.email = 'Enter a valid email';

    if (!form.password) nextErrors.password = 'Password is required';
    else if (form.password.length < 6) nextErrors.password = 'Min 6 characters';

    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm password';
    else if (form.password !== form.confirmPassword) nextErrors.confirmPassword = 'Passwords do not match';

    const ageNum = parseInt(form.age);
    if (!form.age) nextErrors.age = 'Age is required';
    else if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) nextErrors.age = 'Age must be 18-100';

    if (!form.gender) nextErrors.gender = 'Select gender';
    if (form.phone && form.phone.replace(/\D/g, '').length < 10) nextErrors.phone = 'Enter valid phone';

    if (!acceptTerms) nextErrors.terms = 'You must accept the terms';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const { confirmPassword, ...payload } = form;
      const res = await axios.post(`${API_BASE}/api/auth/register`, payload, { validateStatus: () => true });
      if (res.status >= 400) {
        setErrors({ general: res.data?.error || 'Registration failed. Try again.' });
        return;
      }
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setErrors({ general: err.response?.data?.error || 'Something went wrong' });
    } finally {
      setIsLoading(false);
    }
  };

  const canSubmit = useMemo(() => {
    if (isLoading) return false;
    const requiredOk = Boolean(
      form.name?.trim() &&
      form.email?.trim() &&
      form.password &&
      form.confirmPassword &&
      form.age &&
      form.gender &&
      acceptTerms
    );
    const hasOnlyGeneralErrors = Object.keys(errors || {}).every(k => k === 'general' || !errors[k]);
    return requiredOk && hasOnlyGeneralErrors;
  }, [isLoading, form, errors, acceptTerms]);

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
              <h2 className="fw-bold mb-3">Create your Matrimony profile</h2>
              <p className="mb-4 opacity-75">Find meaningful connections tailored to your preferences. Join a trusted community and start your journey today.</p>
              <ul className="mb-0 ps-3">
                <li className="mb-2">Verified profiles and smart matching</li>
                <li className="mb-2">Privacy-first, you control your data</li>
                <li className="mb-0">Chat, shortlist, and share success stories</li>
              </ul>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body p-4 p-md-4">
                <h3 className="fw-semibold mb-3">Create account</h3>
                <p className="text-muted mb-4">It only takes a minute to get started.</p>

                {errors.general && (
                  <div className="alert alert-danger" role="alert">{errors.general}</div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="name" className="form-label">Full name</label>
                    <input id="name" name="name" type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={handleChange} placeholder="John Doe" required />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input id="email" name="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={handleChange} placeholder="you@example.com" required />
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="password" className="form-label">Password</label>
                      <div className="input-group">
                        <input id="password" name="password" type={showPassword ? 'text' : 'password'} className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={form.password} onChange={handleChange} placeholder="••••••••" required />
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowPassword(v => !v)} aria-label="Toggle password visibility">{showPassword ? 'Hide' : 'Show'}</button>
                        {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="confirmPassword" className="form-label">Confirm password</label>
                      <div className="input-group">
                        <input id="confirmPassword" name="confirmPassword" type={showConfirm ? 'text' : 'password'} className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`} value={form.confirmPassword} onChange={handleChange} placeholder="••••••••" required />
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowConfirm(v => !v)} aria-label="Toggle confirm visibility">{showConfirm ? 'Hide' : 'Show'}</button>
                        {errors.confirmPassword && <div className="invalid-feedback d-block">{errors.confirmPassword}</div>}
                      </div>
                    </div>
                  </div>

                  <div className="row g-3 mt-1">
                    <div className="col-md-4">
                      <label htmlFor="age" className="form-label">Age</label>
                      <input id="age" name="age" type="number" min="18" max="100" className={`form-control ${errors.age ? 'is-invalid' : ''}`} value={form.age} onChange={handleChange} placeholder="25" required />
                      {errors.age && <div className="invalid-feedback">{errors.age}</div>}
                    </div>
                    <div className="col-md-8">
                      <label htmlFor="gender" className="form-label">Gender</label>
                      <div className="d-flex gap-3 align-items-center">
                        <div className="form-check">
                          <input className="form-check-input" type="radio" name="gender" id="genderMale" value="male" checked={form.gender === 'male'} onChange={handleChange} />
                          <label className="form-check-label" htmlFor="genderMale">Male</label>
                        </div>
                        <div className="form-check">
                          <input className="form-check-input" type="radio" name="gender" id="genderFemale" value="female" checked={form.gender === 'female'} onChange={handleChange} />
                          <label className="form-check-label" htmlFor="genderFemale">Female</label>
                        </div>
                      </div>
                      {errors.gender && <div className="text-danger small mt-1">{errors.gender}</div>}
                    </div>
                  </div>

                  <div className="row g-3 mt-1">
                    <div className="col-md-6">
                      <label htmlFor="location" className="form-label">Location (optional)</label>
                      <input id="location" name="location" type="text" className="form-control" value={form.location} onChange={handleChange} placeholder="City, Country" />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="phone" className="form-label">Phone (optional)</label>
                      <input id="phone" name="phone" type="tel" className={`form-control ${errors.phone ? 'is-invalid' : ''}`} value={form.phone} onChange={handleChange} placeholder="10+ digits" />
                      {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                    </div>
                  </div>

                  <div className="form-check mt-3">
                    <input className={`form-check-input ${errors.terms ? 'is-invalid' : ''}`} type="checkbox" id="acceptTerms" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} />
                    <label className="form-check-label" htmlFor="acceptTerms">
                      I agree to the Terms and Privacy Policy
                    </label>
                    {errors.terms && <div className="invalid-feedback d-block">{errors.terms}</div>}
                  </div>

                  <button type="submit" className="btn btn-primary w-100 mt-3 py-2" disabled={!canSubmit} aria-busy={isLoading}>
                    {isLoading ? 'Creating account…' : 'Create Account'}
                  </button>

                  <p className="text-center text-muted mt-3 mb-0">
                    Already have an account? <button type="button" className="btn btn-link p-0" onClick={() => navigate('/login')}>Sign in</button>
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
