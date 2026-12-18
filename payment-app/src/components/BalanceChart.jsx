import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function BalanceChart({ transactions = [], currentBalance = 0 }) {
  const data = useMemo(() => {
    const last7Days = [];
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    // Calculate daily net changes
    const dailyNet = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dailyNet[dateStr] = 0;
      
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      last7Days.unshift({ dateStr, name: dayName, balance: 0 }); // unshift to order Mon -> Sun
    }

    transactions.forEach(tx => {
      // Only consider INR transactions and Success status
      if (tx.status === 'Success' && (tx.currency === 'INR' || !tx.currency)) {
        const txDate = new Date(tx.date);
        const dateStr = txDate.toISOString().split('T')[0];
        if (dailyNet[dateStr] !== undefined) {
          dailyNet[dateStr] += tx.amount;
        }
      }
    });

    let runningBalance = currentBalance;
    // We want the balance at the end of each day.
    // If today is index 6 (last item), its balance is currentBalance.
    // To get yesterday's balance (index 5), subtract today's net change from today's balance.
    for (let i = 6; i >= 0; i--) {
      last7Days[i].balance = runningBalance;
      runningBalance -= dailyNet[last7Days[i].dateStr];
    }

    return last7Days;
  }, [transactions, currentBalance]);

  return (
    <div style={{ width: '100%', height: 250, marginTop: '1.5rem' }}>
      <ResponsiveContainer>
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 0,
            left: -20,
            bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--sz-navy)" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="var(--sz-navy)" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--sz-border)" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: 'var(--sz-text-light)' }} 
            dy={10}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 12, fill: 'var(--sz-text-light)' }} 
            tickFormatter={(value) => {
              if (value >= 10000000) return `₹${(value / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
              if (value >= 100000) return `₹${(value / 100000).toFixed(1).replace(/\.0$/, '')}L`;
              if (value >= 1000) return `₹${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
              return `₹${value}`;
            }}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: '1px solid var(--sz-border)', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', backgroundColor: 'var(--sz-navy-light)', color: 'var(--sz-text-dark)' }}
            itemStyle={{ color: 'var(--sz-orange)', fontWeight: 'bold' }}
            formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Balance']}
          />
          <Area 
            type="monotone" 
            dataKey="balance" 
            stroke="var(--sz-navy)" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorBalance)" 
            activeDot={{ r: 6, fill: 'var(--sz-orange)', stroke: 'var(--white)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
