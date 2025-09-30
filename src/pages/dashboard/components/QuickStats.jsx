import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const QuickStats = ({ className = '' }) => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    todayPayments: 0,
    pendingLinks: 0,
    campaignsSent: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  // Mock stats data
  const mockStats = {
    totalCustomers: 247,
    todayPayments: 12450,
    pendingLinks: 8,
    campaignsSent: 156
  };

  useEffect(() => {
    // Simulate loading with animation
    const loadStats = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Animate numbers counting up
      const animateValue = (key, endValue) => {
        let startValue = 0;
        const duration = 1000;
        const increment = endValue / (duration / 16);
        
        const timer = setInterval(() => {
          startValue += increment;
          if (startValue >= endValue) {
            startValue = endValue;
            clearInterval(timer);
          }
          
          setStats(prev => ({
            ...prev,
            [key]: Math.floor(startValue)
          }));
        }, 16);
      };

      // Animate each stat
      Object.entries(mockStats)?.forEach(([key, value], index) => {
        setTimeout(() => animateValue(key, value), index * 200);
      });
      
      setIsLoading(false);
    };

    loadStats();
  }, []);

  const statItems = [
    {
      key: 'totalCustomers',
      label: 'Total Customers',
      value: stats?.totalCustomers,
      icon: 'Users',
      color: 'var(--color-primary)',
      bgColor: 'bg-primary/10'
    },
    {
  key: 'todayPayments',
  label: "Today's Collection",
  value: `₹${stats?.todayPayments?.toLocaleString('en-IN')}`,
  icon: 'RupeeSign',
  color: 'var(--color-success)',
  bgColor: 'bg-success/10'
},

    {
      key: 'pendingLinks',
      label: 'Pending Links',
      value: stats?.pendingLinks,
      icon: 'Link',
      color: 'var(--color-warning)',
      bgColor: 'bg-warning/10'
    },
    {
      key: 'campaignsSent',
      label: 'Campaigns Sent',
      value: stats?.campaignsSent,
      icon: 'Send',
      color: 'var(--color-accent)',
      bgColor: 'bg-accent/10'
    }
  ];

  if (isLoading) {
    return (
      <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
        {[...Array(4)]?.map((_, index) => (
          <div key={index} className="bg-card rounded-lg p-4 shadow-card">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-muted rounded-lg animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="h-6 bg-muted rounded animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {statItems?.map((item, index) => (
        <div 
          key={item?.key} 
          className="bg-card rounded-lg p-4 shadow-card hover:shadow-floating transition-all duration-300 animate-scale"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 ${item?.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
              <Icon 
                name={item?.icon} 
                size={20} 
                color={item?.color} 
                strokeWidth={2}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-caption truncate">
                {item?.label}
              </p>
              <p className="text-lg font-heading font-semibold text-foreground">
                {item?.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default QuickStats;