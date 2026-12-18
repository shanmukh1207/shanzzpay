import React, { useState } from 'react';
import { useData } from '../DataContext';

export default function PasswordPromptModal({ isOpen, onClose, onSubmit, amount }) {
  const { user } = useData();
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!inputValue) {
      setError(`Please enter your ${user?.isTwoFactorEnabled ? '2FA code' : 'password'}`);
      return;
    }

    setLoading(true);
    try {
      await onSubmit(inputValue); // inputValue can be password or 2FA code
      setInputValue('');
      onClose();
    } catch (err) {
      setError(err.message || 'Incorrect credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setInputValue('');
    setError('');
    onClose();
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '400px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', position: 'relative' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--sz-navy)' }}>
            {user?.isTwoFactorEnabled ? 'Enter 2FA Code' : 'Enter Password'}
          </h2>
          <button onClick={handleClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--sz-text-light)' }}>&times;</button>
        </div>

        <div style={{ marginBottom: '1.5rem', color: 'var(--sz-text-light)', fontSize: '0.95rem', lineHeight: 1.5 }}>
          You are about to authorize a transfer of <strong style={{ color: 'var(--sz-navy)', fontSize: '1.1rem' }}>₹{amount?.toLocaleString('en-IN')}</strong>. 
          Please enter your {user?.isTwoFactorEnabled ? '6-digit Authenticator code' : 'account password'} to confirm this transaction.
        </div>

        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '0.8rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--sz-navy)' }}>
            {user?.isTwoFactorEnabled ? 'Authenticator Code' : 'Password'}
          </label>
          <input 
            type={user?.isTwoFactorEnabled ? "text" : "password"} 
            value={inputValue} 
            onChange={(e) => setInputValue(e.target.value)} 
            placeholder={user?.isTwoFactorEnabled ? "123456" : "••••••••"}
            maxLength={user?.isTwoFactorEnabled ? "6" : undefined}
            style={{ 
              width: '100%', 
              padding: '1rem', 
              border: '1px solid var(--sz-border)', 
              borderRadius: '8px', 
              fontSize: user?.isTwoFactorEnabled ? '1.5rem' : '1.1rem', 
              letterSpacing: user?.isTwoFactorEnabled ? '4px' : 'normal',
              textAlign: user?.isTwoFactorEnabled ? 'center' : 'left',
              marginBottom: '1.5rem',
              boxSizing: 'border-box'
            }}
            autoFocus
          />
          
          <button 
            type="submit" 
            disabled={loading}
            className="sz-btn sz-btn-primary" 
            style={{ width: '100%', padding: '1rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Verifying...' : 'Confirm'}
          </button>
        </form>
      </div>
    </div>
  );
}
