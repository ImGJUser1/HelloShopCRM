import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import { Checkbox } from '../../../components/ui/Checkbox';

const CustomerSegmentation = ({ selectedSegments, onSegmentChange, className = '' }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const segments = [
    {
      id: 'all',
      name: 'All Customers',
      description: 'Send to all customers in your database',
      count: 247,
      icon: 'Users',
      color: 'primary'
    },
    {
      id: 'vip',
      name: 'VIP Customers',
      description: 'High-value customers with purchases &gt; ₹10,000',
      count: 23,
      icon: 'Crown',
      color: 'warning'
    },
    {
      id: 'regular',
      name: 'Regular Customers',
      description: 'Customers with 2+ purchases in last 6 months',
      count: 156,
      icon: 'UserCheck',
      color: 'success'
    },
    {
      id: 'new',
      name: 'New Customers',
      description: 'Customers added in the last 30 days',
      count: 34,
      icon: 'UserPlus',
      color: 'accent'
    },
    {
      id: 'inactive',
      name: 'Inactive Customers',
      description: 'No purchases in the last 3 months',
      count: 68,
      icon: 'UserMinus',
      color: 'secondary'
    },
    {
      id: 'birthday',
      name: 'Birthday This Month',
      description: 'Customers celebrating birthdays this month',
      count: 12,
      icon: 'Cake',
      color: 'accent'
    }
  ];

  const customTags = [
    { id: 'saree-lovers', name: 'Saree Lovers', count: 89 },
    { id: 'jewelry-buyers', name: 'Jewelry Buyers', count: 45 },
    { id: 'festival-shoppers', name: 'Festival Shoppers', count: 67 },
    { id: 'bulk-buyers', name: 'Bulk Buyers', count: 28 }
  ];

  const handleSegmentToggle = (segmentId) => {
    const newSegments = selectedSegments?.includes(segmentId)
      ? selectedSegments?.filter(id => id !== segmentId)
      : [...selectedSegments, segmentId];
    
    onSegmentChange(newSegments);
  };

  const getTotalRecipients = () => {
    if (selectedSegments?.includes('all')) return 247;
    
    return selectedSegments?.reduce((total, segmentId) => {
      const segment = segments?.find(s => s?.id === segmentId);
      const tag = customTags?.find(t => t?.id === segmentId);
      return total + (segment?.count || tag?.count || 0);
    }, 0);
  };

  const filteredSegments = segments?.filter(segment =>
    segment?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    segment?.description?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  );

  const filteredTags = customTags?.filter(tag =>
    tag?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  );

  return (
    <div className={`bg-card rounded-lg border border-border p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-heading font-semibold text-foreground">Target Audience</h3>
        <div className="flex items-center space-x-2">
          <Icon name="Target" size={18} color="var(--color-primary)" />
          <span className="text-sm font-body font-medium text-primary">
            {getTotalRecipients()} recipients
          </span>
        </div>
      </div>
      {/* Search */}
      <div className="relative mb-4">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon name="Search" size={16} color="var(--color-muted-foreground)" />
        </div>
        <input
          type="text"
          placeholder="Search customer segments..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e?.target?.value)}
          className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
        />
      </div>
      {/* Recipient Count Summary */}
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Icon name="Send" size={16} color="var(--color-primary)" />
            <span className="text-sm font-body font-medium text-foreground">
              Campaign will reach
            </span>
          </div>
          <span className="text-lg font-heading font-bold text-primary">
            {getTotalRecipients()} customers
          </span>
        </div>
        <p className="text-xs text-muted-foreground font-caption mt-1">
          Estimated delivery cost: ₹{(getTotalRecipients() * 0.25)?.toFixed(2)}
        </p>
      </div>
      {/* Main Segments */}
      <div className="space-y-3 mb-6">
        <h4 className="text-sm font-body font-medium text-foreground">Customer Segments</h4>
        {filteredSegments?.map((segment) => (
          <div
            key={segment?.id}
            className={`border rounded-lg p-3 transition-all duration-200 cursor-pointer ${
              selectedSegments?.includes(segment?.id)
                ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50'
            }`}
            onClick={() => handleSegmentToggle(segment?.id)}
          >
            <div className="flex items-start space-x-3">
              <Checkbox
                checked={selectedSegments?.includes(segment?.id)}
                onChange={() => handleSegmentToggle(segment?.id)}
                className="mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <Icon 
                    name={segment?.icon} 
                    size={16} 
                    color={`var(--color-${segment?.color})`} 
                  />
                  <h5 className="font-body font-medium text-foreground">
                    {segment?.name}
                  </h5>
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-data">
                    {segment?.count}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground font-caption">
                  {segment?.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Custom Tags */}
      <div className="space-y-3">
        <h4 className="text-sm font-body font-medium text-foreground">Custom Tags</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {filteredTags?.map((tag) => (
            <div
              key={tag?.id}
              className={`border rounded-lg p-2 transition-all duration-200 cursor-pointer ${
                selectedSegments?.includes(tag?.id)
                  ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50'
              }`}
              onClick={() => handleSegmentToggle(tag?.id)}
            >
              <div className="flex items-center space-x-2">
                <Checkbox
                  checked={selectedSegments?.includes(tag?.id)}
                  onChange={() => handleSegmentToggle(tag?.id)}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-body font-medium text-foreground truncate">
                      {tag?.name}
                    </span>
                    <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-data">
                      {tag?.count}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Quick Actions */}
      <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t border-border">
        <button
          onClick={() => onSegmentChange(['all'])}
          className="flex-1 px-3 py-2 text-sm font-body border border-border rounded-lg hover:bg-muted transition-colors duration-200"
        >
          Select All
        </button>
        <button
          onClick={() => onSegmentChange([])}
          className="flex-1 px-3 py-2 text-sm font-body border border-border rounded-lg hover:bg-muted transition-colors duration-200"
        >
          Clear Selection
        </button>
      </div>
    </div>
  );
};

export default CustomerSegmentation;