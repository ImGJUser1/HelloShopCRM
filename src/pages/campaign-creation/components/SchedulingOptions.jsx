import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const SchedulingOptions = ({ schedulingData, onSchedulingChange, className = '' }) => {
  const [selectedOption, setSelectedOption] = useState(schedulingData?.type || 'now');

  const handleOptionChange = (type) => {
    setSelectedOption(type);
    onSchedulingChange({
      ...schedulingData,
      type
    });
  };

  const handleDateTimeChange = (field, value) => {
    onSchedulingChange({
      ...schedulingData,
      [field]: value
    });
  };

  const getMinDateTime = () => {
    const now = new Date();
    now?.setMinutes(now?.getMinutes() + 5); // Minimum 5 minutes from now
    return now?.toISOString()?.slice(0, 16);
  };

  const getOptimalTimes = () => {
    return [
      { time: '09:00', label: 'Morning (9:00 AM)', description: 'Good for business updates' },
      { time: '12:00', label: 'Lunch (12:00 PM)', description: 'High engagement time' },
      { time: '18:00', label: 'Evening (6:00 PM)', description: 'Peak shopping hours' },
      { time: '20:00', label: 'Night (8:00 PM)', description: 'Leisure browsing time' }
    ];
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return '';
    const date = new Date(dateTime);
    return date?.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata'
    });
  };

  return (
    <div className={`bg-card rounded-lg border border-border p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-heading font-semibold text-foreground">Schedule Campaign</h3>
        <div className="flex items-center space-x-2">
          <Icon name="Clock" size={18} color="var(--color-primary)" />
          <span className="text-sm text-muted-foreground font-caption">IST Timezone</span>
        </div>
      </div>
      {/* Scheduling Options */}
      <div className="space-y-3 mb-6">
        {/* Send Now */}
        <div
          className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
            selectedOption === 'now' ?'border-primary bg-primary/5' :'border-border hover:border-primary/50'
          }`}
          onClick={() => handleOptionChange('now')}
        >
          <div className="flex items-start space-x-3">
            <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center ${
              selectedOption === 'now' ? 'border-primary bg-primary' : 'border-border'
            }`}>
              {selectedOption === 'now' && (
                <div className="w-2 h-2 bg-white rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <Icon name="Zap" size={16} color="var(--color-success)" />
                <h4 className="font-body font-medium text-foreground">Send Now</h4>
              </div>
              <p className="text-sm text-muted-foreground font-caption">
                Campaign will be sent immediately to all selected customers
              </p>
            </div>
          </div>
        </div>

        {/* Schedule Later */}
        <div
          className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
            selectedOption === 'later' ?'border-primary bg-primary/5' :'border-border hover:border-primary/50'
          }`}
          onClick={() => handleOptionChange('later')}
        >
          <div className="flex items-start space-x-3">
            <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center ${
              selectedOption === 'later' ? 'border-primary bg-primary' : 'border-border'
            }`}>
              {selectedOption === 'later' && (
                <div className="w-2 h-2 bg-white rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <Icon name="Calendar" size={16} color="var(--color-accent)" />
                <h4 className="font-body font-medium text-foreground">Schedule for Later</h4>
              </div>
              <p className="text-sm text-muted-foreground font-caption">
                Choose a specific date and time to send the campaign
              </p>
            </div>
          </div>
        </div>

        {/* Recurring */}
        <div
          className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
            selectedOption === 'recurring' ?'border-primary bg-primary/5' :'border-border hover:border-primary/50'
          }`}
          onClick={() => handleOptionChange('recurring')}
        >
          <div className="flex items-start space-x-3">
            <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center ${
              selectedOption === 'recurring' ? 'border-primary bg-primary' : 'border-border'
            }`}>
              {selectedOption === 'recurring' && (
                <div className="w-2 h-2 bg-white rounded-full" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <Icon name="Repeat" size={16} color="var(--color-warning)" />
                <h4 className="font-body font-medium text-foreground">Recurring Campaign</h4>
                <span className="text-xs bg-warning/20 text-warning px-2 py-0.5 rounded-full font-caption">
                  Pro
                </span>
              </div>
              <p className="text-sm text-muted-foreground font-caption">
                Set up automatic recurring campaigns (weekly, monthly)
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Schedule Later Options */}
      {selectedOption === 'later' && (
        <div className="space-y-4 p-4 bg-muted/20 rounded-lg mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Date"
              type="date"
              value={schedulingData?.date || ''}
              onChange={(e) => handleDateTimeChange('date', e?.target?.value)}
              min={new Date()?.toISOString()?.split('T')?.[0]}
            />
            <Input
              label="Time"
              type="time"
              value={schedulingData?.time || ''}
              onChange={(e) => handleDateTimeChange('time', e?.target?.value)}
            />
          </div>

          {/* Optimal Times */}
          <div>
            <h5 className="text-sm font-body font-medium text-foreground mb-2">
              Suggested Times
            </h5>
            <div className="grid grid-cols-2 gap-2">
              {getOptimalTimes()?.map((optimal) => (
                <button
                  key={optimal?.time}
                  onClick={() => handleDateTimeChange('time', optimal?.time)}
                  className="text-left p-2 border border-border rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
                >
                  <div className="text-sm font-body font-medium text-foreground">
                    {optimal?.label}
                  </div>
                  <div className="text-xs text-muted-foreground font-caption">
                    {optimal?.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          {schedulingData?.date && schedulingData?.time && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <Icon name="Calendar" size={16} color="var(--color-primary)" />
                <span className="text-sm font-body font-medium text-foreground">
                  Scheduled for: {formatDateTime(`${schedulingData?.date}T${schedulingData?.time}`)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
      {/* Recurring Options */}
      {selectedOption === 'recurring' && (
        <div className="space-y-4 p-4 bg-muted/20 rounded-lg mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-body font-medium text-foreground mb-2">
                Frequency
              </label>
              <select
                value={schedulingData?.frequency || 'weekly'}
                onChange={(e) => handleDateTimeChange('frequency', e?.target?.value)}
                className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <Input
              label="Start Date"
              type="date"
              value={schedulingData?.startDate || ''}
              onChange={(e) => handleDateTimeChange('startDate', e?.target?.value)}
              min={new Date()?.toISOString()?.split('T')?.[0]}
            />
          </div>
        </div>
      )}
      {/* Cost Estimation */}
      <div className="bg-accent/5 border border-accent/20 rounded-lg p-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Icon name="IndianRupee" size={16} color="var(--color-accent)" />
            <span className="text-sm font-body font-medium text-foreground">
              Estimated Cost
            </span>
          </div>
          <span className="text-lg font-heading font-bold text-accent">
            ₹{selectedOption === 'now' ? '12.50' : selectedOption === 'later' ? '12.50' : '50.00'}
          </span>
        </div>
        <p className="text-xs text-muted-foreground font-caption mt-1">
          {selectedOption === 'recurring' ?'Per campaign cycle (monthly cost may vary)' :'One-time campaign cost based on recipient count'
          }
        </p>
      </div>
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          variant="outline"
          iconName="Save"
          iconPosition="left"
          className="flex-1"
        >
          Save as Draft
        </Button>
        <Button
          variant="default"
          iconName={selectedOption === 'now' ? 'Send' : 'Calendar'}
          iconPosition="left"
          className="flex-1"
        >
          {selectedOption === 'now' ? 'Send Now' : 'Schedule Campaign'}
        </Button>
      </div>
    </div>
  );
};

export default SchedulingOptions;