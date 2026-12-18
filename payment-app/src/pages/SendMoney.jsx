import { useState, useEffect } from 'react';
import { useData } from '../DataContext';
import { useNavigate, useLocation } from 'react-router-dom';
import PasswordPromptModal from '../components/PasswordPromptModal';
import OtpPromptModal from '../components/OtpPromptModal';

export default function SendMoney() {
  const { user, addTransaction, lookupUser } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Extract query params if navigating from international section
  const searchParams = new URLSearchParams(location.search);
  const defaultMode = searchParams.get('mode') === 'international' ? 'International' : 'National';

  const [transactionMode, setTransactionMode] = useState(defaultMode);
  const [transferType, setTransferType] = useState('wallet'); // 'wallet' or 'bank'
  const [recipient, setRecipient] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [note, setNote] = useState('');
  const [recipientName, setRecipientName] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [passwordPromptConfig, setPasswordPromptConfig] = useState({ isOpen: false });
  const [otpPromptConfig, setOtpPromptConfig] = useState({ isOpen: false });

  // Live Exchange Rates against INR
  const [exchangeRates, setExchangeRates] = useState({});
  const [ratesLoading, setRatesLoading] = useState(true);

  // Debounced lookup for recipient name
  useEffect(() => {
    if (transferType === 'wallet' && recipient) {
      const delayFn = setTimeout(async () => {
        const result = await lookupUser(recipient);
        if (result.found) {
          setRecipientName(result.name);
        } else {
          setRecipientName(null);
        }
      }, 500);
      return () => clearTimeout(delayFn);
    } else {
      setRecipientName(null);
    }
  }, [recipient, transferType, lookupUser]);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        // Fetch live rates against INR using free public API
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/INR');
        if (!response.ok) throw new Error('Failed to fetch rates');
        
        const data = await response.json();
        if (data && data.rates) {
          // Extract specific currencies we support
          setExchangeRates({
            'USD': data.rates.USD || 0.012,
            'EUR': data.rates.EUR || 0.011,
            'GBP': data.rates.GBP || 0.009,
            'AUD': data.rates.AUD || 0.018,
            'CAD': data.rates.CAD || 0.016
          });
        }
      } catch (err) {
        console.error("Failed to fetch live rates, using fallback:", err);
      }
    };
    if (transactionMode === 'International') {
      fetchRates();
    }
  }, [transactionMode]);

  const feePercentage = transactionMode === 'International' ? 0.01 : 0; // 1% fee for international
  const numAmount = Number(amount) || 0;
  const exchangeRate = 1; // 1:1 wallet transfer
  const fee = numAmount * feePercentage;
  const totalDeduction = numAmount + fee;
  const quickAmounts = [500, 1000, 2500, 5000];

  const activeCurrency = transactionMode === 'International' ? currency : 'INR';
  const sourceBalance = activeCurrency === 'INR' ? (user?.balance || 0) : (user?.wallets?.[activeCurrency] || 0);

  const formatMoney = (value, currencyCode = 'INR') => {
    const symbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'د.إ', SGD: 'S$' };
    const symbol = symbols[currencyCode] || '₹';
    return `${symbol}${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (transferType === 'wallet') {
      if (!recipient || numAmount <= 0) {
        setError('Please enter a valid recipient and positive amount.');
        return;
      }
    } else {
      if (!bankAccount || !ifsc || numAmount <= 0) {
        setError('Please enter valid bank details and positive amount.');
        return;
      }
    }

    if (totalDeduction > sourceBalance) {
      setError(`Insufficient funds. You need ${activeCurrency === 'INR' ? '₹' : activeCurrency + ' '}${totalDeduction.toLocaleString('en-IN', { minimumFractionDigits: 2 })}.`);
      return;
    }

    const executeTransaction = async (password) => {
      setLoading(true);
      try {
        const resTx = await addTransaction({
          name: transferType === 'bank' ? `Bank Transfer (*${bankAccount.slice(-4)})` : recipient,
          type: transferType === 'bank' ? 'Bank Transfer' : 'Money Sent',
          transactionMode,
          currency: transactionMode === 'International' ? currency : 'INR',
          exchangeRate: exchangeRate,
          fee: fee,
          amount: -numAmount,
          status: 'Success',
          recipientIdentifier: transferType === 'wallet' ? recipient : undefined,
          isBankTransfer: transferType === 'bank',
          password: user?.isTwoFactorEnabled ? undefined : password,
          twoFactorCode: user?.isTwoFactorEnabled ? password : undefined
        });
        
        const reference = resTx?.reference || `SZ-${Date.now().toString().slice(-6)}`;
        const receiptData = {
          reference,
          recipient: transferType === 'bank' ? `Bank transfer ••••${bankAccount.slice(-4)}` : (recipientName || recipient),
          amount: numAmount,
          fee,
          total: totalDeduction,
          mode: transactionMode,
          currency: activeCurrency,
          status: resTx.status === 'Pending Claim' ? 'Escrow pending' : 'Completed'
        };

        if (resTx.status === 'Pending Claim') {
          setSuccess(`Recipient not found. Funds placed in Escrow! They will receive it upon registration.`);
        } else {
          setSuccess(`Transfer completed successfully.`);
        }

        setReceipt(receiptData);
        setPasswordPromptConfig({ isOpen: false });
        setOtpPromptConfig({ isOpen: false });
      } catch (err) {
        throw err;
      } finally {
        setLoading(false);
      }
    };

    if (transactionMode === 'International') {
      setOtpPromptConfig({
        isOpen: true,
        action: async () => {
          setOtpPromptConfig({ isOpen: false });
          setTimeout(() => {
            setPasswordPromptConfig({
              isOpen: true,
              action: async (password) => {
                await executeTransaction(password);
              }
            });
          }, 300);
        }
      });
    } else {
      setPasswordPromptConfig({
        isOpen: true,
        action: async (password) => {
          await executeTransaction(password);
        }
      });
    }
  };

  return (
    <div className="send-money-wrap">
      <OtpPromptModal 
        isOpen={otpPromptConfig.isOpen}
        onClose={() => setOtpPromptConfig({ isOpen: false })}
        onSubmit={otpPromptConfig.action}
      />
      <PasswordPromptModal 
        isOpen={passwordPromptConfig.isOpen}
        amount={totalDeduction.toFixed(2)}
        onClose={() => setPasswordPromptConfig({ isOpen: false })}
        onSubmit={passwordPromptConfig.action}
      />
      <header className="dashboard-header" style={{ justifyContent: 'center', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--sz-navy)', margin: '0 0 0.5rem 0' }}>Send Money</h1>
        <p style={{ color: 'var(--sz-text-light)', margin: 0 }}>Transfer money quickly and securely worldwide.</p>
      </header>

      <div className="send-money-banner">
        <div>
          <span className="mode-badge">{transactionMode} transfer</span>
          <strong>Protected by secure verification</strong>
        </div>
        <span>{transactionMode === 'International' ? 'Fast FX settlement' : 'Instant transfer'}</span>
      </div>

      <div className="send-money-summary">
        <div>
          <span>You send</span>
          <strong>{amount ? formatMoney(amount, activeCurrency) : formatMoney(0, activeCurrency)}</strong>
        </div>
        <div>
          <span>Fee</span>
          <strong>{amount ? formatMoney(fee, activeCurrency) : formatMoney(0, activeCurrency)}</strong>
        </div>
        <div>
          <span>Total</span>
          <strong>{amount ? formatMoney(totalDeduction, activeCurrency) : formatMoney(0, activeCurrency)}</strong>
        </div>
      </div>

      <div style={{ background: 'var(--white)', padding: '2.5rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', border: '1px solid var(--sz-border)' }}>
        
        {/* Toggle Transfer Type */}
        <div style={{ display: 'flex', backgroundColor: 'var(--sz-gray-bg)', padding: '0.5rem', borderRadius: '12px', marginBottom: '1rem' }}>
          <button 
            type="button"
            onClick={() => setTransferType('wallet')}
            style={{ 
              flex: 1, 
              padding: '0.8rem', 
              borderRadius: '8px', 
              border: 'none', 
              fontWeight: 600,
              backgroundColor: transferType === 'wallet' ? 'var(--white)' : 'transparent',
              color: transferType === 'wallet' ? 'var(--sz-orange)' : 'var(--sz-text-light)',
              boxShadow: transferType === 'wallet' ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            Wallet Transfer
          </button>
          <button 
            type="button"
            onClick={() => setTransferType('bank')}
            style={{ 
              flex: 1, 
              padding: '0.8rem', 
              borderRadius: '8px', 
              border: 'none', 
              fontWeight: 600,
              backgroundColor: transferType === 'bank' ? 'var(--white)' : 'transparent',
              color: transferType === 'bank' ? 'var(--sz-orange)' : 'var(--sz-text-light)',
              boxShadow: transferType === 'bank' ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            Direct to Bank
          </button>
        </div>

        {/* Toggle Mode */}
        <div style={{ display: 'flex', backgroundColor: 'var(--sz-gray-bg)', padding: '0.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
          <button 
            type="button"
            onClick={() => setTransactionMode('National')}
            style={{ 
              flex: 1, 
              padding: '0.8rem', 
              borderRadius: '8px', 
              border: 'none', 
              fontWeight: 600,
              backgroundColor: transactionMode === 'National' ? 'var(--white)' : 'transparent',
              color: transactionMode === 'National' ? 'var(--sz-orange)' : 'var(--sz-text-light)',
              boxShadow: transactionMode === 'National' ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            National (INR)
          </button>
          <button 
            type="button"
            onClick={() => setTransactionMode('International')}
            style={{ 
              flex: 1, 
              padding: '0.8rem', 
              borderRadius: '8px', 
              border: 'none', 
              fontWeight: 600,
              backgroundColor: transactionMode === 'International' ? 'var(--white)' : 'transparent',
              color: transactionMode === 'International' ? 'var(--sz-orange)' : 'var(--sz-text-light)',
              boxShadow: transactionMode === 'International' ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            International
          </button>
        </div>

        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ backgroundColor: '#d1fae5', color: '#059669', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center' }}>
             <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px' }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            {success}
          </div>
        )}

        {receipt && (
          <div className="transfer-receipt-card">
            <div className="receipt-header">
              <div>
                <span className="receipt-status">{receipt.status}</span>
                <h3>Transfer receipt</h3>
              </div>
              <div className="receipt-checkmark">✓</div>
            </div>

            <div className="receipt-grid">
              <div>
                <span>Recipient</span>
                <strong>{receipt.recipient}</strong>
              </div>
              <div>
                <span>Reference</span>
                <strong>{receipt.reference}</strong>
              </div>
              <div>
                <span>Amount sent</span>
                <strong>{formatMoney(receipt.amount, receipt.currency)}</strong>
              </div>
              <div>
                <span>Fee</span>
                <strong>{formatMoney(receipt.fee, receipt.currency)}</strong>
              </div>
              <div>
                <span>Transfer mode</span>
                <strong>{receipt.mode}</strong>
              </div>
              <div>
                <span>Total deducted</span>
                <strong>{formatMoney(receipt.total, receipt.currency)}</strong>
              </div>
            </div>

            <div className="receipt-actions">
              <button type="button" className="sz-btn sz-btn-outline" onClick={() => navigate('/dashboard')}>
                Back to dashboard
              </button>
              <button type="button" className="sz-btn sz-btn-primary" onClick={() => {
                setReceipt(null);
                setSuccess('');
                setAmount('');
                setRecipient('');
                setNote('');
                setBankAccount('');
                setIfsc('');
              }}>
                Send another
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {transferType === 'wallet' ? (
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label style={{ color: 'var(--sz-navy)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Recipient Email or Phone</label>
              <input 
                type="text" 
                placeholder="e.g. rahul@example.com or 9876543210" 
                required 
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                style={{ width: '100%', padding: '1rem', fontSize: '1rem', border: '1px solid var(--sz-border)', borderRadius: '8px', backgroundColor: 'var(--sz-gray-bg)' }} 
              />
              {recipient && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', color: recipientName ? '#059669' : 'var(--sz-orange)' }}>
                  {recipientName ? (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                      Verified: {recipientName}
                    </>
                  ) : (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                      Unregistered User (Money will be sent to Escrow)
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ color: 'var(--sz-navy)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                  {transactionMode === 'International' ? 'IBAN (International Bank Account Number)' : 'Bank Account Number'}
                </label>
                <input 
                  type="text" 
                  placeholder={transactionMode === 'International' ? 'e.g. GB82WEST12345698765432' : 'e.g. 123456789012'} 
                  required 
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  style={{ width: '100%', padding: '1rem', fontSize: '1rem', border: '1px solid var(--sz-border)', borderRadius: '8px', backgroundColor: 'var(--sz-gray-bg)' }} 
                />
              </div>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ color: 'var(--sz-navy)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                  {transactionMode === 'International' ? 'SWIFT / BIC Code' : 'Routing / IFSC Code'}
                </label>
                <input 
                  type="text" 
                  placeholder={transactionMode === 'International' ? 'e.g. CHASUS33' : 'e.g. HDFC0001234'} 
                  required 
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value)}
                  style={{ width: '100%', padding: '1rem', fontSize: '1rem', border: '1px solid var(--sz-border)', borderRadius: '8px', backgroundColor: 'var(--sz-gray-bg)' }} 
                />
              </div>
            </>
          )}
          
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ color: 'var(--sz-navy)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Amount You Send ({activeCurrency})</label>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--sz-border)', borderRadius: '8px', backgroundColor: 'var(--sz-gray-bg)', padding: '0 1rem' }}>
              <span style={{ fontSize: '1.2rem', color: 'var(--sz-navy)', fontWeight: 'bold' }}>
                {activeCurrency === 'INR' ? '₹' : activeCurrency === 'USD' ? '$' : activeCurrency === 'EUR' ? '€' : activeCurrency === 'GBP' ? '£' : activeCurrency === 'SGD' ? 'S$' : 'د.إ'}
              </span>
              <input 
                type="number" 
                placeholder="1000" 
                required 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ width: '100%', padding: '1rem', fontSize: '1.2rem', border: 'none', backgroundColor: 'transparent', outline: 'none' }} 
              />
            </div>
            <div className="preset-amount-grid">
              {quickAmounts.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="send-amount-pill"
                  onClick={() => setAmount(String(preset))}
                >
                  {formatMoney(preset, activeCurrency)}
                </button>
              ))}
            </div>
          </div>

          {transactionMode === 'International' && (
            <>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label style={{ color: 'var(--sz-navy)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Send From Wallet</label>
                <select 
                  value={currency} 
                  onChange={(e) => setCurrency(e.target.value)}
                  style={{ width: '100%', padding: '1rem', fontSize: '1rem', border: '1px solid var(--sz-border)', borderRadius: '8px', backgroundColor: 'var(--sz-gray-bg)', color: 'var(--sz-navy)' }}
                >
                  {['USD', 'EUR', 'GBP', 'AED', 'SGD'].map(cur => (
                    <option key={cur} value={cur}>{cur} Wallet (Bal: {user?.wallets?.[cur]?.toFixed(2) || '0.00'})</option>
                  ))}
                </select>
              </div>

              {numAmount > 0 && (
                <div style={{ backgroundColor: 'var(--sz-navy)', color: 'var(--white)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.9rem' }}>
                    <span>Shanzzpay Fee (1%)</span>
                    <span>{fee.toFixed(2)} {currency}</span>
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.2)', margin: '1rem 0' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600 }}>Recipient gets exactly</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--sz-orange)' }}>
                      {numAmount.toFixed(2)} <span style={{ fontSize: '1rem' }}>{currency}</span>
                    </span>
                  </div>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', textAlign: 'right' }}>
                    Total deducted: {totalDeduction.toFixed(2)} {currency}
                  </div>
                </div>
              )}
            </>
          )}
          
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ color: 'var(--sz-navy)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Note (Optional)</label>
            <input 
              type="text" 
              placeholder="What is this for?" 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ width: '100%', padding: '1rem', fontSize: '1rem', border: '1px solid var(--sz-border)', borderRadius: '8px', backgroundColor: 'var(--sz-gray-bg)' }} 
            />
          </div>

          <button disabled={loading} type="submit" className="sz-btn sz-btn-primary" style={{ width: '100%', padding: '1.2rem', fontSize: '1.1rem', marginTop: '1rem', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Processing...' : `Send ${amount ? `${activeCurrency === 'INR' ? '₹' : activeCurrency + ' '}${numAmount}` : 'Money'}`}
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--sz-text-light)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          Your transaction is protected with military-grade encryption.
        </div>
      </div>
    </div>
  );
}
