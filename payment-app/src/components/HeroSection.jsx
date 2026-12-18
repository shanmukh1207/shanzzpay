import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import heroVideo from '../assets/this_is_the_logo_of_our_websit (1).mp4';

export default function HeroSection() {
  return (
    <section className="sz-hero">
      <motion.div 
        className="sz-hero-content"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <h1>Send money globally <br/><span>with confidence</span></h1>
        <p className="sz-hero-subtext">Secure, transparent transfers for people, freelancers, and growing businesses—built for speed, clarity, and trust.</p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/register" className="sz-btn sz-btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem' }}>
            Open Account
          </Link>
          <Link to="/features" className="sz-btn" style={{ fontSize: '1.1rem', padding: '1rem 2.5rem', color: 'var(--sz-navy)', fontWeight: 600 }}>
            See How It Works
          </Link>
        </div>

        <div className="sz-hero-trust-points" aria-label="Platform trust points">
          <span>Bank-grade security</span>
          <span>Transparent FX rates</span>
          <span>24/7 support</span>
        </div>
      </motion.div>

      <motion.div 
        className="sz-hero-image" 
        style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
      >
        <video 
          src={heroVideo} 
          autoPlay 
          loop 
          muted 
          playsInline
          style={{
            width: '100%',
            maxWidth: '500px',
            borderRadius: '24px',
            boxShadow: '0 30px 60px -12px rgba(16, 24, 43, 0.15)',
            border: '1px solid rgba(0, 0, 0, 0.05)',
            zIndex: 2,
            position: 'relative'
          }}
        />
      </motion.div>
    </section>
  );
}
