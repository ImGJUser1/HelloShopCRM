import React from 'react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import Icon from '../../../components/AppIcon';

const RevenueChart = ({ selectedRange }) => {
  const revenueData = [
    { month: 'Jan', revenue: 125000, orders: 45, projection: 130000 },
    { month: 'Feb', revenue: 142000, orders: 52, projection: 145000 },
    { month: 'Mar', revenue: 138000, orders: 48, projection: 142000 },
    { month: 'Apr', revenue: 165000, orders: 58, projection: 168000 },
    { month: 'May', revenue: 178000, orders: 62, projection: 182000 },
    { month: 'Jun', revenue: 195000, orders: 68, projection: 200000 },
    { month: 'Jul', revenue: 210000, orders: 74, projection: 215000 },
    { month: 'Aug', revenue: 225000, orders: 79, projection: 230000 }
  ];

  const totalRevenue = revenueData?.reduce((sum, item) => sum + item?.revenue, 0);
  const avgMonthlyRevenue = totalRevenue / revenueData?.length;
  const growthRate = ((revenueData?.[revenueData?.length - 1]?.revenue - revenueData?.[0]?.revenue) / revenueData?.[0]?.revenue * 100);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-floating">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          {payload?.map((entry, index) => (
            <div key={index} className="flex items-center justify-between space-x-4">
              <div className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: entry?.color }}
                />
                <span className="text-xs text-muted-foreground">
                  {entry?.dataKey === 'revenue' ? 'Revenue' : 'Projection'}
                </span>
              </div>
              <span className="text-sm font-data font-medium text-foreground">
                ₹{entry?.value?.toLocaleString('en-IN')}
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
          <Icon name="TrendingUp" size={18} color="var(--color-primary)" strokeWidth={2} />
          <h3 className="text-lg font-heading font-semibold text-foreground">
            Revenue Trends
          </h3>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-right">
            <p className="text-xs text-muted-foreground font-caption">Growth Rate</p>
            <p className={`text-sm font-data font-medium ${growthRate >= 0 ? 'text-success' : 'text-error'}`}>
              {growthRate >= 0 ? '+' : ''}{growthRate?.toFixed(1)}%
            </p>
          </div>
          <Icon 
            name={growthRate >= 0 ? 'TrendingUp' : 'TrendingDown'} 
            size={16} 
            color={growthRate >= 0 ? 'var(--color-success)' : 'var(--color-error)'} 
            strokeWidth={2} 
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-primary/10 rounded-lg p-3 text-center">
          <p className="text-xs text-primary font-caption mb-1">Total Revenue</p>
          <p className="text-lg font-data font-semibold text-primary">
            ₹{totalRevenue?.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-accent/10 rounded-lg p-3 text-center">
          <p className="text-xs text-accent font-caption mb-1">Average Monthly</p>
          <p className="text-lg font-data font-semibold text-accent">
            ₹{Math.round(avgMonthlyRevenue)?.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-success/10 rounded-lg p-3 text-center">
          <p className="text-xs text-success font-caption mb-1">This Month</p>
          <p className="text-lg font-data font-semibold text-success">
            ₹{revenueData?.[revenueData?.length - 1]?.revenue?.toLocaleString('en-IN')}
          </p>
        </div>
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={revenueData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.05}/>
              </linearGradient>
              <linearGradient id="projectionGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
              axisLine={{ stroke: 'var(--color-border)' }}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: 'var(--color-muted-foreground)' }}
              axisLine={{ stroke: 'var(--color-border)' }}
              tickFormatter={(value) => `₹${(value / 1000)?.toFixed(0)}K`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--color-primary)"
              strokeWidth={3}
              fill="url(#revenueGradient)"
              animationDuration={1000}
            />
            <Line
              type="monotone"
              dataKey="projection"
              stroke="var(--color-accent)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-center space-x-6 mt-4 pt-4 border-t border-border">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-primary rounded-full"></div>
          <span className="text-xs text-muted-foreground font-caption">Actual Revenue</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-1 bg-accent rounded-full"></div>
          <span className="text-xs text-muted-foreground font-caption">Projected Revenue</span>
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;