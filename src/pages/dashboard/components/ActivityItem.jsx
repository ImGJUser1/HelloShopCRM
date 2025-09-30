import React from 'react';
import Icon from '../../../components/AppIcon';

const ActivityItem = ({ activity, className = '' }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent':
        return { name: 'Send', color: 'var(--color-accent)' };
      case 'delivered':
        return { name: 'Check', color: 'var(--color-warning)' };
      case 'read':
        return { name: 'CheckCheck', color: 'var(--color-accent)' };
      case 'paid':
        return { name: 'CheckCircle', color: 'var(--color-success)' };
      case 'failed':
        return { name: 'XCircle', color: 'var(--color-error)' };
      default:
        return { name: 'Clock', color: 'var(--color-muted-foreground)' };
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      sent: { bg: 'bg-accent/10', text: 'text-accent', label: 'Sent' },
      delivered: { bg: 'bg-warning/10', text: 'text-warning', label: 'Delivered' },
      read: { bg: 'bg-accent/10', text: 'text-accent', label: 'Read' },
      paid: { bg: 'bg-success/10', text: 'text-success', label: 'Paid' },
      failed: { bg: 'bg-error/10', text: 'text-error', label: 'Failed' },
      pending: { bg: 'bg-muted', text: 'text-muted-foreground', label: 'Pending' }
    };

    const config = statusConfig?.[status] || statusConfig?.pending;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config?.bg} ${config?.text}`}>
        {config?.label}
      </span>
    );
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - activityTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    return activityTime?.toLocaleDateString('en-US', { 
      day: '2-digit', 
      month: 'short' 
    });
  };

  const statusIcon = getStatusIcon(activity?.status);

  return (
    <div className={`flex items-start space-x-3 p-4 bg-card rounded-lg shadow-card hover:shadow-floating transition-all duration-200 ${className}`}>
      <div className="flex-shrink-0">
        <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
          <Icon 
            name={statusIcon?.name} 
            size={16} 
            color={statusIcon?.color} 
            strokeWidth={2}
          />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground truncate">
              {activity?.customerName}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {activity?.type === 'payment_link' ? 'Payment Request' : 
               activity?.type === 'campaign' ? 'Campaign Message' : 
               activity?.type === 'receipt' ? 'Receipt' : 'Activity'}
            </p>
          </div>
          <div className="flex flex-col items-end space-y-1">
            <span className="text-xs text-muted-foreground">
              {formatTime(activity?.timestamp)}
            </span>
            {getStatusBadge(activity?.status)}
          </div>
        </div>
        
        <div className="mt-2">
          <p className="text-sm text-foreground line-clamp-2">
            {activity?.message}
          </p>
          {activity?.amount && (
          <p className="text-sm font-medium text-primary mt-1">
          ₹{activity?.amount?.toLocaleString('en-IN')}
         </p>

          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityItem;