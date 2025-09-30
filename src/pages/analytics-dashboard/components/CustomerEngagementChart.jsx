import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Icon from '../../../components/AppIcon';

const CustomerEngagementChart = ({ selectedRange }) => {
  const engagementData = [
    { segment: 'VIP Customers', engagement: 85, customers: 45, avgSpend: 15000 },
    { segment: 'Regular Customers', engagement: 68, customers: 180, avgSpend: 8500 },
    { segment: 'New Customers', engagement: 42, customers: 95, avgSpend: 4200 },
    { segment: 'Inactive Customers', engagement: 15, customers: 65, avgSpend: 1200 }
  ];

  const totalCustomers = engagementData?.reduce((sum, item) => sum + item?.customers, 0);
  const avgEngagement = engagementData?.reduce((sum, item) => sum + item?.engagement, 0) / engagementData?.length;

  const getEngagementColor = (engagement) => {
    if (engagement >= 70) return '#25D366';
    if (engagement >= 50) return '#F59E0B';
    if (engagement >= 30) return '#34B7F1';
    return '#EF4444';
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      const data = payload?.[0]?.payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-floating">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Engagement Rate: <span className="font-data font-medium text-foreground">{data?.engagement}%</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Customer Count: <span className="font-data font-medium text-foreground">{data?.customers?.toLocaleString('en-IN')}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Average Spend: <span className="font-data font-medium text-foreground">₹{data?.avgSpend?.toLocaleString('en-IN')}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Icon name="Users" size={18} color="var(--color-primary)" strokeWidth={2} />
          <h3 className="text-lg font-heading font-semibold text-foreground">
            Customer Engagement
          </h3>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground font-caption">Average Engagement</p>
          <p className="text-sm font-data font-medium text-foreground">
            {avgEngagement?.toFixed(1)}%
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {engagementData?.map((item, index) => (
          <div key={index} className="bg-muted/50 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center mb-2">
              <div 
                className="w-4 h-4 rounded-full" 
                style={{ backgroundColor: getEngagementColor(item?.engagement) }}
              />
            </div>
            <p className="text-xs text-muted-foreground font-caption mb-1">
              {item?.segment}
            </p>
            <p className="text-lg font-data font-semibold text-foreground">
              {item?.customers}
            </p>
            <p className="text-xs text-muted-foreground font-caption">
              {item?.engagement}% Active
            </p>
          </div>
        ))}
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={engagementData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            barCategoryGap="15%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="segment" 
              tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
              axisLine={{ stroke: 'var(--color-border)' }}
              interval={0}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
              axisLine={{ stroke: 'var(--color-border)' }}
              label={{ value: 'Engagement %', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="engagement" 
              fill="var(--color-primary)"
              radius={[4, 4, 0, 0]}
              animationDuration={800}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-caption mb-1">Total Customers</p>
            <p className="text-xl font-data font-semibold text-foreground">
              {totalCustomers?.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-caption mb-1">Active Customers</p>
            <p className="text-xl font-data font-semibold text-success">
              {Math.round(totalCustomers * (avgEngagement / 100))?.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground font-caption mb-1">Average Spend</p>
            <p className="text-xl font-data font-semibold text-primary">
              ₹{Math.round(engagementData?.reduce((sum, item) => sum + item?.avgSpend, 0) / engagementData?.length)?.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerEngagementChart;