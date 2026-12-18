import React, { useState } from 'react';

export default function OtpPromptModal({ isOpen, onClose, onSubmit }) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!otp) {
      setError('Please enter the OTP.');
      return;
    }

    if (otp !== '123456') {
      setError('Invalid OTP. Please enter the demo code: 123456');
      return;
    }

    setLoading(true);
    try {
      await onSubmit();
      setOtp(''); // Clear on success
    } catch (err) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(16, 24, 43, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
      <div style={{ background: 'var(--white)', width: '100%', maxWidth: '400px', borderRadius: '16px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', position: 'relative', overflow: 'hidden' }}>
        
        {/* Header Graphic */}
        <div style={{ padding: '2rem 2rem 1rem 2rem', textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(243, 156, 18, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--sz-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          </div>
          <h2 style={{ color: 'var(--sz-navy)', margin: '0 0 0.5rem 0', fontSize: '1.4rem' }}>2-Step Verification</h2>
          <p style={{ color: 'var(--sz-text-light)', fontSize: '0.9rem', margin: 0 }}>
            We've sent a 6-digit verification code to your registered mobile number to authorize this international transfer.
          </p>
          <div style={{ marginTop: '0.5rem', color: 'var(--sz-orange)', fontSize: '0.8rem', fontWeight: 'bold' }}>
            Demo Mode: Enter '123456'
          </div>
        </div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--sz-text-light)', cursor: 'pointer', padding: '0.5rem' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        {/* Form */}
        <div style={{ padding: '0 2rem 2rem 2rem' }}>
          {error && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '0.8rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ color: 'var(--sz-navy)', fontWeight: 600, display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>6-Digit OTP Code</label>
              <input 
                type="text" 
                maxLength="6"
                placeholder="000000" 
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                autoFocus
                style={{ width: '100%', padding: '1rem', fontSize: '1.5rem', textAlign: 'center', letterSpacing: '0.5rem', border: '1px solid var(--sz-border)', borderRadius: '8px', backgroundColor: 'var(--sz-gray-bg)', color: 'var(--sz-navy)', outline: 'none' }} 
              />
            </div>
            
            <button disabled={loading} type="submit" className="sz-btn" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', backgroundColor: 'var(--sz-orange)', color: 'var(--white)', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, fontWeight: 600 }}>
              {loading ? 'Verifying...' : 'Verify & Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
