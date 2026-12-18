import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useData } from '../DataContext';

export default function ForexExchange() {
  const {user, api } = useData();
  const [rates, setRates] = useState({});
  const [fromCurrency, setFromCurrency] = useState('INR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await api.get(`/forex/rates`);
        setRates(res.data);
      } catch (err) {
        console.error('Failed to fetch rates', err);
      }
    };
    if (user) fetchRates();
  }, [user, API_URL]);

  if (!user) return <div style={{ padding: '2rem' }}>Loading...</div>;

  const handleExchange = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await api.post(`/forex/exchange`, {
        fromCurrency,
        toCurrency,
        amount: Number(amount)
      });
      
      setSuccess(`Successfully exchanged ${amount} ${fromCurrency} to ${res.data.exchangeDetails.amountReceived.toFixed(2)} ${toCurrency}!`);
      setAmount('');
      // Reload to ensure balances update locally
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Exchange failed');
    } finally {
      setLoading(false);
    }
  };

  // Calculations for preview
  const numAmount = Number(amount) || 0;
  let previewTargetAmount = 0;
  let previewFee = 0;
  let exchangeRateStr = '';

  if (rates[fromCurrency] && rates[toCurrency]) {
    const valueInINR = numAmount * rates[fromCurrency];
    const feeINR = valueInINR * 0.015;
    previewFee = feeINR / rates[fromCurrency]; // Fee shown in source currency
    
    const valueAfterFeeINR = valueInINR - feeINR;
    previewTargetAmount = valueAfterFeeINR / rates[toCurrency];
    
    // 1 unit of fromCurrency = X units of toCurrency
    const directRate = rates[fromCurrency] / rates[toCurrency];
    exchangeRateStr = `1 ${fromCurrency} = ${directRate.toFixed(4)} ${toCurrency}`;
  }

  const currencies = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD'];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', paddingTop: '2rem' }}>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--sz-navy)', margin: '0 0 0.5rem 0' }}>Currency Exchange</h1>
        <p style={{ color: 'var(--sz-text-light)', margin: 0 }}>Convert and hold multiple international currencies in your wallet.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        {/* Exchange Form */}
        <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--sz-border)', boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
          {error && <div style={{ color: '#ef4444', backgroundColor: '#fee2e2', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{error}</div>}
          {success && <div style={{ color: '#059669', backgroundColor: '#d1fae5', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>{success}</div>}
          
          <form onSubmit={handleExchange}>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--sz-navy)' }}>From Currency</label>
                <select 
                  value={fromCurrency} 
                  onChange={(e) => setFromCurrency(e.target.value)}
                  style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid var(--sz-border)', fontSize: '1rem', backgroundColor: 'var(--sz-gray-bg)', color: 'var(--sz-navy)' }}
                >
                  {currencies.map(c => (
                    <option key={c} value={c}>{c} Wallet (Bal: {c === 'INR' ? `₹${user.balance.toFixed(2)}` : `${user.wallets?.[c]?.toFixed(2) || '0.00'}`})</option>
                  ))}
                </select>
              </div>

              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--sz-navy)' }}>To Currency</label>
                <select 
                  value={toCurrency} 
                  onChange={(e) => setToCurrency(e.target.value)}
                  style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid var(--sz-border)', fontSize: '1rem', backgroundColor: 'var(--sz-gray-bg)', color: 'var(--sz-navy)' }}
                >
                  {currencies.map(c => (
                    <option key={c} value={c}>{c} Wallet</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--sz-navy)' }}>Amount to Convert ({fromCurrency})</label>
              <input 
                type="number" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                placeholder="0.00"
                min="1"
                step="0.01"
                required
                style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid var(--sz-border)', fontSize: '1.2rem', boxSizing: 'border-box', backgroundColor: 'var(--sz-gray-bg)', color: 'var(--sz-navy)' }}
              />
            </div>

            {numAmount > 0 && fromCurrency !== toCurrency && (
              <div style={{ padding: '1.5rem', backgroundColor: 'var(--sz-gray-bg)', borderRadius: '8px', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--sz-text-light)' }}>Exchange Rate</span>
                  <span style={{ fontWeight: 500, color: 'var(--sz-navy)' }}>{exchangeRateStr}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--sz-text-light)' }}>Platform Fee (1.5%)</span>
                  <span style={{ fontWeight: 500, color: '#ef4444' }}>- {previewFee.toFixed(2)} {fromCurrency}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--sz-border)' }}>
                  <span style={{ color: 'var(--sz-navy)', fontWeight: 'bold' }}>You Will Receive</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--sz-orange)' }}>{previewTargetAmount.toFixed(2)} {toCurrency}</span>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading || numAmount <= 0 || fromCurrency === toCurrency}
              className="sz-btn sz-btn-primary" 
              style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}
            >
              {loading ? 'Processing...' : 'Confirm Exchange'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
