import React, { useState } from 'react';
import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { useTheme } from '../ThemeContext';
import { useData } from '../DataContext';

export default function DashboardLayout() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { loading, api, user } = useData();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const BASE_URL = API_URL.replace('/api', '');

  if (!user && !loading) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { name: 'Overview', path: '/dashboard', icon: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path> },
    { name: 'Send Money', path: '/dashboard/send', icon: <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path> },
    { name: 'Transactions', path: '/dashboard/transactions', icon: <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path> },
    { name: 'Currency Exchange', path: '/dashboard/forex', icon: <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path> },
    { name: 'Profile', path: '/dashboard/profile', icon: <circle cx="12" cy="12" r="3"></circle> },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Panel', path: '/dashboard/admin', icon: <path d="M12 2l9 4-9 4-9-4 9-4zm0 6l9 4-9 4-9-4 9-4zm0 6l9 4-9 4-9-4 9-4z"></path> });
  }

  return (
    <div className="dashboard-container">
      {/* Mobile Header */}
      <div className="dashboard-mobile-header">
        <Link to="/" className="sz-brand" style={{ fontSize: '1.2rem' }}>
          <img src={logo} alt="Shanzzpay" style={{ height: '30px', width: '30px', objectFit: 'cover', objectPosition: 'left center', margin: 0 }} onError={(e) => { e.target.style.display = 'none' }} />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={toggleTheme} className="mobile-theme-btn" style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0', color: 'var(--sz-navy)', display: 'flex', alignItems: 'center' }}>
            {theme === 'light' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="4.22" x2="19.78" y2="5.64"></line></svg>
            )}
          </button>
          <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--sz-navy)" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
          </button>
        </div>
      </div>

      {/* Overlay */}
      <div className={`sidebar-overlay ${isSidebarOpen ? 'active' : ''}`} onClick={() => setIsSidebarOpen(false)}></div>

      {/* Sidebar Navigation */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="sz-brand" style={{ fontSize: '1.4rem' }}>
            <img src={logo} alt="Shanzzpay" style={{ height: '36px', width: '36px', objectFit: 'cover', objectPosition: 'left center', margin: 0 }} onError={(e) => { e.target.style.display = 'none' }} />
          </Link>
          <button onClick={toggleTheme} className="desktop-theme-btn" style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0', color: 'var(--sz-navy)', display: 'flex', alignItems: 'center' }}>
            {theme === 'light' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="4.22" x2="19.78" y2="5.64"></line></svg>
            )}
          </button>
          <button className="sidebar-close-btn" onClick={() => setIsSidebarOpen(false)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        
        <nav style={{ padding: '2rem 1.5rem', flexGrow: 1 }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.5rem' }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.name}>
                  <Link 
                    to={item.path} 
                    onClick={() => setIsSidebarOpen(false)}
                    style={{ 
                      display: 'flex', alignItems: 'center', padding: '0.8rem 1rem', borderRadius: '8px', 
                      backgroundColor: isActive ? 'rgba(243, 156, 18, 0.1)' : 'transparent', 
                      color: isActive ? 'var(--sz-orange)' : 'var(--sz-text-light)', 
                      textDecoration: 'none', fontWeight: isActive ? 600 : 500, transition: 'all 0.2s' 
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px' }}>
                      {item.icon}
                    </svg>
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        
        <div style={{ padding: '2rem 1.5rem', borderTop: '1px solid var(--sz-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--sz-navy)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginRight: '12px', flexShrink: 0, overflow: 'hidden' }}>
              {user?.avatar ? (
                <img src={`${BASE_URL}${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                user?.name?.charAt(0) || 'S'
              )}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 600, color: 'var(--sz-navy)', fontSize: '0.9rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.name || 'Loading...'}</div>
              <div style={{ color: 'var(--sz-text-light)', fontSize: '0.8rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.email || ''}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main">
        <Outlet />
      </main>

      <nav className="mobile-bottom-nav" aria-label="Dashboard mobile navigation">
        {navItems.slice(0, 5).map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`mobile-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setIsSidebarOpen(false)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {item.icon}
              </svg>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
