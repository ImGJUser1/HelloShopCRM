import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const CustomerFilters = ({ isOpen, onClose, filters, onFiltersChange, onClearFilters }) => {
  const [localFilters, setLocalFilters] = useState(filters);

  const tagOptions = [
    { value: '', label: 'All Tags' },
    { value: 'vip', label: 'VIP' },
    { value: 'regular', label: 'Regular' },
    { value: 'new', label: 'New' },
  ];

  const spendingOptions = [
    { value: '', label: 'Any Amount' },
    { value: '0-1000', label: '₹0 - ₹1,000' },
    { value: '1000-5000', label: '₹1,000 - ₹5,000' },
    { value: '5000-10000', label: '₹5,000 - ₹10,000' },
    { value: '10000+', label: '₹10,000+' },
  ];

  const sortOptions = [
    { value: 'name-asc', label: 'Name (A-Z)' },
    { value: 'name-desc', label: 'Name (Z-A)' },
    { value: 'spent-desc', label: 'Highest Spender' },
    { value: 'spent-asc', label: 'Lowest Spender' },
    { value: 'recent', label: 'Recent Purchase' },
    { value: 'oldest', label: 'Oldest Purchase' },
  ];

  const handleFilterChange = (key, value) => {
    const updatedFilters = { ...localFilters, [key]: value };
    setLocalFilters(updatedFilters);
  };

  const handleApplyFilters = () => {
    onFiltersChange(localFilters);
    onClose();
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      tag: '',
      spending: '',
      dateFrom: '',
      dateTo: '',
      sort: 'name-asc',
    };
    setLocalFilters(clearedFilters);
    onClearFilters();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Overlay */}
      <div className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-999" onClick={onClose} />
      {/* Filter Panel */}
      <div className={`fixed lg:static inset-y-0 right-0 w-80 lg:w-full bg-card border-l lg:border-l-0 lg:border border-border z-1000 lg:z-auto transform transition-transform duration-300 lg:transform-none ${
        isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
      }`}>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="font-heading font-semibold text-foreground">Filters</h3>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors duration-200"
            >
              <Icon name="X" size={20} color="var(--color-muted-foreground)" />
            </button>
          </div>

          {/* Filter Content */}
          <div className="flex-1 p-4 space-y-6 overflow-y-auto">
            {/* Customer Tags */}
            <div>
              <Select
                label="Customer Tag"
                options={tagOptions}
                value={localFilters?.tag}
                onChange={(value) => handleFilterChange('tag', value)}
                placeholder="Select tag"
              />
            </div>

            {/* Spending Range */}
            <div>
              <Select
                label="Spending Range"
                options={spendingOptions}
                value={localFilters?.spending}
                onChange={(value) => handleFilterChange('spending', value)}
                placeholder="Select range"
              />
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Purchase Date Range
              </label>
              <div className="space-y-3">
                <Input
                  type="date"
                  label="From Date"
                  value={localFilters?.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e?.target?.value)}
                />
                <Input
                  type="date"
                  label="To Date"
                  value={localFilters?.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e?.target?.value)}
                />
              </div>
            </div>

            {/* Sort Options */}
            <div>
              <Select
                label="Sort By"
                options={sortOptions}
                value={localFilters?.sort}
                onChange={(value) => handleFilterChange('sort', value)}
                placeholder="Select sorting"
              />
            </div>

            {/* Active Filters Count */}
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active Filters</span>
                <span className="text-sm font-medium text-primary">
                  {Object.values(localFilters)?.filter(value => value && value !== 'name-asc')?.length}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 border-t border-border space-y-3">
            <Button
              variant="default"
              fullWidth
              onClick={handleApplyFilters}
              iconName="Filter"
              iconPosition="left"
            >
              Apply Filters
            </Button>
            <Button
              variant="outline"
              fullWidth
              onClick={handleClearFilters}
              iconName="RotateCcw"
              iconPosition="left"
            >
              Clear All
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CustomerFilters;