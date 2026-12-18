import { useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import logo from './assets/logo.png'
import Home from './pages/Home'
import About from './pages/About'
import Features from './pages/Features'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Terms from './pages/Terms'
import DashboardLayout from './components/DashboardLayout'
import DashboardHome from './pages/DashboardHome'
import SendMoney from './pages/SendMoney'

import Transactions from './pages/Transactions'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import ForexExchange from './pages/ForexExchange'
import { useTheme } from './ThemeContext'
import { useData } from './DataContext'

function App() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, api, logout } = useData();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Don't show the navbar on the dashboard routes
  const isDashboard = location.pathname.startsWith('/dashboard');

  return (
    <div className="web-app-container">
      {!isDashboard && (
        <nav className="sz-navbar">
          <div className="sz-navbar-header">
            <Link to="/" className="sz-brand" onClick={() => setIsMobileMenuOpen(false)}>
              <img src={logo} alt="Shanzzpay Logo" onError={(e) => { e.target.style.display = 'none' }} style={{ height: '45px', width: '45px', objectFit: 'cover', objectPosition: 'left center', margin: 0 }} />
            </Link>
            <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle menu">
              {isMobileMenuOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--sz-navy)" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--sz-navy)" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
              )}
            </button>
          </div>

          <div className={`sz-nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>
            <div className="sz-nav-links">
              <Link to="/" className={`sz-nav-item ${location.pathname === '/' ? 'active' : ''}`} onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <Link to="/features" className={`sz-nav-item ${location.pathname === '/features' ? 'active' : ''}`} onClick={() => setIsMobileMenuOpen(false)}>Features</Link>
              <Link to="/about" className={`sz-nav-item ${location.pathname === '/about' ? 'active' : ''}`} onClick={() => setIsMobileMenuOpen(false)}>About</Link>
              <Link to="/contact" className={`sz-nav-item ${location.pathname === '/contact' ? 'active' : ''}`} onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>
            </div>

            <div className="sz-nav-buttons" style={{ display: 'flex', alignItems: 'center' }}>
              <button onClick={toggleTheme} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '8px', color: 'var(--sz-navy)', display: 'flex', alignItems: 'center' }}>
                {theme === 'light' ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="4.22" x2="19.78" y2="5.64"></line></svg>
                )}
              </button>
              {user ? (
                <>
                  <Link to="/dashboard" className="sz-btn sz-btn-primary" style={{ marginRight: '10px' }} onClick={() => setIsMobileMenuOpen(false)}>Dashboard</Link>
                  <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="sz-btn sz-btn-outline">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="sz-btn sz-btn-outline" style={{ marginRight: '10px' }} onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
                  <Link to="/register" className="sz-btn sz-btn-primary" onClick={() => setIsMobileMenuOpen(false)}>Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="sz-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/features" element={<Features />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          
          {/* Nested Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="send" element={<SendMoney />} />

            <Route path="transactions" element={<Transactions />} />
            <Route path="profile" element={<Profile />} />
            <Route path="forex" element={<ForexExchange />} />
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
        </Routes>
      </main>

      {!isDashboard && (
        /* Footer */
        <footer className="sz-footer">
          <div className="sz-footer-content">
            <p>&copy; 2026 Shanzzpay. All rights reserved.</p>
            <div className="sz-footer-links">
              <Link to="/privacy-policy">Privacy Policy</Link>
              <Link to="/terms">Terms & Conditions</Link>
              <Link to="/contact">Support</Link>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

export default App
