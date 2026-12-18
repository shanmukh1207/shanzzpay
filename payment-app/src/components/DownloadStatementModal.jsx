import React, { useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useData } from '../DataContext';

export default function DownloadStatementModal({ isOpen, onClose }) {
  const {api, user } = useData();
  const [duration, setDuration] = useState('1m'); // '1w', '1m', '3m', '6m', '1y', 'all'
  const [type, setType] = useState('both'); // 'both', 'debits', 'credits'
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      // 1. Fetch all transactions (limit 5000 should be plenty for a typical user statement)
      const res = await api.get(`/transactions`, {
        params: { page: 1, limit: 5000 },
        
      });
      
      const allTx = res.data.transactions || res.data;

      // 2. Filter by date
      let startDate = new Date(0); // Default to beginning of time
      
      if (duration === '1w') {
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      } else if (duration === '1m') {
        const d = new Date();
        startDate = new Date(d.setMonth(d.getMonth() - 1));
      } else if (duration === '3m') {
        const d = new Date();
        startDate = new Date(d.setMonth(d.getMonth() - 3));
      } else if (duration === '6m') {
        const d = new Date();
        startDate = new Date(d.setMonth(d.getMonth() - 6));
      } else if (duration === '1y') {
        const d = new Date();
        startDate = new Date(d.setFullYear(d.getFullYear() - 1));
      }

      let filteredTx = allTx.filter(tx => new Date(tx.date) >= startDate);

      // 3. Filter by type
      if (type === 'debits') {
        filteredTx = filteredTx.filter(tx => tx.amount < 0);
      } else if (type === 'credits') {
        filteredTx = filteredTx.filter(tx => tx.amount > 0);
      }

      // 4. Generate PDF
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text('Shanzzpay - Transaction Statement', 14, 22);
      
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, 14, 30);
      doc.text(`Account: ${user?.name || ''} (${user?.email || ''})`, 14, 36);
      
      const durationText = {
        '1w': 'Last 1 Week', '1m': 'Last 1 Month', '3m': 'Last 3 Months', 
        '6m': 'Last 6 Months', '1y': 'Last 1 Year', 'all': 'All Time'
      };
      const typeText = {
        'both': 'All Transactions', 'debits': 'Debits Only', 'credits': 'Credits Only'
      };

      let filterText = `Filters: Duration (${durationText[duration]}), Type (${typeText[type]})`;
      doc.text(filterText, 14, 42);

      const tableData = filteredTx.map(tx => [
        new Date(tx.date).toLocaleDateString('en-IN'),
        tx.name,
        tx.type,
        tx.status,
        `${tx.currency || 'INR'} ${Math.abs(tx.amount).toLocaleString('en-IN')}`
      ]);

      autoTable(doc, {
        startY: 50,
        head: [['Date', 'Details', 'Category', 'Status', 'Amount']],
        body: tableData.length > 0 ? tableData : [['No transactions found for this period.', '', '', '', '']],
        theme: 'striped',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [18, 30, 61] } // var(--sz-navy)
      });

      doc.save(`Shanzzpay_Statement_${new Date().getTime()}.pdf`);
      onClose();
    } catch (error) {
      console.error("Failed to generate statement", error);
      alert(`Failed: ${error.message || String(error)}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const selectStyle = {
    width: '100%', padding: '1rem', border: '1px solid var(--sz-border)', 
    borderRadius: '8px', fontSize: '1rem', marginBottom: '1.5rem', 
    boxSizing: 'border-box', backgroundColor: 'var(--white)', color: 'var(--sz-text-dark)'
  };
  const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: 500, color: 'var(--sz-navy)' };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--white)', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '400px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--sz-navy)' }}>Download Statement</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--sz-text-light)' }}>&times;</button>
        </div>

        <div>
          <label style={labelStyle}>Time Duration</label>
          <select value={duration} onChange={(e) => setDuration(e.target.value)} style={selectStyle}>
            <option value="1w">Last 1 Week</option>
            <option value="1m">Last 1 Month</option>
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last 1 Year</option>
            <option value="all">All Time</option>
          </select>

          <label style={labelStyle}>Transaction Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)} style={selectStyle}>
            <option value="both">All Transactions (Debits & Credits)</option>
            <option value="debits">Debits Only (Money Sent)</option>
            <option value="credits">Credits Only (Money Received)</option>
          </select>
          
          <button 
            onClick={handleDownload} 
            disabled={isDownloading}
            className="sz-btn sz-btn-primary" 
            style={{ width: '100%', padding: '1rem', opacity: isDownloading ? 0.7 : 1, cursor: isDownloading ? 'not-allowed' : 'pointer', border: 'none' }}
          >
            {isDownloading ? 'Generating PDF...' : 'Download PDF Statement'}
          </button>
        </div>

      </div>
    </div>
  );
}
