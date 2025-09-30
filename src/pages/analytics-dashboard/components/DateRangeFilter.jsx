import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const DateRangeFilter = ({ selectedRange, onRangeChange, customStartDate, customEndDate, onCustomDateChange }) => {
  const [showCustomRange, setShowCustomRange] = useState(selectedRange === 'custom');

  const dateRangeOptions = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' },
    { value: 'year', label: 'This Year' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const handleRangeChange = (value) => {
    setShowCustomRange(value === 'custom');
    onRangeChange(value);
  };

  const formatDateForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d?.toISOString()?.split('T')?.[0];
  };

  const handleCustomDateChange = (field, value) => {
    onCustomDateChange(field, value);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 shadow-card">
      <div className="flex items-center space-x-2 mb-4">
        <Icon name="Calendar" size={18} color="var(--color-primary)" strokeWidth={2} />
        <h3 className="text-sm font-heading font-medium text-foreground">
          Date Filter
        </h3>
      </div>
      <div className="space-y-4">
        <Select
          label="Select Time Period"
          options={dateRangeOptions}
          value={selectedRange}
          onChange={handleRangeChange}
          className="w-full"
        />

        {showCustomRange && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
            <Input
              label="Start Date"
              type="date"
              value={formatDateForInput(customStartDate)}
              onChange={(e) => handleCustomDateChange('start', e?.target?.value)}
              className="w-full"
            />
            <Input
              label="End Date"
              type="date"
              value={formatDateForInput(customEndDate)}
              onChange={(e) => handleCustomDateChange('end', e?.target?.value)}
              className="w-full"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default DateRangeFilter;