import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const DashboardQuickActions = ({ className = '' }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const quickActions = [
    {
      id: 'add-customer',
      label: 'Add Customer',
      icon: 'UserPlus',
      color: 'primary',
      action: () => {
        navigate('/customer-management');
      },
    },
    {
      id: 'create-payment',
      label: 'Payment Link',
      icon: 'Link',
      color: 'accent',
      action: () => {
        navigate('/payment-links');
      },
    },
    {
      id: 'send-campaign',
      label: 'Send Campaign',
      icon: 'Send',
      color: 'secondary',
      action: () => {
        navigate('/campaign-creation');
      },
    },
    {
      id: 'view-analytics',
      label: 'View Reports',
      icon: 'TrendingUp',
      color: 'warning',
      action: () => {
        navigate('/analytics-dashboard');
      },
    },
  ];

  const toggleExpanded = () => setIsExpanded(!isExpanded);

  const handleActionClick = (action) => {
    action?.action();
    setIsExpanded(false);
  };

  return (
    <div className={`fixed bottom-24 right-4 z-998 ${className}`}>
      {/* Quick Action Items: vertical stack for all screens */}
      <div className={`mb-4 space-y-3 transition-all duration-300 ${
        isExpanded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}>
        {quickActions?.map((action, index) => (
          <div
            key={action?.id}
            className="transition-all duration-300"
            style={{ transitionDelay: isExpanded ? `${index * 50}ms` : '0ms' }}
          >
            <button
              onClick={() => handleActionClick(action)}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg shadow-floating backdrop-blur-sm transition-all duration-200 animate-scale ${
                action?.color === 'primary'
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                  : action?.color === 'accent'
                  ? 'bg-accent text-accent-foreground hover:bg-accent/90'
                  : action?.color === 'secondary'
                  ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90'
                  : action?.color === 'warning'
                  ? 'bg-warning text-warning-foreground hover:bg-warning/90'
                  : 'bg-card text-card-foreground hover:bg-muted'
              }`}
            >
              <Icon
                name={action?.icon}
                size={18}
                color="currentColor"
                strokeWidth={2}
              />
              <span className="text-sm font-body font-medium whitespace-nowrap">
                {action?.label}
              </span>
            </button>
          </div>
        ))}
      </div>
      {/* Main FAB Button */}
      <button
        onClick={toggleExpanded}
        className={`
          w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-floating flex items-center justify-center transition-all duration-300 animate-scale hover:bg-primary/90
          ${isExpanded ? 'rotate-45' : 'rotate-0'}
          fixed right-6 bottom-24 z-50
        `}
        aria-label="Quick Actions"
      >
        <Icon
          name="Plus"
          size={24}
          color="currentColor"
          strokeWidth={2.5}
        />
      </button>
      {isExpanded && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-xs -z-10"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </div>
  );
};

export default DashboardQuickActions;
