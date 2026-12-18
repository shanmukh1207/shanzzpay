import React from 'react';
import FeatureGrid from '../components/FeatureGrid';


export default function Features() {
  return (
    <>
      <div className="sz-hero" style={{ padding: '6rem 5% 4rem 5%', minHeight: 'auto', display: 'flex', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', width: '100%', zIndex: 2 }}>
          <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', color: 'var(--sz-navy)' }}>Everything you need to <span style={{ color: 'var(--sz-orange)' }}>scale</span></h1>
          <p style={{ maxWidth: '600px', margin: '0 auto', fontSize: '1.2rem', color: 'var(--sz-text-light)' }}>
            From instant global transfers to multi-currency wallets, Shanzzpay is the ultimate financial operating system.
          </p>
        </div>
      </div>
      
      <FeatureGrid />

    </>
  );
}
