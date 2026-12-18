import React from 'react';
import { motion } from 'framer-motion';

export default function FeatureGrid() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <section className="sz-section">
      <motion.h2 
        className="sz-section-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5 }}
      >
        Built to move money with less friction
      </motion.h2>
      <motion.div 
        className="sz-features-grid"
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-50px" }}
      >
        
        <motion.div className="sz-feature-card" variants={itemVariants}>
          <div className="sz-feature-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
          </div>
          <h3>Instant Transfers</h3>
          <p>Send and receive money instantly from any bank account. Zero wait times, even on weekends and holidays.</p>
        </motion.div>

        <motion.div className="sz-feature-card" variants={itemVariants}>
          <div className="sz-feature-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          </div>
          <h3>Bank Grade Security</h3>
          <p>Your money is safe with us. We use advanced encryption, biometric locks, and multi-factor authentication.</p>
        </motion.div>

        <motion.div className="sz-feature-card" variants={itemVariants}>
          <div className="sz-feature-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
          </div>
          <h3>Multi-Currency Wallets</h3>
          <p>Hold, exchange, and send money in multiple currencies including USD, EUR, and GBP with ease.</p>
        </motion.div>

        <motion.div className="sz-feature-card" variants={itemVariants}>
          <div className="sz-feature-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
          </div>
          <h3>Detailed Analytics</h3>
          <p>Keep track of all your expenses and transactions with beautiful, detailed, and exportable analytics.</p>
        </motion.div>

      </motion.div>
    </section>
  );
}
