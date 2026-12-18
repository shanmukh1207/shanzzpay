import React, { useState } from 'react';
import { useData } from '../DataContext';

export default function Contact() {
  const { api } = useData();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    
    try {
      const res = await api.post(`/contact`, formData);
      setStatus({ type: 'success', text: res.data.message });
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        subject: 'General Inquiry',
        message: ''
      });
    } catch (error) {
      setStatus({ type: 'error', text: error.response?.data?.message || 'Failed to send message.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="generic-page" style={{ maxWidth: '800px', margin: '4rem auto', padding: '0', overflow: 'hidden' }}>
      <div style={{ background: 'var(--sz-navy)', padding: '3rem', color: 'var(--white)', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Get in Touch</h1>
        <p style={{ opacity: 0.8, fontSize: '1.1rem' }}>Our global support team is available 24/7 to help you with your account.</p>
      </div>
      
      <div style={{ padding: '3rem' }}>
        {status && (
          <div style={{ padding: '1rem', marginBottom: '2rem', borderRadius: '8px', textAlign: 'center', backgroundColor: status.type === 'success' ? '#d1fae5' : '#fee2e2', color: status.type === 'success' ? '#065f46' : '#991b1b' }}>
            {status.text}
          </div>
        )}
      
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>First Name</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Last Name</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required />
            </div>
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required />
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Subject</label>
            <select name="subject" value={formData.subject} onChange={handleChange} style={{ width: '100%', padding: '0.85rem 1rem', fontSize: '1rem', border: '1.5px solid var(--sz-border)', borderRadius: '8px', backgroundColor: '#fafafa' }}>
              <option>General Inquiry</option>
              <option>Technical Support</option>
              <option>Sales & Partnerships</option>
            </select>
          </div>
          
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Message</label>
            <textarea name="message" value={formData.message} onChange={handleChange} placeholder="How can we help you?" rows="5" style={{ width: '100%', padding: '0.85rem 1rem', fontSize: '1rem', border: '1.5px solid var(--sz-border)', borderRadius: '8px', backgroundColor: '#fafafa', resize: 'vertical' }} required></textarea>
          </div>
          
          <button type="submit" className="sz-btn sz-btn-primary" disabled={loading} style={{ padding: '1rem', fontSize: '1.1rem', marginTop: '1rem' }}>
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
