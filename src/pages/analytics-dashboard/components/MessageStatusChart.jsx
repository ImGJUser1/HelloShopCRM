import React, { useEffect, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Icon from '../../../components/AppIcon';

const MessageStatusChart = ({ data, selectedRange }) => {
  const chartRef = useRef(null);

  const messageData = [
    { status: 'Sent', count: 1250, color: '#25D366' },
    { status: 'Delivered', count: 1180, color: '#128C7E' },
    { status: 'Read', count: 890, color: '#34B7F1' },
    { status: 'Replied', count: 340, color: '#10B981' }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-floating">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          {payload?.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry?.color }}
              />
              <span className="text-sm text-muted-foreground">
                Messages: <span className="font-data font-medium text-foreground">{entry?.value?.toLocaleString('en-IN')}</span>
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Icon name="BarChart3" size={18} color="var(--color-primary)" strokeWidth={2} />
          <h3 className="text-lg font-heading font-semibold text-foreground">
            Message Status Analysis
          </h3>
        </div>
        <div className="text-xs text-muted-foreground font-caption">
          {selectedRange === 'today' ? 'Today' : 
           selectedRange === 'week' ? 'This Week' :
           selectedRange === 'month' ? 'This Month' : 'Selected Period'}
        </div>
      </div>
      <div className="h-80 w-full" ref={chartRef}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={messageData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            barCategoryGap="20%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="status" 
              tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="count" 
              fill="var(--color-primary)"
              radius={[4, 4, 0, 0]}
              animationDuration={800}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border">
        {messageData?.map((item, index) => (
          <div key={index} className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-1">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item?.color }}
              />
              <span className="text-xs text-muted-foreground font-caption">
                {item?.status}
              </span>
            </div>
            <p className="text-lg font-data font-semibold text-foreground">
              {item?.count?.toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MessageStatusChart;