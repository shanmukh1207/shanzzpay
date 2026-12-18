import React from 'react';

export default function About() {
  return (
    <div className="generic-page" style={{ maxWidth: '1000px', padding: '0', overflow: 'hidden' }}>
      <div style={{ padding: '4rem', background: 'var(--sz-navy)', color: 'var(--white)', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>About Shanzzpay</h1>
        <p style={{ fontSize: '1.2rem', opacity: 0.8, maxWidth: '700px', margin: '0 auto' }}>
          Building the next generation of financial infrastructure for seamless global payments.
        </p>
      </div>

      <div style={{ padding: '4rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--sz-navy)', marginBottom: '2rem' }}>Our Vision</h2>
        <p style={{ fontSize: '1.1rem', color: 'var(--sz-text-light)', lineHeight: '1.8', maxWidth: '800px', margin: '0 auto' }}>
          Shanzzpay is designed to provide secure, fast, and reliable payment solutions. 
          We are committed to delivering the best user experience for managing finances, transferring funds, 
          and handling international payments without the complexity of traditional banking systems.
        </p>
      </div>

      <div style={{ padding: '4rem 2rem', background: 'var(--sz-gray-bg)', textAlign: 'center', borderTop: '1px solid var(--sz-border)' }}>
        <h2 style={{ fontSize: '2rem', color: 'var(--sz-navy)', marginBottom: '3rem' }}>Meet the Founder</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
          
          <div style={{ width: '150px', height: '150px', borderRadius: '50%', backgroundColor: '#ffc107', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid white', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
            <img src="/founder.jpg" alt="Shanmukh" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          
          <div>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--sz-navy)', margin: '0.5rem 0' }}>Shanmukh</h3>
            <p style={{ color: 'var(--sz-orange)', fontWeight: 600, margin: '0 0 1.5rem 0', fontSize: '1.1rem' }}>Founder & CEO</p>
            <p style={{ color: 'var(--sz-text-light)', maxWidth: '600px', margin: '0 auto 2rem auto', fontSize: '1.1rem', fontStyle: 'italic' }}>
              "My mission is to break down the barriers of global finance and make cross-border payments as easy as sending a text message."
            </p>
            
            <a href="tel:8247475625" className="sz-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '0.8rem 2rem', backgroundColor: 'var(--white)', border: '1px solid var(--sz-border)', borderRadius: '30px', color: 'var(--sz-navy)', textDecoration: 'none', fontWeight: 600, boxShadow: '0 5px 15px rgba(0,0,0,0.05)', fontSize: '1.1rem' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              +91 8247475625
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
