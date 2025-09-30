import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const PaymentLinkAnalytics = ({ link, onClose }) => {
  const [timeRange, setTimeRange] = useState('7d');

  const timeRangeOptions = [
    { value: '24h', label: 'Last 24 Hours' },
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
    { value: '90d', label: 'Last 90 Days' }
  ];

  // Mock analytics data
  const analyticsData = {
    views: 45,
    clicks: 23,
    conversions: 1,
    conversionRate: 4.3,
    avgTimeToPayment: '2h 15m',
    deviceBreakdown: [
      { name: 'Mobile', value: 78, color: '#25D366' },
      { name: 'Desktop', value: 15, color: '#128C7E' },
      { name: 'Tablet', value: 7, color: '#34B7F1' }
    ],
    hourlyActivity: [
      { hour: '00', views: 2, clicks: 1 },
      { hour: '06', views: 5, clicks: 2 },
      { hour: '12', views: 15, clicks: 8 },
      { hour: '18', views: 23, clicks: 12 }
    ],
    timeline: [
      { timestamp: '2025-08-31T09:15:00Z', event: 'Link Created', icon: 'Plus' },
      { timestamp: '2025-08-31T09:18:00Z', event: 'First View', icon: 'Eye' },
      { timestamp: '2025-08-31T09:22:00Z', event: 'WhatsApp Share', icon: 'MessageCircle' },
      { timestamp: '2025-08-31T09:35:00Z', event: 'Payment Page Opened', icon: 'ExternalLink' },
      { timestamp: '2025-08-31T11:45:00Z', event: 'Payment Completed', icon: 'CheckCircle' }
    ]
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })?.format(amount);
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp)?.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-1000 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg shadow-floating max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
              <Icon name="BarChart3" size={20} color="var(--color-accent)" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-semibold text-foreground">Link Analytics</h2>
              <p className="text-sm text-muted-foreground">
                {link?.customer?.name} • {formatAmount(link?.amount)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <Select
              options={timeRangeOptions}
              value={timeRange}
              onChange={setTimeRange}
              className="w-40"
            />
            
            <Button
              variant="ghost"
              size="sm"
              iconName="X"
              onClick={onClose}
            />
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-muted/20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="Eye" size={16} color="var(--color-primary)" />
                <span className="text-sm font-medium text-muted-foreground">Views</span>
              </div>
              <div className="text-2xl font-data font-bold text-foreground">{analyticsData?.views}</div>
            </div>
            
            <div className="bg-muted/20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="MousePointer" size={16} color="var(--color-accent)" />
                <span className="text-sm font-medium text-muted-foreground">Clicks</span>
              </div>
              <div className="text-2xl font-data font-bold text-foreground">{analyticsData?.clicks}</div>
            </div>
            
            <div className="bg-muted/20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="CheckCircle" size={16} color="var(--color-success)" />
                <span className="text-sm font-medium text-muted-foreground">Conversions</span>
              </div>
              <div className="text-2xl font-data font-bold text-foreground">{analyticsData?.conversions}</div>
            </div>
            
            <div className="bg-muted/20 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="TrendingUp" size={16} color="var(--color-warning)" />
                <span className="text-sm font-medium text-muted-foreground">Conv. Rate</span>
              </div>
              <div className="text-2xl font-data font-bold text-foreground">{analyticsData?.conversionRate}%</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hourly Activity Chart */}
            <div className="bg-muted/10 rounded-lg p-4">
              <h3 className="text-lg font-heading font-medium text-foreground mb-4">Hourly Activity</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData?.hourlyActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis 
                      dataKey="hour" 
                      stroke="var(--color-muted-foreground)"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="var(--color-muted-foreground)"
                      fontSize={12}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'var(--color-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="views" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="clicks" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Device Breakdown */}
            <div className="bg-muted/10 rounded-lg p-4">
              <h3 className="text-lg font-heading font-medium text-foreground mb-4">Device Breakdown</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData?.deviceBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {analyticsData?.deviceBreakdown?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry?.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'var(--color-card)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-4 mt-4">
                {analyticsData?.deviceBreakdown?.map((device, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: device?.color }}
                    />
                    <span className="text-sm text-muted-foreground">
                      {device?.name} ({device?.value}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-muted/10 rounded-lg p-4">
            <h3 className="text-lg font-heading font-medium text-foreground mb-4">Activity Timeline</h3>
            <div className="space-y-4">
              {analyticsData?.timeline?.map((event, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    event?.event === 'Payment Completed' ? 'bg-success/10' :
                    event?.event === 'Link Created'? 'bg-primary/10' : 'bg-muted/20'
                  }`}>
                    <Icon 
                      name={event?.icon} 
                      size={14} 
                      color={
                        event?.event === 'Payment Completed' ? 'var(--color-success)' :
                        event?.event === 'Link Created' ? 'var(--color-primary)' :
                        'var(--color-muted-foreground)'
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{event?.event}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(event?.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/10 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="Clock" size={16} color="var(--color-warning)" />
                <span className="text-sm font-medium text-muted-foreground">Avg. Time to Payment</span>
              </div>
              <div className="text-xl font-data font-bold text-foreground">
                {analyticsData?.avgTimeToPayment}
              </div>
            </div>
            
            <div className="bg-muted/10 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="Share" size={16} color="var(--color-accent)" />
                <span className="text-sm font-medium text-muted-foreground">Most Shared Via</span>
              </div>
              <div className="text-xl font-data font-bold text-foreground">WhatsApp</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentLinkAnalytics;