import React, { useState } from 'react';
import axios from 'axios';
import { useData } from '../DataContext';

export default function CheckoutForm({ amount, onSuccess, onClose }) {
  const { user, api, addTransaction } = useData();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  
  const [paymentMethod, setPaymentMethod] = useState('card'); // card, upi, wallet, bank

  // Card fields
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // UPI fields
  const [upiId, setUpiId] = useState('');

  // Wallet fields
  const [walletProvider, setWalletProvider] = useState('Paytm');
  const [walletPhone, setWalletPhone] = useState('');

  // Bank fields
  const [bankName, setBankName] = useState('HDFC Bank');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    // Validation Regexes
    const upiRegex = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
    const phoneRegex = /^[6-9]\d{9}$/;
    const bankRegex = /^\d{9,18}$/;
    const cardRegex = /^(\d{15}|\d{16}|\d{19})$/;
    const expiryRegex = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
    const cvvRegex = /^\d{3,4}$/;

    // Validation
    if (paymentMethod === 'card') {
      const sanitizedCard = cardNumber.replace(/\s/g, '');
      if (!cardRegex.test(sanitizedCard)) {
        setError("Please enter a valid 15, 16, or 19 digit card number.");
        return;
      }
      if (!expiryRegex.test(expiry)) {
        setError("Please enter a valid expiry date (MM/YY).");
        return;
      }
      if (!cvvRegex.test(cvv)) {
        setError("Please enter a valid 3 or 4 digit CVV.");
        return;
      }
    }
    
    if (paymentMethod === 'upi' && !upiRegex.test(upiId)) {
      setError("Please enter a valid UPI ID (e.g. name@bank).");
      return;
    }

    if (paymentMethod === 'wallet' && !phoneRegex.test(walletPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (paymentMethod === 'bank') {
      if (!bankRegex.test(accountNumber)) {
        setError("Please enter a valid bank account number (9 to 18 digits).");
        return;
      }
      if (!ifscCode || ifscCode.length < 11) {
        setError("Please enter a valid 11-character IFSC code.");
        return;
      }
    }

    setProcessing(true);

    try {
      // Simulate network delay for realism
      await new Promise(r => setTimeout(r, 1200));

      const response = await api.post(`/transactions/deposit`, {
        amount
      });

      let txName = 'Wallet Deposit via Mock Card';
      if (paymentMethod === 'upi') txName = 'Wallet Deposit via UPI';
      if (paymentMethod === 'wallet') txName = `Wallet Deposit via ${walletProvider}`;
      if (paymentMethod === 'bank') txName = `Wallet Deposit via ${bankName}`;

      // Add dummy transaction locally so it shows up in history immediately
      await addTransaction({
          name: txName,
          type: 'Money Received',
          amount: Number(amount),
          status: 'Success',
          date: new Date().toISOString(),
          _skipBackend: true // Flag so DataContext doesn't POST to /transactions again
      });

      setProcessing(false);
      onSuccess(amount);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
      setProcessing(false);
    }
  };

  const getTabStyle = (method) => ({
    padding: '0.6rem 0.8rem',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    borderRadius: '8px',
    border: '1px solid',
    borderColor: paymentMethod === method ? 'var(--sz-navy)' : 'var(--sz-border)',
    backgroundColor: paymentMethod === method ? 'var(--sz-navy)' : 'transparent',
    color: paymentMethod === method ? 'var(--white)' : 'var(--sz-text-light)',
    flex: 1,
    textAlign: 'center',
    transition: 'all 0.2s'
  });

  const inputStyle = { width: '100%', padding: '0.8rem', border: '1px solid var(--sz-border)', borderRadius: '4px', backgroundColor: 'var(--white)', color: 'var(--sz-text-dark)', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: '0.9rem', color: 'var(--sz-text-light)', marginBottom: '0.3rem' };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
      
      {/* Payment Method Selector */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={getTabStyle('card')} onClick={() => setPaymentMethod('card')}>Card</div>
        <div style={getTabStyle('upi')} onClick={() => setPaymentMethod('upi')}>UPI</div>
        <div style={getTabStyle('wallet')} onClick={() => setPaymentMethod('wallet')}>Wallet</div>
        <div style={getTabStyle('bank')} onClick={() => setPaymentMethod('bank')}>Bank</div>
      </div>

      <div style={{ padding: '1.5rem', border: '1px solid var(--sz-border)', borderRadius: '8px', marginBottom: '1.5rem', backgroundColor: 'var(--sz-gray-bg)' }}>
        
        {paymentMethod === 'card' && (
          <>
            <div style={{ padding: '0.8rem', backgroundColor: '#fffbeb', color: '#b45309', borderRadius: '4px', border: '1px solid #fde68a', fontSize: '0.85rem', marginBottom: '1.2rem', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span style={{ fontSize: '1.2rem' }}>⚠️</span>
              <div>
                <strong>Security Notice:</strong> Don't share your full real card number, CVV, PIN, or OTP with anyone. Since this is a simulated environment, please use mock/dummy details for testing.
              </div>
            </div>
            <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}>Card Number (Simulated)</label>
                <input type="text" placeholder="XXXX XXXX XXXX XXXX" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Expiry (MM/YY)</label>
                    <input type="text" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>CVV (3-4 digits)</label>
                    <input type="password" placeholder="123" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))} maxLength="4" style={inputStyle} />
                </div>
            </div>
          </>
        )}

        {paymentMethod === 'upi' && (
          <div>
              <label style={labelStyle}>Virtual Payment Address (UPI ID)</label>
              <input type="text" placeholder="name@bank" value={upiId} onChange={(e) => setUpiId(e.target.value)} style={inputStyle} />
              <div style={{ marginTop: '0.8rem', fontSize: '0.8rem', color: 'var(--sz-text-light)' }}>
                You will receive a payment request on your UPI app. Please approve it to proceed. (Simulated)
              </div>
          </div>
        )}

        {paymentMethod === 'wallet' && (
          <>
            <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}>Select Wallet Provider</label>
                <select value={walletProvider} onChange={(e) => setWalletProvider(e.target.value)} style={inputStyle}>
                  <option value="Paytm">Paytm</option>
                  <option value="PhonePe">PhonePe</option>
                  <option value="Amazon Pay">Amazon Pay</option>
                  <option value="Freecharge">Freecharge</option>
                </select>
            </div>
            <div>
                <label style={labelStyle}>Registered Mobile Number</label>
                <input type="text" placeholder="9876543210" value={walletPhone} onChange={(e) => setWalletPhone(e.target.value.replace(/\D/g, ''))} maxLength="10" style={inputStyle} />
            </div>
          </>
        )}

        {paymentMethod === 'bank' && (
          <>
            <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}>Select Bank</label>
                <select value={bankName} onChange={(e) => setBankName(e.target.value)} style={inputStyle}>
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}>Account Number</label>
                <input type="password" placeholder="Enter your Account Number" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))} style={inputStyle} />
            </div>
            <div>
                <label style={labelStyle}>IFSC Code</label>
                <input type="text" placeholder="e.g. SBIN0001234" value={ifscCode} onChange={(e) => setIfscCode(e.target.value.toUpperCase())} maxLength="11" style={inputStyle} />
            </div>
            <div style={{ marginTop: '0.8rem', fontSize: '0.8rem', color: 'var(--sz-text-light)' }}>
              You will be redirected to the secure NetBanking portal of {bankName} to authorize the payment. (Simulated)
            </div>
          </>
        )}

      </div>
      
      {error && <div style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}
      
      <div style={{ display: 'flex', gap: '1rem' }}>
        <button 
          type="button" 
          onClick={onClose} 
          className="sz-btn sz-btn-outline" 
          style={{ flex: 1, padding: '0.8rem' }}
          disabled={processing}
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={processing} 
          className="sz-btn sz-btn-primary" 
          style={{ flex: 1, padding: '0.8rem' }}
        >
          {processing ? 'Processing...' : `Pay ₹${amount}`}
        </button>
      </div>
    </form>
  );
}
