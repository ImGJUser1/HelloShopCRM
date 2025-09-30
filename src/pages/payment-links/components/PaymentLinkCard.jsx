import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PaymentLinkCard = ({ link, onShare, onRenew, onViewAnalytics }) => {
  const [timeRemaining, setTimeRemaining] = useState(0);

  useEffect(() => {
    const calculateTimeRemaining = () => {
      const now = new Date();
      const expiry = new Date(link.expiresAt);
      const diff = Math.max(0, Math.floor((expiry - now) / 1000));
      setTimeRemaining(diff);
    };

    calculateTimeRemaining();
    const timer = setInterval(calculateTimeRemaining, 1000);

    return () => clearInterval(timer);
  }, [link?.expiresAt]);

  const formatTime = (seconds) => {
    if (seconds <= 0) return 'Expired';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}:${secs?.toString()?.padStart(2, '0')}`;
  };

  const getStatusColor = () => {
    switch (link?.status) {
      case 'paid':
        return 'text-success bg-success/10';
      case 'expired':
        return 'text-error bg-error/10';
      case 'pending':
        return timeRemaining > 0 ? 'text-warning bg-warning/10' : 'text-error bg-error/10';
      default:
        return 'text-muted-foreground bg-muted/10';
    }
  };

  const getStatusIcon = () => {
    switch (link?.status) {
      case 'paid':
        return 'CheckCircle';
      case 'expired':
        return 'XCircle';
      case 'pending':
        return timeRemaining > 0 ? 'Clock' : 'XCircle';
      default:
        return 'Circle';
    }
  };

  const handleShare = (method) => {
    onShare(link, method);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    })?.format(amount);
  };

  return (
    <div className="bg-card rounded-lg shadow-card p-4 border border-border hover:shadow-floating transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-semibold text-foreground truncate">
            {link?.customer?.name}
          </h3>
          <p className="text-sm text-muted-foreground">{link?.customer?.phone}</p>
        </div>
        
        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
          <Icon name={getStatusIcon()} size={12} color="currentColor" />
          <span className="capitalize">{link?.status}</span>
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Amount:</span>
          <span className="font-data font-semibold text-foreground">
            {formatAmount(link?.amount)}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Item:</span>
          <span className="text-sm text-foreground truncate max-w-32">
            {link?.description}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Expires:</span>
          <span className={`text-sm font-medium ${
            timeRemaining > 0 && timeRemaining < 300 ? 'text-warning' : 
            timeRemaining <= 0 ? 'text-error' : 'text-muted-foreground'
          }`}>
            {formatTime(timeRemaining)}
          </span>
        </div>
      </div>
      {link?.status === 'paid' && (
        <div className="mb-4 p-3 bg-success/5 border border-success/20 rounded-lg">
          <div className="flex items-center space-x-2">
            <Icon name="CheckCircle" size={16} color="var(--color-success)" />
            <span className="text-sm text-success font-medium">Payment Received</span>
          </div>
          <p className="text-xs text-success/80 mt-1">
            Paid on {new Date(link.paidAt)?.toLocaleDateString('en-IN')}
          </p>
        </div>
      )}
      <div className="flex items-center space-x-2">
        {link?.status === 'pending' && timeRemaining > 0 && (
          <>
            <Button
              variant="outline"
              size="sm"
              iconName="MessageCircle"
              onClick={() => handleShare('whatsapp')}
              className="flex-1"
            >
              WhatsApp
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              iconName="Copy"
              onClick={() => handleShare('copy')}
            >
              Copy
            </Button>
          </>
        )}
        
        {link?.status === 'expired' && (
          <Button
            variant="outline"
            size="sm"
            iconName="RefreshCw"
            onClick={() => onRenew(link)}
            className="flex-1"
          >
            Renew Link
          </Button>
        )}
        
        <Button
          variant="ghost"
          size="sm"
          iconName="BarChart3"
          onClick={() => onViewAnalytics(link)}
        >
          Analytics
        </Button>
      </div>
    </div>
  );
};

export default PaymentLinkCard;