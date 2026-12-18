import React, { useState } from 'react';
import CheckoutForm from './CheckoutForm';

export default function AddMoneyModal({ isOpen, onClose, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState('amount'); // 'amount' or 'checkout'

  if (!isOpen) return null;

  const handleNext = () => {
    const num = Number(amount);
    if (isNaN(num) || num <= 0) {
      alert("Please enter a valid positive number.");
      return;
    }
    setStep('checkout');
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '400px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--sz-navy)' }}>Add Money</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--sz-text-light)' }}>&times;</button>
        </div>

        {step === 'amount' && (
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--sz-navy)' }}>Amount (INR)</label>
            <input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              placeholder="e.g. 1000"
              style={{ width: '100%', padding: '1rem', border: '1px solid var(--sz-border)', borderRadius: '8px', fontSize: '1.2rem', marginBottom: '1.5rem' }}
            />
            <button onClick={handleNext} className="sz-btn sz-btn-primary" style={{ width: '100%', padding: '1rem' }}>Next</button>
          </div>
        )}

        {step === 'checkout' && (
          <div>
            <div style={{ marginBottom: '1rem', color: 'var(--sz-text-light)' }}>
              You are adding <strong style={{ color: 'var(--sz-navy)' }}>₹{amount}</strong> to your wallet.
            </div>
            
            <CheckoutForm 
              amount={amount} 
              onSuccess={(amountAdded) => {
                setStep('amount');
                setAmount('');
                onSuccess(amountAdded);
              }} 
              onClose={onClose} 
            />
          </div>
        )}

      </div>
    </div>
  );
}
