import React from 'react';
import HeroSection from '../components/HeroSection';
import InternationalSection from '../components/InternationalSection';
import FeatureGrid from '../components/FeatureGrid';

export default function Home() {
  return (
    <>
      <HeroSection />

      <section className="sz-how-it-works">
        <div className="sz-section-heading">
          <span>How it works</span>
          <h2>Move money in three simple steps</h2>
        </div>

        <div className="sz-how-grid">
          <div className="sz-how-card">
            <div className="sz-step-badge">01</div>
            <h3>Create your account</h3>
            <p>Sign up in minutes and set up a secure profile with identity verification and 2FA protections.</p>
          </div>
          <div className="sz-how-card">
            <div className="sz-step-badge">02</div>
            <h3>Add funds</h3>
            <p>Load your wallet or connect your preferred transfer method in INR or global currencies.</p>
          </div>
          <div className="sz-how-card">
            <div className="sz-step-badge">03</div>
            <h3>Send with confidence</h3>
            <p>Track transfers in real time, receive receipts instantly, and move money globally with transparency.</p>
          </div>
        </div>
      </section>

      <InternationalSection />
      <FeatureGrid />
    </>
  );
}
