import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../DataContext';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { user, register } = useData();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !password) {
      setError('Please fill in all fields to continue.');
      return;
    }

    if (!/^\d{10}$/.test(trimmedPhone)) {
      setError('Phone number must be exactly 10 digits.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must include at least one uppercase letter and one number.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!acceptTerms) {
      setError('Please accept the terms and privacy policy to continue.');
      return;
    }

    setLoading(true);
    try {
      await register(trimmedName, trimmedEmail, password, trimmedPhone);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Unable to create your account right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container" style={{ padding: '2rem 0' }}>
      <div className="auth-shell">
        <div className="auth-side-panel">
          <div className="auth-badge">Start secure</div>
          <h2>Create your account in under a minute.</h2>
          <p>Open a digital wallet, send money globally, and manage your transactions from one secure place.</p>

          <ul className="auth-feature-list">
            <li>Instant wallet setup</li>
            <li>Safe international transfers</li>
            <li>Transaction tracking and alerts</li>
          </ul>
        </div>

        <div className="auth-card">
          <h1>Create account</h1>
          <p className="auth-subtitle">Set up your secure profile</p>

          {error && <div className="auth-alert auth-alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="Rahul Kumar" value={name} onChange={e => setName(e.target.value)} autoComplete="name" required />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input type="tel" placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" required />
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="password-field-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <ul className="password-rules">
                <li>At least 8 characters</li>
                <li>1 uppercase letter</li>
                <li>1 number</li>
              </ul>
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <label className="checkbox-row terms-row">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={e => setAcceptTerms(e.target.checked)}
              />
              <span>I agree to the Terms and Privacy Policy.</span>
            </label>

            <button type="submit" disabled={loading} className="sz-btn sz-btn-primary form-submit-btn" style={{ opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-links">
            <p>Already have an account? <Link to="/login">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
