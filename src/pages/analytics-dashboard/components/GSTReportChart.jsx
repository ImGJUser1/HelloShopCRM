import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { usePouchDB } from "@hooks/usePouchdb";

const GSTReportChart = ({ selectedRange }) => {
  const db = usePouchDB('receipts');
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    db.allDocs({ include_docs: true }).then(res => {
      const invoices = res.rows.map(row => row.doc);
      const gstByMonth = invoices.reduce((acc, invoice) => {
        const month = new Date(invoice.date).toLocaleString('default', { month: 'short', year: 'numeric' });
        const gst = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price * (item.gstRate / 100)), 0);
        acc[month] = (acc[month] || 0) + gst;
        return acc;
      }, {});
      setChartData({
        labels: Object.keys(gstByMonth),
        datasets: [{
          label: 'GST Collected (₹)',
          data: Object.values(gstByMonth),
          backgroundColor: 'rgba(255, 99, 132, 0.6)',
        }],
      });
    });
  }, [db, selectedRange]);

  return <Bar data={chartData} options={{ responsive: true }} />;
};

export default GSTReportChart;
