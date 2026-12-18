import React, { useState, useEffect } from 'react';
import { useData } from '../DataContext';
import axios from 'axios';
import DownloadStatementModal from '../components/DownloadStatementModal';

export default function Transactions() {
  const { user, api } = useData();
  
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/transactions`, {
          params: { page, limit: 10, search, type: filter },
          
        });
        
        const txList = res.data.transactions || res.data;
        setTransactions(txList);
        setTotalPages(res.data.pages || 1);
      } catch (error) {
        console.error("Failed to fetch transactions", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchTransactions();
    }
  }, [user, page, filter, search, API_URL]);

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading transactions...</div>;
  }

  // Removed local filtering since backend handles it
  const filteredTransactions = transactions;

  const getButtonStyle = (btnFilter) => {
    return filter === btnFilter 
      ? { padding: '0.5rem 1rem', fontSize: '0.9rem', backgroundColor: 'var(--sz-navy)', color: 'var(--white)', borderRadius: '20px', border: '1px solid var(--sz-navy)', cursor: 'pointer' }
      : { padding: '0.5rem 1rem', fontSize: '0.9rem', backgroundColor: 'var(--white)', color: 'var(--sz-navy)', border: '1px solid var(--sz-border)', borderRadius: '20px', cursor: 'pointer' };
  };

  const summaryStats = [
    {
      label: 'Successful',
      value: transactions.filter(tx => tx.status === 'Success').length,
      tone: 'success'
    },
    {
      label: 'Pending',
      value: transactions.filter(tx => tx.status === 'Pending' || tx.status === 'Pending Claim').length,
      tone: 'warning'
    },
    {
      label: 'Total Movement',
      value: `₹${transactions.reduce((sum, tx) => sum + Math.abs(Number(tx.amount || 0)), 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      tone: 'primary'
    }
  ];

  return (
    <div>
      <header className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--sz-navy)', margin: '0 0 0.5rem 0' }}>Transaction History</h1>
          <p style={{ color: 'var(--sz-text-light)', margin: 0 }}>View and filter all your past transactions.</p>
        </div>
        <button 
          onClick={() => setIsDownloadModalOpen(true)}
          style={{ padding: '0.8rem 1.5rem', backgroundColor: 'var(--sz-navy)', color: 'var(--white)', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Download Statement
        </button>
      </header>

      <div className="transaction-summary-strip">
        {summaryStats.map((metric) => (
          <div key={metric.label} className={`transaction-stat-card ${metric.tone}`}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => { setFilter('All'); setPage(1); }} className="sz-btn" style={getButtonStyle('All')}>All</button>
          <button onClick={() => { setFilter('Money Sent'); setPage(1); }} className="sz-btn" style={getButtonStyle('Money Sent')}>Money Sent</button>
          <button onClick={() => { setFilter('Money Received'); setPage(1); }} className="sz-btn" style={getButtonStyle('Money Received')}>Money Received</button>
          <button onClick={() => { setFilter('Bills'); setPage(1); }} className="sz-btn" style={getButtonStyle('Bills')}>Bills</button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: '1px solid var(--sz-border)', outline: 'none', backgroundColor: 'var(--white)', color: 'var(--sz-text-dark)' }}
          />
        </div>
      </div>

      <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', border: '1px solid var(--sz-border)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--sz-text-light)', borderBottom: '1px solid var(--sz-border)' }}>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem' }}>Details</th>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem' }}>Date</th>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem' }}>Status</th>
              <th style={{ padding: '1rem 0', fontWeight: 500, fontSize: '0.9rem', textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((txn) => {
              const isReceived = txn.amount > 0;
              const isPending = txn.status === 'Pending';
              
              let bgColor;
              let textColor;
              let icon;

              if (isReceived) {
                bgColor = '#d1fae5';
                textColor = '#059669';
                icon = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>;
              } else if (txn.type === 'Bill Payment') {
                bgColor = '#e0e7ff';
                textColor = '#4f46e5';
                icon = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>;
              } else {
                bgColor = '#fee2e2';
                textColor = '#ef4444';
                icon = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>;
              }

              let statusBg = isPending ? '#fef3c7' : '#d1fae5';
              let statusText = isPending ? '#d97706' : '#059669';
              let statusIcon = isPending ? '⏳ ' : '✅ ';

              return (
                <tr key={txn._id || txn.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.03)' }}>
                  <td style={{ padding: '1.2rem 0', fontWeight: 600, color: 'var(--sz-navy)', display: 'flex', alignItems: 'center' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: bgColor, color: textColor, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '1rem', flexShrink: 0 }}>
                      {icon}
                    </div>
                    <div>
                      <div>{txn.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--sz-text-light)', fontWeight: 400 }}>{txn._id || txn.id}</div>
                    </div>
                  </td>
                  <td style={{ padding: '1.2rem 0', color: 'var(--sz-text-light)', fontSize: '0.9rem' }}>
                    {new Date(txn.date).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td style={{ padding: '1.2rem 0' }}>
                    <span style={{ padding: '4px 10px', background: statusBg, color: statusText, borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {statusIcon} {txn.status}
                    </span>
                  </td>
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

            {filteredTransactions.length === 0 && (
              <tr>
                <td colSpan="4" style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--sz-text-light)' }}>
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '2rem', gap: '1rem' }}>
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--sz-border)', background: page === 1 ? 'var(--sz-gray-bg)' : 'var(--white)', color: 'var(--sz-text-dark)', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
            >
              Previous
            </button>
            <span style={{ color: 'var(--sz-navy)', fontWeight: 600 }}>Page {page} of {totalPages}</span>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid var(--sz-border)', background: page === totalPages ? 'var(--sz-gray-bg)' : 'var(--white)', color: 'var(--sz-text-dark)', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
            >
              Next
            </button>
          </div>
        )}
      </div>
      {/* Download Modal */}
      <DownloadStatementModal 
        isOpen={isDownloadModalOpen} 
        onClose={() => setIsDownloadModalOpen(false)} 
      />
    </div>
  );
}
