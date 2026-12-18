import React, { useState } from 'react';

export default function WithdrawModal({ isOpen, onClose, onNext }) {
  const [amount, setAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('bank');

  // Bank fields
  const [bankAccount, setBankAccount] = useState('');
  const [ifscCode, setIfscCode] = useState('');

  // UPI fields
  const [upiId, setUpiId] = useState('');

  // Wallet fields
  const [walletProvider, setWalletProvider] = useState('Paytm');
  const [walletPhone, setWalletPhone] = useState('');

  if (!isOpen) return null;

  const handleNext = () => {
    const num = Number(amount);
    if (isNaN(num) || num <= 0) {
      alert("Please enter a valid positive number.");
      return;
    }

    // Validation Regexes
    const upiRegex = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
    const phoneRegex = /^[6-9]\d{9}$/;
    const bankRegex = /^\d{9,18}$/;
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

    let details = '';

    if (withdrawMethod === 'bank') {
      if (!bankRegex.test(bankAccount)) {
        alert("Please enter a valid bank account number (9 to 18 digits).");
        return;
      }
      if (!ifscRegex.test(ifscCode)) {
        alert("Please enter a valid 11-character IFSC Code.");
        return;
      }
      details = `${bankAccount} (${ifscCode})`;
    } else if (withdrawMethod === 'upi') {
      if (!upiRegex.test(upiId)) {
        alert("Please enter a valid UPI ID (e.g. name@bank).");
        return;
      }
      details = upiId;
    } else if (withdrawMethod === 'wallet') {
      if (!phoneRegex.test(walletPhone)) {
        alert("Please enter a valid 10-digit Indian mobile number.");
        return;
      }
      details = `${walletProvider} (${walletPhone})`;
    }

    onNext(num, withdrawMethod, details);
    setAmount('');
    setBankAccount('');
    setUpiId('');
    setWalletPhone('');
  };

  const getTabStyle = (method) => ({
    padding: '0.6rem 0.8rem',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    borderRadius: '8px',
    border: '1px solid',
    borderColor: withdrawMethod === method ? 'var(--sz-navy)' : 'var(--sz-border)',
    backgroundColor: withdrawMethod === method ? 'var(--sz-navy)' : 'transparent',
    color: withdrawMethod === method ? 'var(--white)' : 'var(--sz-text-light)',
    flex: 1,
    textAlign: 'center',
    transition: 'all 0.2s'
  });

  const inputStyle = { width: '100%', padding: '1rem', border: '1px solid var(--sz-border)', borderRadius: '8px', fontSize: '1.1rem', marginBottom: '1.5rem', boxSizing: 'border-box', backgroundColor: 'var(--white)', color: 'var(--sz-text-dark)' };
  const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--sz-navy)' };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '400px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--sz-navy)' }}>Withdraw Money</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--sz-text-light)' }}>&times;</button>
        </div>

        <div>
          <label style={labelStyle}>Amount (INR)</label>
          <input 
            type="number" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)} 
            placeholder="e.g. 500"
            style={inputStyle}
          />

          {/* Withdraw Method Selector */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div style={getTabStyle('bank')} onClick={() => setWithdrawMethod('bank')}>Bank</div>
            <div style={getTabStyle('upi')} onClick={() => setWithdrawMethod('upi')}>UPI</div>
            <div style={getTabStyle('wallet')} onClick={() => setWithdrawMethod('wallet')}>Wallet</div>
          </div>

          <div style={{ padding: '1.5rem', border: '1px solid var(--sz-border)', borderRadius: '8px', marginBottom: '1.5rem', backgroundColor: 'var(--sz-gray-bg)' }}>
            {withdrawMethod === 'bank' && (
              <>
                <label style={labelStyle}>Bank Account Number</label>
                <input 
                  type="text" 
                  value={bankAccount} 
                  onChange={(e) => setBankAccount(e.target.value)} 
                  placeholder="e.g. 1234567890"
                  style={{ ...inputStyle, marginBottom: '1rem' }}
                />

                <label style={labelStyle}>IFSC Code</label>
                <input 
                  type="text" 
                  value={ifscCode} 
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())} 
                  placeholder="e.g. HDFC0001234"
                  style={{ ...inputStyle, marginBottom: 0 }}
                />
              </>
            )}

            {withdrawMethod === 'upi' && (
              <>
                <label style={labelStyle}>Virtual Payment Address (UPI ID)</label>
                <input 
                  type="text" 
                  value={upiId} 
                  onChange={(e) => setUpiId(e.target.value)} 
                  placeholder="name@bank"
                  style={{ ...inputStyle, marginBottom: 0 }}
                />
              </>
            )}

            {withdrawMethod === 'wallet' && (
              <>
                <label style={labelStyle}>Select Wallet Provider</label>
                <select value={walletProvider} onChange={(e) => setWalletProvider(e.target.value)} style={inputStyle}>
                  <option value="Paytm">Paytm</option>
                  <option value="PhonePe">PhonePe</option>
                  <option value="Amazon Pay">Amazon Pay</option>
                  <option value="Freecharge">Freecharge</option>
                </select>

                <label style={labelStyle}>Registered Mobile Number</label>
                <input 
                  type="text" 
                  value={walletPhone} 
                  onChange={(e) => setWalletPhone(e.target.value.replace(/\D/g, ''))} 
                  placeholder="9876543210"
                  maxLength="10"
                  style={{ ...inputStyle, marginBottom: 0 }}
                />
              </>
            )}
          </div>
          
          <button onClick={handleNext} className="sz-btn sz-btn-primary" style={{ width: '100%', padding: '1rem' }}>Next</button>
        </div>

      </div>
    </div>
  );
}
