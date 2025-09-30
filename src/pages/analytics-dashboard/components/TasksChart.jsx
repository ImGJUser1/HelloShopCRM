import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { usePouchDB } from "@hooks/usePouchdb";


const TasksChart = ({ selectedRange }) => {
  const db = usePouchDB('tasks');
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    db.allDocs({ include_docs: true }).then(res => {
      const tasks = res.rows.map(row => row.doc);
      const statusCounts = tasks.reduce((acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      }, { pending: 0, notified: 0, completed: 0 });

      setChartData({
        labels: ['Pending', 'Notified', 'Completed'],
        datasets: [{
          label: 'Task Status',
          data: [
            statusCounts.pending || 0,
            statusCounts.notified || 0,
            statusCounts.completed || 0
          ],
          backgroundColor: [
            'rgba(255, 99, 132, 0.6)', // Pending
            'rgba(54, 162, 235, 0.6)', // Notified
            'rgba(75, 192, 192, 0.6)' // Completed
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(75, 192, 192, 1)'
          ],
          borderWidth: 1
        }]
      });
    });
  }, [db, selectedRange]);

  return (
    <div className="bg-card p-4 rounded-lg shadow-card">
      <h3 className="text-lg font-semibold mb-4">Task Status Overview</h3>
      <Bar
        data={chartData}
        options={{
          responsive: true,
          plugins: {
            legend: { position: 'top' },
            title: { display: true, text: 'Task Completion Status' }
          }
        }}
      />
    </div>
  );
};

export default TasksChart;
