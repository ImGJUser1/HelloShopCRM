import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';

const StatusIndicator = ({ className = '' }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [lastSync, setLastSync] = useState(new Date());

  useEffect(() => {
    // Simulate connection status check
    const checkConnection = () => {
      const isConnected = navigator.onLine;
      setIsOnline(isConnected);
      if (isConnected) {
        setLastSync(new Date());
      }
    };

    // Initial check
    checkConnection();

    // Listen for online/offline events
    window.addEventListener('online', checkConnection);
    window.addEventListener('offline', checkConnection);

    // Periodic sync check
    const syncInterval = setInterval(() => {
      if (navigator.onLine) {
        setLastSync(new Date());
      }
    }, 30000); // Every 30 seconds

    return () => {
      window.removeEventListener('online', checkConnection);
      window.removeEventListener('offline', checkConnection);
      clearInterval(syncInterval);
    };
  }, []);

  const formatLastSync = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    return date?.toLocaleDateString('en-US');
  };

  return (
    <div className={`flex items-center justify-between bg-card rounded-lg p-4 shadow-card ${className}`}>
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-success' : 'bg-error'} ${isOnline ? 'animate-pulse' : ''}`} />
          {isOnline && (
            <div className="absolute inset-0 w-3 h-3 bg-success rounded-full animate-ping opacity-75" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {isOnline ? 'Messaging Service Connected' : 'Connection Lost'}
          </p>
          <p className="text-xs text-muted-foreground">
            Last sync: {formatLastSync(lastSync)}
          </p>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <Icon 
          name={isOnline ? 'Wifi' : 'WifiOff'} 
          size={16} 
          color={isOnline ? 'var(--color-success)' : 'var(--color-error)'} 
        />
        {isOnline && (
          <div className="flex space-x-1">
            <div className="w-1 h-3 bg-success rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-3 bg-success rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-3 bg-success rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatusIndicator;