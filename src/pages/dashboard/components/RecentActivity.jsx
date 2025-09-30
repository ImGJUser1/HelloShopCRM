import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import ActivityItem from './ActivityItem';
import Button from '../../../components/ui/Button';


const RecentActivity = ({ className = '' }) => {
  const [activities, setActivities] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Mock activity data
  const mockActivities = [
    {
      id: 1,
      customerName: "Priya Sharma",
      type: "payment_link",
      message: "Payment link for Silk Saree collection sent via Messaging Service",
      amount: 2499,
      status: "paid",
      timestamp: new Date(Date.now() - 300000) // 5 minutes ago
    },
    {
      id: 2,
      customerName: "Rajesh Kumar",
      type: "campaign",
      message: "New Arrivals campaign: Holiday Special Collection 2024",
      amount: null,
      status: "read",
      timestamp: new Date(Date.now() - 900000) // 15 minutes ago
    },
    {
      id: 3,
      customerName: "Anita Reddy",
      type: "receipt",
      message: "Digital receipt for Gold Earrings purchase",
      amount: 8500,
      status: "delivered",
      timestamp: new Date(Date.now() - 1800000) // 30 minutes ago
    },
    {
      id: 4,
      customerName: "Vikram Singh",
      type: "payment_link",
      message: "Payment reminder for pending order #HS2024-0892",
      amount: 1299,
      status: "sent",
      timestamp: new Date(Date.now() - 3600000) // 1 hour ago
    },
    {
      id: 5,
      customerName: "Meera Patel",
      type: "campaign",
      message: "Birthday special discount offer - 20% off on all items",
      amount: null,
      status: "failed",
      timestamp: new Date(Date.now() - 7200000) // 2 hours ago
    }
  ];

  useEffect(() => {
    // Simulate loading
    const loadActivities = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setActivities(mockActivities);
      setIsLoading(false);
    };

    loadActivities();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);

    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Add a new mock activity at the top
    const newActivity = {
      id: Date.now(),
      customerName: "New Customer",
      type: "payment_link",
      message: "Fresh payment link generated",
      amount: 1999,
      status: "sent",
      timestamp: new Date()
    };

    setActivities(prev => [newActivity, ...prev?.slice(0, 4)]);
    setIsRefreshing(false);
  };

  const getActivitySummary = () => {
    const today = new Date()?.toDateString();
    const todayActivities = activities?.filter(activity =>
      new Date(activity.timestamp)?.toDateString() === today
    );

    const paidToday = todayActivities?.filter(activity => activity?.status === 'paid' && activity?.amount)
      ?.reduce((sum, activity) => sum + activity?.amount, 0);

    return {
      total: todayActivities?.length,
      paid: paidToday
    };
  };

  const summary = getActivitySummary();


  if (isLoading) {
    return (
      <div className={`bg-card rounded-lg p-6 shadow-card ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-semibold text-foreground">Recent Activity</h2>
          <div className="w-6 h-6 bg-muted rounded animate-pulse" />
        </div>
        <div className="space-y-3">
          {[...Array(5)]?.map((_, index) => (
            <div key={index} className="flex items-start space-x-3 p-4 bg-muted/50 rounded-lg animate-pulse">
              <div className="w-10 h-10 bg-muted rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }


  return (
    <div className={`bg-card rounded-lg p-6 shadow-card ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-heading font-semibold text-foreground">Recent Activity</h2>
          <p className="text-sm text-muted-foreground">
            {summary?.total} activities today • ₹{summary?.paid?.toLocaleString('en-IN')}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          iconName="RefreshCw"
          loading={isRefreshing}
          onClick={handleRefresh}
          className="flex-shrink-0"
        >
          Refresh
        </Button>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {activities?.length > 0 ? (
          activities?.map((activity, index) => (
            <ActivityItem
              key={activity?.id}
              activity={activity}
              className="animate-scale"
              style={{ animationDelay: `${index * 100}ms` }}
            />
          ))
        ) : (
          <div className="text-center py-8">
            <Icon name="Activity" size={48} color="var(--color-muted-foreground)" className="mx-auto mb-3" />
            <p className="text-muted-foreground">No recent activity</p>
            <p className="text-sm text-muted-foreground mt-1">
              Activities will appear here as customers interact with your business
            </p>
          </div>
        )}
      </div>
      {activities?.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            iconName="ExternalLink"
            iconPosition="right"
            className="w-full"
          >
            View All Activities
          </Button>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
