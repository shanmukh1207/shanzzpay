import React, { useState, useRef } from 'react';
import { useData } from '../DataContext';
import axios from 'axios';

export default function Profile() {
  const {user, loading, updateProfile, logout, api, setUser } = useData();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [isPhoneEditable, setIsPhoneEditable] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [kycUploading, setKycUploading] = useState(false);
  const fileInputRef = useRef(null);
  const kycInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' or 'security'
  
  const [twoFactorSetup, setTwoFactorSetup] = useState(null);
  const [twoFactorToken, setTwoFactorToken] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const BASE_URL = API_URL.replace('/api', '');

  if (loading || !user) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading profile...</div>;
  }

  const handleEditClick = () => {
    setFormData({ name: user.name, email: user.email, phone: user.phone });
    setIsEditing(true);
    setIsPhoneEditable(false);
    setProfileError('');
  };

  const handleSave = async () => {
    try {
      setProfileError('');
      await updateProfile(formData);
      setIsEditing(false);
      
      if (formData.phone !== user.phone) {
        window.location.reload();
      }
    } catch (e) {
      setProfileError(e.message);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setUploading(true);
    try {
      const res = await api.post(`/upload/avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      
      // We don't have setUser directly in DataContext returned, wait, I can just reload page or add setUser to DataContext. 
      // Actually, I can just reload for now, or update DataContext to return setUser. 
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert('Error uploading avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleKycUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('kycDocument', file);

    setKycUploading(true);
    try {
      await api.post(`/upload/kyc`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      alert('KYC Document uploaded successfully! Pending Admin approval.');
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert('Error uploading KYC Document');
    } finally {
      setKycUploading(false);
    }
  };

  const handleSetup2FA = async () => {
    try {
      const res = await api.get(`/auth/2fa/setup`);
      setTwoFactorSetup(res.data);
    } catch (error) {
      console.error("Failed to setup 2FA", error);
      alert("Failed to setup 2FA: " + (error.response?.data?.message || error.message));
    }
  };

  const scrollTo2FA = () => {
    setTimeout(() => {
      document.getElementById('2fa-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleVerify2FA = async () => {
    try {
      await api.post(`/auth/2fa/verify`, {
        token: twoFactorToken,
        secret: twoFactorSetup.secret
      });
      alert('2FA Enabled Successfully!');
      window.location.reload();
    } catch (error) {
      alert('Invalid 2FA code. Please try again.');
    }
  };

  const handleSecuritySettings = () => {
    setActiveTab('security');
  };

  const handleKycClick = () => {
    kycInputRef.current?.click();
  };

  const securityChecklist = [
    {
      label: 'Identity verification',
      status: user.kycStatus === 'verified' ? 'Verified' : user.kycStatus === 'pending' ? 'In review' : 'Required',
      action: user.kycStatus === 'verified' ? 'Verified' : 'Upload ID',
      onClick: handleKycClick,
      tone: user.kycStatus === 'verified' ? 'success' : user.kycStatus === 'pending' ? 'warning' : 'danger'
    },
    {
      label: 'Two-factor authentication',
      status: user.isTwoFactorEnabled ? 'Enabled' : 'Not enabled',
      action: user.isTwoFactorEnabled ? 'Protected' : 'Enable 2FA',
      onClick: () => { setActiveTab('security'); handleSetup2FA(); scrollTo2FA(); },
      tone: user.isTwoFactorEnabled ? 'success' : 'danger'
    },
    {
      label: 'Profile completion',
      status: user.name && user.email && user.phone ? 'Complete' : 'Incomplete',
      action: user.name && user.email && user.phone ? 'Ready' : 'Complete profile',
      onClick: () => { setActiveTab('profile'); setIsEditing(true); setFormData({ name: user.name, email: user.email, phone: user.phone }); },
      tone: user.name && user.email && user.phone ? 'success' : 'warning'
    }
  ];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', paddingTop: '2rem' }}>
      <header className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--sz-navy)', margin: '0 0 0.5rem 0' }}>Profile & Settings</h1>
          <p style={{ color: 'var(--sz-text-light)', margin: 0 }}>Manage your account details and security.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setActiveTab('profile')} 
            style={{ padding: '0.8rem 1.5rem', background: activeTab === 'profile' ? 'var(--sz-navy)' : 'transparent', color: activeTab === 'profile' ? 'var(--white)' : 'var(--sz-navy)', border: '1px solid var(--sz-navy)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Profile Info
          </button>
          <button 
            onClick={() => setActiveTab('security')} 
            style={{ padding: '0.8rem 1.5rem', background: activeTab === 'security' ? 'var(--sz-navy)' : 'transparent', color: activeTab === 'security' ? 'var(--white)' : 'var(--sz-navy)', border: '1px solid var(--sz-navy)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Security & 2FA
          </button>
        </div>
      </header>

      {activeTab === 'profile' && (
      <>
        <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', border: '1px solid var(--sz-border)', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div 
            onClick={() => fileInputRef.current.click()}
            style={{ 
              width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--sz-navy)', 
              color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', 
              fontSize: '2rem', fontWeight: 'bold', marginRight: '1.5rem', flexShrink: 0, 
              cursor: 'pointer', position: 'relative', overflow: 'hidden', border: '3px solid white', boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
            }}
          >
            {user.avatar ? (
              <img src={`${BASE_URL}${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user.name.charAt(0)
            )}
            <div style={{ position: 'absolute', bottom: 0, background: 'rgba(0,0,0,0.5)', width: '100%', height: '30%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--white)" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
            </div>
          </div>
          <input type="file" ref={fileInputRef} onChange={handleAvatarChange} style={{ display: 'none' }} accept="image/*" />
          <div style={{ flexGrow: 1 }}>
            {isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {profileError && <div style={{ color: '#ef4444', backgroundColor: '#fee2e2', padding: '0.5rem', borderRadius: '4px', fontSize: '0.9rem' }}>{profileError}</div>}
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--sz-border)', fontSize: '1rem' }}
                  placeholder="Name"
                />
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--sz-border)', fontSize: '1rem' }}
                  placeholder="Email"
                />
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    type="text" 
                    value={formData.phone} 
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    disabled={!isPhoneEditable}
                    placeholder="Phone Number"
                    style={{ flexGrow: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--sz-border)', fontSize: '1rem', backgroundColor: isPhoneEditable ? 'var(--white)' : 'var(--sz-gray-bg)', color: isPhoneEditable ? 'var(--sz-text-dark)' : 'var(--sz-text-light)' }}
                  />
                  {!isPhoneEditable && (
                    <button 
                      type="button" 
                      onClick={() => {
                        const confirm = window.confirm("WARNING: Changing your phone number will restart your account and wipe off all your data (balance, transactions, KYC). Are you sure you want to proceed?");
                        if (confirm) setIsPhoneEditable(true);
                      }} 
                      className="sz-btn sz-btn-outline" 
                      style={{ padding: '0.5rem 1rem' }}
                    >
                      Change Number
                    </button>
                  )}
                </div>
                
                <div style={{ marginTop: '0.5rem' }}>
                  <button onClick={handleSave} className="sz-btn sz-btn-primary" style={{ padding: '0.4rem 1rem', marginRight: '0.5rem' }}>Save</button>
                  <button onClick={() => setIsEditing(false)} className="sz-btn sz-btn-outline" style={{ padding: '0.4rem 1rem' }}>Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <h2 style={{ margin: '0 0 0.5rem 0', color: 'var(--sz-navy)' }}>{user.name}</h2>
                <p style={{ margin: 0, color: 'var(--sz-text-light)' }}>{user.email}</p>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--sz-text-light)' }}>{user.phone}</p>
              </>
            )}
          </div>
            {!isEditing && (
              <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1rem' }}>
                {user.kycStatus === 'verified' && (
                  <span style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#d1fae5', color: '#059669', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 600 }}>
                    ✓ KYC Verified
                  </span>
                )}
                {user.kycStatus === 'pending' && (
                  <span style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#fef3c7', color: '#d97706', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 600 }}>
                    ⏳ KYC Pending Review
                  </span>
                )}
                {user.kycStatus === 'rejected' && (
                  <span style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#fee2e2', color: '#ef4444', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 600 }}>
                    ❌ KYC Rejected
                  </span>
                )}
                {(user.kycStatus === 'unverified' || user.kycStatus === 'rejected') && (
                  <button 
                    onClick={() => kycInputRef.current.click()} 
                    disabled={kycUploading}
                    className="sz-btn sz-btn-outline" 
                    style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                  >
                    {kycUploading ? 'Uploading...' : 'Upload KYC ID (Aadhaar/PAN)'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
        <button onClick={handleEditClick} className="sz-btn" style={{ padding: '1.5rem', background: 'var(--white)', border: '1px solid var(--sz-border)', borderRadius: '12px', display: 'flex', alignItems: 'center', color: 'var(--sz-navy)', fontSize: '1.1rem', fontWeight: 500, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '1rem', color: 'var(--sz-orange)' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            Edit Profile
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--sz-text-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>

        <button onClick={handleSecuritySettings} className="sz-btn" style={{ padding: '1.5rem', background: 'var(--white)', border: '1px solid var(--sz-border)', borderRadius: '12px', display: 'flex', alignItems: 'center', color: 'var(--sz-navy)', fontSize: '1.1rem', fontWeight: 500, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '1rem', color: 'var(--sz-orange)' }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            Security Settings
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--sz-text-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>

        <button onClick={logout} className="sz-btn" style={{ padding: '1.5rem', background: 'var(--white)', border: '1px solid var(--sz-border)', borderRadius: '12px', display: 'flex', alignItems: 'center', color: '#ef4444', fontSize: '1.1rem', fontWeight: 500, marginTop: '2rem', justifyContent: 'center' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          Logout
        </button>
      </div>
      </>
      )}

      {activeTab === 'security' && (
        <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', border: '1px solid var(--sz-border)' }}>
          <div className="security-overview-card">
            <div>
              <span className="security-tag">Account protection</span>
              <h2 style={{ color: 'var(--sz-navy)', margin: '0.5rem 0 0.3rem 0' }}>Security status</h2>
              <p style={{ color: 'var(--sz-text-light)', margin: 0 }}>
                Your transfers and balances are safer when identity, profile, and login protection are fully complete.
              </p>
            </div>
            <div className="security-score-pill">
              {Math.min(100, [user.kycStatus === 'verified', user.isTwoFactorEnabled, user.name && user.email && user.phone].filter(Boolean).length * 33)}%
            </div>
          </div>

          <div className="security-checklist">
            {securityChecklist.map((item) => (
              <div key={item.label} className={`security-check-item ${item.tone}`}>
                <div>
                  <span>{item.label}</span>
                  <strong>{item.status}</strong>
                </div>
                <button type="button" onClick={item.onClick} className="security-action-btn">
                  {item.action}
                </button>
              </div>
            ))}
          </div>

          <div id="2fa-section" style={{ marginTop: '2rem' }}>
            <h3 style={{ color: 'var(--sz-navy)', marginBottom: '1rem' }}>Two-Factor Authentication (2FA)</h3>
            {user.isTwoFactorEnabled ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#d1fae5', color: '#059669', borderRadius: '8px', fontWeight: 'bold' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                Two-Factor Authentication is currently enabled on your account.
              </div>
            ) : (
              <div>
                <p style={{ color: 'var(--sz-text-light)', marginBottom: '1.5rem' }}>
                  Secure your account by requiring a 6-digit code from Google Authenticator every time you send money or withdraw funds.
                </p>

                {!twoFactorSetup ? (
                  <button onClick={() => { handleSetup2FA(); scrollTo2FA(); }} className="sz-btn sz-btn-primary" style={{ padding: '0.8rem 1.5rem' }}>
                    Set up Google Authenticator
                  </button>
                ) : (
                  <div style={{ background: 'var(--sz-gray-bg)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--sz-border)', maxWidth: '400px' }}>
                    <h4 style={{ margin: '0 0 1rem 0', color: 'var(--sz-navy)' }}>1. Scan this QR Code</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--sz-text-light)' }}>Open Google Authenticator and scan the image below.</p>
                    <img src={twoFactorSetup.qrCode} alt="QR Code" style={{ display: 'block', margin: '1rem auto', border: '8px solid white', borderRadius: '8px' }} />

                    <h4 style={{ margin: '1.5rem 0 0.5rem 0', color: 'var(--sz-navy)' }}>2. Enter the 6-digit code</h4>
                    <input
                      type="text"
                      value={twoFactorToken}
                      onChange={(e) => setTwoFactorToken(e.target.value)}
                      placeholder="e.g. 123456"
                      style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--sz-border)', marginBottom: '1rem', fontSize: '1.1rem', letterSpacing: '2px', textAlign: 'center' }}
                      maxLength="6"
                    />
                    <button onClick={handleVerify2FA} className="sz-btn sz-btn-primary" style={{ width: '100%', padding: '0.8rem' }}>
                      Verify & Enable
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      <input type="file" ref={kycInputRef} onChange={handleKycUpload} style={{ display: 'none' }} accept="image/*,application/pdf" />
    </div>
  );
}
