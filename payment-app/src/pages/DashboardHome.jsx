import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import BalanceChart from '../components/BalanceChart';
import AddMoneyModal from '../components/AddMoneyModal';
import WithdrawModal from '../components/WithdrawModal';
import PasswordPromptModal from '../components/PasswordPromptModal';
import NotificationBell from '../components/NotificationBell';
import { useData } from '../DataContext';

export default function DashboardHome() {
  const { user, transactions, loading, addTransaction } = useData();
  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [passwordPromptConfig, setPasswordPromptConfig] = useState({ isOpen: false, amount: 0, action: null });

  // Get only the 4 most recent transactions (excluding pending claims for this view)
  const recentTransactions = transactions.filter(t => t.status !== 'Pending Claim').slice(0, 4);
  const pendingClaims = transactions.filter(t => t.status === 'Pending Claim');

  const dashboardStats = useMemo(() => {
    const income = transactions
      .filter(tx => tx.amount > 0 && tx.status === 'Success')
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    const outgoing = transactions
      .filter(tx => tx.amount < 0 && tx.status === 'Success')
      .reduce((sum, tx) => sum + Math.abs(Number(tx.amount || 0)), 0);

    const pending = transactions
      .filter(tx => tx.status === 'Pending' || tx.status === 'Pending Claim')
      .reduce((sum, tx) => sum + Math.abs(Number(tx.amount || 0)), 0);

    const monthLabel = new Date().toLocaleString('en-US', { month: 'short' });

    return [
      { label: 'Incoming', value: `₹${income.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, tone: 'success', detail: `${monthLabel} inflow` },
      { label: 'Outgoing', value: `₹${outgoing.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, tone: 'danger', detail: `${monthLabel} spend` },
      { label: 'Pending', value: `₹${pending.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, tone: 'warning', detail: 'awaiting clearance' },
      { label: 'Net Position', value: `₹${(user?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, tone: 'primary', detail: 'available balance' },
    ];
  }, [transactions, user?.balance]);

  if (loading || !user) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>;
  }

  const handleAddMoney = () => {
    setIsAddMoneyOpen(true);
  };

  const handleAddMoneySuccess = (amount) => {
    setIsAddMoneyOpen(false);
    window.alert(`Successfully added ₹${Number(amount).toLocaleString('en-IN')} to your wallet.`);
  };

  const handleWithdrawClick = () => {
    setIsWithdrawOpen(true);
  };

  const handleWithdrawNext = (amount, method, details) => {
    if (amount > user.balance) {
      window.alert("Insufficient funds for withdrawal.");
      return;
    }
    
    setIsWithdrawOpen(false);

    setPasswordPromptConfig({
      isOpen: true,
      amount: amount,
      action: async (password) => {
        try {
          let txName = 'Bank Withdrawal';
          if (method === 'upi') txName = 'UPI Withdrawal';
          if (method === 'wallet') txName = 'Wallet Withdrawal';

          await addTransaction({
            name: txName,
            type: 'Money Sent',
            amount: -amount,
            status: 'Success',
            password: user?.isTwoFactorEnabled ? undefined : password,
            twoFactorCode: user?.isTwoFactorEnabled ? password : undefined
          });
          setPasswordPromptConfig({ isOpen: false, amount: 0, action: null });
          setTimeout(() => {
            const shortDetails = method === 'bank' ? `bank account ending in ${details.slice(-4)}` : `${method.toUpperCase()} (${details})`;
            window.alert(`Successfully withdrew ₹${amount.toLocaleString('en-IN')} to ${shortDetails}.`);
          }, 100);
        } catch (err) {
          throw err;
        }
      }
    });
  };

  const handleCancelEscrow = async (transactionId) => {
    if (!window.confirm("Are you sure you want to cancel this escrow and refund the money to your wallet?")) return;
    
    try {
      const response = await api.post('/transactions/cancel-escrow', { transactionId });
      
      if (!response.ok) {
        const errorData = response.data;
        throw new Error(errorData.message || 'Failed to cancel escrow');
      }
      
      window.alert("Escrow cancelled successfully. Funds have been refunded.");
      window.location.reload(); 
    } catch (err) {
      window.alert(err.message);
    }
  };

  return (
    <>
      <AddMoneyModal 
        isOpen={isAddMoneyOpen} 
        onClose={() => setIsAddMoneyOpen(false)} 
        onSuccess={handleAddMoneySuccess} 
      />

      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        onNext={handleWithdrawNext}
      />

      <PasswordPromptModal 
        isOpen={passwordPromptConfig.isOpen}
        amount={passwordPromptConfig.amount}
        onClose={() => setPasswordPromptConfig({ isOpen: false, amount: 0, action: null })}
        onSubmit={passwordPromptConfig.action}
      />

      <header className="dashboard-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--sz-navy)', margin: '0 0 0.5rem 0' }}>Good afternoon, {user.name.split(' ')[0]} 👋</h1>
          <p style={{ color: 'var(--sz-text-light)', margin: 0 }}>Here is your account overview.</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <NotificationBell />
          <Link to="/dashboard/send" className="sz-btn sz-btn-primary" style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Send Money
          </Link>
        </div>
      </header>

      <div className="dashboard-summary-strip">
        {dashboardStats.map((stat) => (
          <div key={stat.label} className={`dashboard-stat-card ${stat.tone}`}>
            <span className="dashboard-stat-label">{stat.label}</span>
            <strong className="dashboard-stat-value">{stat.value}</strong>
            <span className="dashboard-stat-detail">{stat.detail}</span>
          </div>
        ))}
      </div>

      <div className="dashboard-quick-actions" aria-label="Quick actions">
        <button onClick={handleAddMoney} className="dashboard-action-btn primary">
          <span>+</span>
          Add Money
        </button>
        <button onClick={handleWithdrawClick} className="dashboard-action-btn secondary">
          <span>↗</span>
          Withdraw
        </button>
        <Link to="/dashboard/send" className="dashboard-action-btn neutral">
          <span>⇄</span>
          Send Money
        </Link>
      </div>

      <div style={{ backgroundColor: 'rgba(243, 156, 18, 0.1)', border: '1px solid var(--sz-orange)', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', display: 'flex', alignItems: 'center', color: 'var(--sz-navy)' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--sz-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px' }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
        <div>
          <strong>Demo Wallet:</strong> This is a simulated payment environment. No real money is transferred.
        </div>
      </div>

      <div style={{ marginBottom: '3rem' }}>
        <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', border: '1px solid var(--sz-border)' }}>
          <div className="dashboard-balance-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
            <div>
              <div style={{ color: 'var(--sz-text-light)', fontSize: '0.9rem', fontWeight: 500, marginBottom: '0.5rem' }}>Available Balance</div>
              <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--sz-navy)', letterSpacing: '-1px' }}>₹{user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>

              {user.wallets && Object.keys(user.wallets).some(c => user.wallets[c] > 0) && (
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  {Object.entries(user.wallets).filter(([_, bal]) => bal > 0).map(([currency, bal]) => (
                    <div key={currency} style={{ backgroundColor: 'var(--sz-gray-bg)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--sz-border)' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--sz-text-light)' }}>{currency} Wallet</div>
                      <div style={{ fontWeight: 600, color: 'var(--sz-navy)' }}>{currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : ''}{bal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button onClick={handleAddMoney} className="sz-btn sz-btn-primary" style={{ padding: '0.5rem 1rem', border: 'none' }}>Add Money</button>
              <button onClick={handleWithdrawClick} className="sz-btn sz-btn-primary" style={{ padding: '0.5rem 1rem', border: 'none' }}>Withdraw</button>
            </div>
          </div>

          <BalanceChart transactions={transactions} currentBalance={user.balance} />
        </div>
      </div>

      {/* Pending Claims Section */}
      {pendingClaims.length > 0 && (
        <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', border: '1px solid var(--sz-orange)', marginBottom: '3rem' }}>
          <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--sz-orange)', fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            Pending Escrow Claims
          </h3>
          <p style={{ color: 'var(--sz-text-light)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>These funds are held in escrow because the recipient hasn't registered yet.</p>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {pendingClaims.map(claim => (
                <tr key={claim._id || claim.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 600, color: 'var(--sz-navy)' }}>
                    Sent to: {claim.recipientIdentifier}
                  </td>
                  <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 600 }}>
                    ₹{Math.abs(claim.amount).toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    <button onClick={() => handleCancelEscrow(claim._id || claim.id)} className="sz-btn sz-btn-outline" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', borderColor: 'var(--sz-orange)', color: 'var(--sz-orange)', marginLeft: '1rem' }}>
                      Cancel & Refund
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Transactions Table */}
      <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', border: '1px solid var(--sz-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, color: 'var(--sz-navy)', fontSize: '1.2rem' }}>Recent Transactions</h3>
          <Link to="/dashboard/transactions" style={{ color: 'var(--sz-orange)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>View All</Link>
        </div>
        
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--sz-text-light)', borderBottom: '1px solid var(--sz-border)' }}>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem' }}>Person / Entity</th>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem' }}>Type</th>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem' }}>Status</th>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem', textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {recentTransactions.map((txn) => {
              const isReceived = txn.amount > 0;
              const isPending = txn.status === 'Pending';
              
              let bgColor;
              let textColor;
              let icon;

              if (isReceived) {
                bgColor = '#d1fae5';
                textColor = '#059669';
                icon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>;
              } else if (txn.type === 'Bill Payment') {
                bgColor = '#e0e7ff';
                textColor = '#4f46e5';
                icon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>;
              } else {
                bgColor = '#fee2e2';
                textColor = '#ef4444';
                icon = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>;
              }

              let statusBg = isPending ? '#fef3c7' : '#d1fae5';
              let statusText = isPending ? '#d97706' : '#059669';

              return (
                <tr key={txn._id || txn.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                  <td style={{ padding: '1.2rem 0', fontWeight: 600, color: 'var(--sz-navy)', display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: bgColor, color: textColor, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '1rem' }}>
                      {icon}
                    </div>
                    {txn.name}
                  </td>
                  <td style={{ padding: '1.2rem 0', color: 'var(--sz-text-light)', fontSize: '0.9rem' }}>{txn.type}</td>
                  <td style={{ padding: '1.2rem 0' }}><span style={{ padding: '4px 10px', background: statusBg, color: statusText, borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>{txn.status}</span></td>
                  <td style={{ padding: '1.2rem 0', textAlign: 'right', fontWeight: 600, color: isReceived ? '#059669' : 'var(--sz-navy)' }}>
                    {isReceived ? '+' : ''}{(() => {
                      const symbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'د.إ', SGD: 'S$' };
                      const sym = symbols[txn.currency] || '₹';
                      return `${sym}${Math.abs(txn.amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                    })()}
                  </td>
                </tr>
              );
            })}
            
            {recentTransactions.length === 0 && (
              <tr>
                <td colSpan="4" style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--sz-text-light)' }}>
                  No recent transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
