import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function InternationalSection() {
  return (
    <section className="sz-intl-section" id="international">
      <motion.div 
        className="sz-intl-content"
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <span className="sz-badge">Global Reach</span>
        <h2>Send money internationally with zero hidden fees.</h2>
        <p>
          Whether you are paying a supplier in Europe or sending money to family in Asia, Shanzzpay offers real-time exchange rates and lightning-fast settlements across 150+ currencies.
        </p>
        <ul className="sz-intl-features">
          <li>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Real-time mid-market exchange rates
          </li>
          <li>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Fast settlements, often within minutes
          </li>
          <li>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Zero markup on major currency pairs
          </li>
        </ul>
        <Link to="/contact" className="sz-btn sz-btn-outline" style={{ padding: '0.8rem 2rem' }}>Learn about Global Accounts</Link>
      </motion.div>

      {/* Currency Converter Mockup Widget */}
      <motion.div 
        className="sz-currency-widget"
        initial={{ opacity: 0, x: 50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
      >
        <div className="sz-widget-row">
          <div>
            <span className="sz-widget-label">You send</span>
            <span className="sz-widget-value">1,000.00</span>
          </div>
          <div className="sz-widget-currency">
            <span>US</span> USD
          </div>
        </div>
        
        <div className="sz-widget-exchange-rate">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>
          1 USD = 0.92 EUR
        </div>

        <div className="sz-widget-row" style={{ borderColor: 'var(--sz-orange)', backgroundColor: 'var(--white)' }}>
          <div>
            <span className="sz-widget-label">Recipient gets</span>
            <span className="sz-widget-value">920.00</span>
          </div>
          <div className="sz-widget-currency">
            <span>EU</span> EUR
          </div>
        </div>

        <Link to="/dashboard/send?mode=international" className="sz-btn sz-btn-primary" style={{ display: 'block', width: '100%', marginTop: '1.5rem', padding: '1rem', textAlign: 'center', textDecoration: 'none' }}>
          Send Money Now
        </Link>
      </motion.div>
    </section>
  );
}
