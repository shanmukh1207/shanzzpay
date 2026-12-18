# Client-Side PDF Generation with jsPDF

**Component:** `src/pages/Transactions.jsx`

We use `jsPDF` and `jspdf-autotable` to generate professional-looking transaction statements directly in the user's browser, saving server resources.

## Key Interview Questions & Answers

### 1. "Explain what happens when we click the 'Download Statement' button on the Transactions page."
Show the `downloadPDF` function in `Transactions.jsx`.

```javascript
const downloadPDF = () => {
  // 1. Initialize a new PDF document
  const doc = new jsPDF();
  
  // 2. Add header text
  doc.text('Shanzzpay - Transaction Statement', 14, 20);
  doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, 14, 30);
  
  // 3. Prepare table data
  const tableColumn = ["Date", "Details", "Type", "Status", "Amount (INR)"];
  const tableRows = [];

  filteredTransactions.forEach(txn => {
    const txData = [
      new Date(txn.date).toLocaleString(...),
      txn.name,
      txn.type,
      txn.status,
      txn.amount.toLocaleString('en-IN')
    ];
    tableRows.push(txData);
  });

  // 4. Generate the table
  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    theme: 'grid',
    headStyles: { fillColor: [18, 30, 61] } // Matches our brand navy color
  });

  // 5. Trigger the download
  doc.save(`Shanzzpay_Statement_${new Date().getTime()}.pdf`);
};
```

**Step-by-step Explanation:**
1. **Initialize**: We create a new instance of `jsPDF`. This creates a blank virtual canvas in memory.
2. **Adding Text**: We use `doc.text()` to add a title and a timestamp. The numbers (14, 20) are the X and Y coordinates on the page.
3. **Data Preparation**: We define our column headers. Then, we loop through the currently `filteredTransactions` (so if the user searched for something, the PDF only includes those results) and map the raw data into an array of arrays that the table plugin expects. We also format dates and currency here.
4. **AutoTable**: This plugin (`doc.autoTable`) does the heavy lifting of drawing lines, handling pagination if the table goes onto a second page, and applying styling (like our custom navy header background).
5. **Save**: Finally, `doc.save()` automatically prompts the user's browser to download the file with a dynamically generated filename. All of this happens instantly without a single network request to our backend.
