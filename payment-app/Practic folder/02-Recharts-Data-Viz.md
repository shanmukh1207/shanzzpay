# Recharts Data Visualization Guide

**Component:** `src/components/BalanceChart.jsx`

This component renders the interactive graph showing the user's balance over the days of the week.

## Key Interview Questions & Answers

### 1. "How did you create the balance chart on the dashboard?"
Explain that you used **Recharts**, a composable charting library built specifically for React components. Show them `BalanceChart.jsx`.

### 2. "Explain what happens in the code to render this specific chart."
Walk through the `<AreaChart>` structure:

```javascript
<ResponsiveContainer>
  <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
    <defs>
      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
         {/* Gradient stops for the shaded area under the line */}
      </linearGradient>
    </defs>
    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
    <XAxis dataKey="name" ... />
    <YAxis tickFormatter={(value) => `₹${value / 1000}k`} ... />
    <Tooltip ... />
    <Area type="monotone" dataKey="balance" fill="url(#colorBalance)" ... />
  </AreaChart>
</ResponsiveContainer>
```

**Step-by-step Explanation:**
1. **`ResponsiveContainer`**: This wraps the chart and ensures it automatically resizes to fit whatever container `div` we place it inside, making it responsive across desktop and mobile.
2. **`AreaChart`**: This is the main component. We pass it our `data` array (which contains objects like `{ name: 'Mon', balance: 18000 }`).
3. **`defs` and `linearGradient`**: This is an SVG feature we use to create the cool fade-out effect under the line. We define it here and reference it later.
4. **`XAxis` and `YAxis`**: We tell the X-axis to use the `name` key (days) and the Y-axis formats the numbers (e.g., turning 18000 into "₹18k" using the `tickFormatter`).
5. **`Tooltip`**: This enables the interactive hover effect. When a user hovers over a data point, this component automatically displays the exact balance amount.
6. **`Area`**: This actually draws the line and the shaded area underneath it. We tell it to look at the `balance` dataKey and use the gradient we defined earlier (`fill="url(#colorBalance)"`).
