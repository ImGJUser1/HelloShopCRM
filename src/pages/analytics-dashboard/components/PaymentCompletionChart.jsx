import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import Icon from '../../../components/AppIcon';

const PaymentCompletionChart = ({ selectedRange }) => {
  const paymentData = [
    { name: 'Paid', value: 68, count: 340, color: '#25D366' },
    { name: 'Pending', value: 22, count: 110, color: '#F59E0B' },
    { name: 'Failed', value: 10, count: 50, color: '#EF4444' }
  ];

  const totalAmount = 2500000; // ₹25,00,000
  const paidAmount = 1700000; // ₹17,00,000

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload?.length) {
      const data = payload?.[0]?.payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-floating">
          <div className="flex items-center space-x-2 mb-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: data?.color }}
            />
            <span className="text-sm font-medium text-foreground">{data?.name}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Percentage: <span className="font-data font-medium text-foreground">{data?.value}%</span>
          </p>
          <p className="text-xs text-muted-foreground">
            Count: <span className="font-data font-medium text-foreground">{data?.count?.toLocaleString('en-IN')}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => {
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {payload?.map((entry, index) => (
          <div key={index} className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry?.color }}
            />
            <span className="text-xs text-muted-foreground font-caption">
              {entry?.value}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Icon name="PieChart" size={18} color="var(--color-primary)" strokeWidth={2} />
Outputs: 
          <h3 className="text-lg font-heading font-semibold text-foreground">
            Payment Completion Rate
          </h3>
        </div>
        <div className="text-xs text-muted-foreground font-caption">
          {selectedRange === 'today' ? 'Today' : 
           selectedRange === 'week' ? 'This Week' :
           selectedRange === 'month' ? 'This Month' : 'Selected Period'}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={paymentData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                animationDuration={800}
              >
                {paymentData?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry?.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={<CustomLegend />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground font-body">Total Amount</span>
              <Icon name="IndianRupee" size={16} color="var(--color-muted-foreground)" strokeWidth={2} />
            </div>
            <p className="text-xl font-data font-semibold text-foreground">
              ₹{totalAmount?.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="bg-success/10 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-success font-body">Received Amount</span>
              <Icon name="CheckCircle" size={16} color="var(--color-success)" strokeWidth={2} />
            </div>
            <p className="text-xl font-data font-semibold text-success">
              ₹{paidAmount?.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-success/80 font-caption mt-1">
              {((paidAmount / totalAmount) * 100)?.toFixed(1)}% Complete
            </p>
          </div>

          <div className="space-y-2">
            {paymentData?.map((item, index) => (
              <div key={index} className="flex items-center justify-between py-2">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item?.color }}
                  />
                  <span className="text-sm text-muted-foreground font-body">
                    {item?.name}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-data font-medium text-foreground">
                    {item?.count?.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-muted-foreground font-caption">
                    {item?.value}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentCompletionChart;