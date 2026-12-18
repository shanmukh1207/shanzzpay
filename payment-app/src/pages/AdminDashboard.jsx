import React, { useState, useEffect } from 'react';
import { useData } from '../DataContext';
import axios from 'axios';

export default function AdminDashboard() {
  const {user, api } = useData();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'kyc', 'transactions'

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, usersRes, txRes] = await Promise.all([
          api.get(`/admin/stats`),
          api.get(`/admin/users`),
          api.get(`/admin/transactions`)
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data);
        setTransactions(txRes.data);
      } catch (error) {
        console.error("Failed to fetch admin data", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user, user]);

  const toggleFreeze = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/freeze`, {});
      // Update local state
      setUsers(users.map(u => u._id === userId ? { ...u, isFrozen: res.data.isFrozen } : u));
    } catch (error) {
      alert("Failed to freeze/unfreeze user");
    }
  };

  const handleKycStatus = async (userId, status) => {
    try {
      const res = await api.put(`/admin/users/${userId}/kyc`, { status });
      setUsers(users.map(u => u._id === userId ? { ...u, kycStatus: res.data.kycStatus } : u));
    } catch (error) {
      alert("Failed to update KYC status");
    }
  };

  const kycPendingUsers = users.filter(u => u.kycStatus === 'pending');

  if (user?.role !== 'admin') {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--sz-navy)' }}>
        <h2>Access Denied</h2>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading Admin Panel...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ color: 'var(--sz-navy)', marginBottom: '2rem' }}>Admin Dashboard</h1>
      
      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div style={{ background: 'var(--sz-navy)', color: 'var(--white)', padding: '1.5rem', borderRadius: '12px' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', opacity: 0.8, fontSize: '0.9rem', textTransform: 'uppercase' }}>Total Users</h3>
          <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold' }}>{stats?.totalUsers}</p>
        </div>
        <div style={{ background: 'var(--sz-navy)', color: 'var(--white)', padding: '1.5rem', borderRadius: '12px' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', opacity: 0.8, fontSize: '0.9rem', textTransform: 'uppercase' }}>Total System Balance</h3>
          <p style={{ margin: 0, fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--sz-orange)' }}>
            ₹{stats?.totalBalance?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div style={{ background: 'var(--sz-navy)', color: 'var(--white)', padding: '1.5rem', borderRadius: '12px' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', opacity: 0.8, fontSize: '0.9rem', textTransform: 'uppercase' }}>Transaction Volume</h3>
          <p style={{ margin: 0, fontSize: '1.8rem', fontWeight: 'bold' }}>
            ₹{stats?.totalVolume?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div style={{ background: 'var(--sz-navy)', color: 'var(--white)', padding: '1.5rem', borderRadius: '12px' }}>
          <h3 style={{ margin: '0 0 0.5rem 0', opacity: 0.8, fontSize: '0.9rem', textTransform: 'uppercase' }}>Money in Escrow</h3>
          <p style={{ margin: 0, fontSize: '1.8rem', fontWeight: 'bold' }}>
            ₹{stats?.totalEscrow?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab('users')} 
          style={{ padding: '0.8rem 1.5rem', background: activeTab === 'users' ? 'var(--sz-navy)' : 'transparent', color: activeTab === 'users' ? 'var(--white)' : 'var(--sz-navy)', border: '1px solid var(--sz-navy)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          User Management
        </button>
        <button 
          onClick={() => setActiveTab('kyc')} 
          style={{ padding: '0.8rem 1.5rem', background: activeTab === 'kyc' ? 'var(--sz-navy)' : 'transparent', color: activeTab === 'kyc' ? 'var(--white)' : 'var(--sz-navy)', border: '1px solid var(--sz-navy)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          KYC Requests
          {kycPendingUsers.length > 0 && (
            <span style={{ background: 'var(--sz-orange)', color: 'var(--white)', padding: '2px 8px', borderRadius: '10px', fontSize: '0.8rem' }}>{kycPendingUsers.length}</span>
          )}
        </button>
        <button 
          onClick={() => setActiveTab('transactions')} 
          style={{ padding: '0.8rem 1.5rem', background: activeTab === 'transactions' ? 'var(--sz-navy)' : 'transparent', color: activeTab === 'transactions' ? 'var(--white)' : 'var(--sz-navy)', border: '1px solid var(--sz-navy)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Transaction Tracker
        </button>
      </div>

      {activeTab === 'users' && (
        <>
          <h2 style={{ color: 'var(--sz-navy)', marginBottom: '1rem' }}>User Management</h2>
          <div style={{ background: 'var(--white)', borderRadius: '12px', border: '1px solid var(--sz-border)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--sz-gray-bg)', borderBottom: '1px solid var(--sz-border)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Email</th>
              <th style={{ padding: '1rem' }}>Phone</th>
              <th style={{ padding: '1rem' }}>Balance</th>
              <th style={{ padding: '1rem' }}>Role</th>
              <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                <td style={{ padding: '1rem' }}>{u.name}</td>
                <td style={{ padding: '1rem' }}>{u.email}</td>
                <td style={{ padding: '1rem' }}>{u.phone}</td>
                <td style={{ padding: '1rem', fontWeight: 'bold' }}>₹{u.balance.toLocaleString('en-IN')}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: u.role === 'admin' ? 'rgba(5, 150, 105, 0.1)' : 'rgba(0,0,0,0.05)', color: u.role === 'admin' ? '#059669' : 'var(--sz-text-light)' }}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                  {u._id !== user._id && (
                    <button 
                      onClick={() => toggleFreeze(u._id)}
                      style={{ 
                        padding: '6px 12px', 
                        borderRadius: '6px', 
                        border: 'none', 
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        backgroundColor: u.isFrozen ? '#10b981' : '#ef4444',
                        color: 'white'
                      }}
                    >
                      {u.isFrozen ? 'Unfreeze' : 'Freeze'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>
      )}

      {activeTab === 'kyc' && (
        <>
          <h2 style={{ color: 'var(--sz-navy)', marginBottom: '1rem' }}>Pending KYC Verifications</h2>
          {kycPendingUsers.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--white)', borderRadius: '12px', border: '1px solid var(--sz-border)', color: 'var(--sz-text-light)' }}>
              No pending KYC requests.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              {kycPendingUsers.map(u => (
                <div key={u._id} style={{ background: 'var(--white)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--sz-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--sz-navy)' }}>{u.name}</h3>
                    <p style={{ margin: 0, color: 'var(--sz-text-light)', fontSize: '0.9rem' }}>{u.email}</p>
                    <p style={{ margin: '0.5rem 0 0 0', color: 'var(--sz-navy)', fontSize: '0.9rem' }}>
                      <strong>Document: </strong>
                      <a href={`${API_URL.replace('/api', '')}${u.kycDocument}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--sz-orange)' }}>View Document</a>
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleKycStatus(u._id, 'verified')} className="sz-btn" style={{ padding: '0.5rem 1rem', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Approve</button>
                    <button onClick={() => handleKycStatus(u._id, 'rejected')} className="sz-btn" style={{ padding: '0.5rem 1rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'transactions' && (
        <>
          <h2 style={{ color: 'var(--sz-navy)', marginBottom: '1rem' }}>Global Transaction Tracker</h2>
          <div style={{ background: 'var(--white)', borderRadius: '12px', border: '1px solid var(--sz-border)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--sz-gray-bg)', borderBottom: '1px solid var(--sz-border)' }}>
                  <th style={{ padding: '1rem' }}>ID</th>
                  <th style={{ padding: '1rem' }}>Date</th>
                  <th style={{ padding: '1rem' }}>User (Initiator)</th>
                  <th style={{ padding: '1rem' }}>Description</th>
                  <th style={{ padding: '1rem' }}>Amount</th>
                  <th style={{ padding: '1rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx._id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                    <td style={{ padding: '1rem', fontSize: '0.75rem', color: 'var(--sz-text-light)', fontFamily: 'monospace' }}>{tx._id}</td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{new Date(tx.date).toLocaleString()}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 'bold' }}>{tx.userId?.name || 'Unknown'}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--sz-text-light)' }}>{tx.userId?.email || ''}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ color: 'var(--sz-navy)', fontWeight: '500' }}>{tx.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--sz-text-light)' }}>{tx.type}</div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 'bold', color: tx.amount < 0 ? '#ef4444' : '#10b981' }}>
                      {tx.amount < 0 ? '-' : '+'}{tx.currency === 'INR' ? '₹' : (tx.currency === 'USD' ? '$' : tx.currency)}{Math.abs(tx.amount).toLocaleString('en-IN')}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: tx.status === 'Success' ? 'rgba(16, 185, 129, 0.1)' : tx.status === 'Failed' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: tx.status === 'Success' ? '#10b981' : tx.status === 'Failed' ? '#ef4444' : '#f59e0b' }}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

    </div>
  );
}
