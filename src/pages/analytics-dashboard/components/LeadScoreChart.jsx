import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { usePouchDB } from "@hooks/usePouchdb";

import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const LeadScoreChart = ({ selectedRange }) => {
  const db = usePouchDB('leads');
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    db.allDocs({ include_docs: true }).then(res => {
      const leads = res.rows.map(row => row.doc);
      const scores = leads.reduce((acc, lead) => {
        const score = Math.round(
          (Math.max(0, 100 - (new Date() - new Date(lead.lastPurchase)) / (1000 * 60 * 60 * 24)) +
           Math.min(100, lead.purchaseCount * 10) +
           Math.min(100, lead.totalSpend / 1000)) / 3
        );
        acc[score] = (acc[score] || 0) + 1;
        return acc;
      }, {});
      setChartData({
        labels: Object.keys(scores),
        datasets: [{
          label: 'Lead Scores',
          data: Object.values(scores),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
        }],
      });
    });
  }, [db, selectedRange]);

  return <Bar data={chartData} options={{ responsive: true }} />;
};

export default LeadScoreChart;