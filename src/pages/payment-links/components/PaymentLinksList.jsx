import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import PaymentLinkCard from './PaymentLinkCard';

const PaymentLinksList = ({ links = [], onShare, onRenew, onViewAnalytics }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' },
    { value: 'expired', label: 'Expired' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'amount-high', label: 'Amount: High to Low' },
    { value: 'amount-low', label: 'Amount: Low to High' }
  ];

  const filteredAndSortedLinks = React.useMemo(() => {
    let filtered = links?.filter(link => {
      const matchesSearch = link?.customer?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                           link?.customer?.phone?.includes(searchTerm) ||
                           link?.description?.toLowerCase()?.includes(searchTerm?.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || link?.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

    filtered?.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'amount-high':
          return b?.amount - a?.amount;
        case 'amount-low':
          return a?.amount - b?.amount;
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return filtered;
  }, [links, searchTerm, statusFilter, sortBy]);

  const getStatusCounts = () => {
    return {
      total: links?.length,
      pending: links?.filter(l => l?.status === 'pending')?.length,
      paid: links?.filter(l => l?.status === 'paid')?.length,
      expired: links?.filter(l => l?.status === 'expired')?.length
    };
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="bg-card rounded-lg shadow-card">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-heading font-semibold text-foreground">Payment Links</h2>
            <p className="text-sm text-muted-foreground">
              {filteredAndSortedLinks?.length} of {links?.length} links
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 px-2 py-1 bg-success/10 rounded-lg">
              <Icon name="CheckCircle" size={12} color="var(--color-success)" />
              <span className="text-xs font-medium text-success">{statusCounts?.paid}</span>
            </div>
            <div className="flex items-center space-x-1 px-2 py-1 bg-warning/10 rounded-lg">
              <Icon name="Clock" size={12} color="var(--color-warning)" />
              <span className="text-xs font-medium text-warning">{statusCounts?.pending}</span>
            </div>
            <div className="flex items-center space-x-1 px-2 py-1 bg-error/10 rounded-lg">
              <Icon name="XCircle" size={12} color="var(--color-error)" />
              <span className="text-xs font-medium text-error">{statusCounts?.expired}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            type="search"
            placeholder="Search by customer, phone, or item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e?.target?.value)}
            className="md:col-span-1"
          />
          
          <Select
            placeholder="Filter by status"
            options={statusOptions}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          
          <Select
            placeholder="Sort by"
            options={sortOptions}
            value={sortBy}
            onChange={setSortBy}
          />
        </div>
      </div>
      <div className="p-6">
        {filteredAndSortedLinks?.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon name="Link" size={24} color="var(--color-muted-foreground)" />
            </div>
            <h3 className="text-lg font-heading font-medium text-foreground mb-2">
              {links?.length === 0 ? 'No Payment Links' : 'No Links Found'}
            </h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              {links?.length === 0 
                ? 'Create your first payment link to start receiving payments from customers.' :'Try adjusting your search or filter criteria to find the links you\'re looking for.'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAndSortedLinks?.map((link) => (
              <PaymentLinkCard
                key={link?.id}
                link={link}
                onShare={onShare}
                onRenew={onRenew}
                onViewAnalytics={onViewAnalytics}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentLinksList;