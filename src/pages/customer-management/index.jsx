import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import CustomerCard from './components/CustomerCard';
import CustomerFilters from './components/CustomerFilters';
import AddCustomerModal from './components/AddCustomerModal';
import BulkActionsToolbar from './components/BulkActionsToolbar';
import CSVImportModal from './components/CSVImportModal';
import EditCustomerModal from './components/EditCustomerModal';
import { useTranslation } from 'react-i18next';

const CustomerManagement = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [expandedCustomers, setExpandedCustomers] = useState([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isVoiceSearchActive, setIsVoiceSearchActive] = useState(false);
  const [filters, setFilters] = useState({
    tag: '',
    spending: '',
    dateFrom: '',
    dateTo: '',
    sort: 'name-asc',
  });

  // Customer data with credit fields integrated
  const [customers, setCustomers] = useState([
    {
      id: '1',
      name: 'Priya Sharma',
      phone: '+91 98765 43210',
      email: 'priya.sharma@email.com',
      tags: ['VIP', 'Regular'],
      totalSpent: 45000,
      lastPurchase: '2025-08-28T10:30:00Z',
      isOnline: true,
      avatar: 'https://randomuser.me/api/portraits/women/1.jpg',
      address: '123 MG Road, Bangalore',
      creditEnabled: true,
      creditLimit: 10000,
      creditLedger: [
        {
          id: 'cl1',
          date: '2025-08-01',
          amount: 5000,
          description: 'Grocery credit',
          isPaid: false,
        },
      ],
      purchaseHistory: [
        {
          id: 'p1',
          orderId: 'ORD001',
          date: '2025-08-28T10:30:00Z',
          items: ['Silk Saree', 'Matching Blouse'],
          amount: 8500,
          status: 'paid',
        },
        {
          id: 'p2',
          orderId: 'ORD002',
          date: '2025-08-25T14:15:00Z',
          items: ['Gold Earrings'],
          amount: 12000,
          status: 'paid',
        },
        {
          id: 'p3',
          orderId: 'ORD003',
          date: '2025-08-20T16:45:00Z',
          items: ['Designer Lehenga'],
          amount: 25000,
          status: 'paid',
        },
      ],
      lastMessage: {
        type: 'received',
        content: 'Thank you for the beautiful saree! When will you get new collection?',
        timestamp: '2025-08-29T09:15:00Z',
      },
    },
    {
      id: '2',
      name: 'Rajesh Kumar',
      phone: '+91 98765 43211',
      email: 'rajesh.kumar@email.com',
      tags: ['New'],
      totalSpent: 3500,
      lastPurchase: '2025-08-30T12:00:00Z',
      isOnline: false,
      avatar: 'https://randomuser.me/api/portraits/men/2.jpg',
      address: '456 Park Street, Delhi',
      creditEnabled: false,
      creditLimit: 0,
      creditLedger: [],
      purchaseHistory: [
        {
          id: 'p4',
          orderId: 'ORD004',
          date: '2025-08-30T12:00:00Z',
          items: ['Cotton Kurta', 'Pajama Set'],
          amount: 3500,
          status: 'pending',
        },
      ],
      lastMessage: {
        type: 'sent',
        content: 'Hi Rajesh! Your order is ready for pickup. Please visit our store.',
        timestamp: '2025-08-30T13:30:00Z',
      },
    },
    {
      id: '3',
      name: 'Anita Singh',
      phone: '+91 98765 43212',
      email: 'anita.singh@email.com',
      tags: ['Regular'],
      totalSpent: 18500,
      lastPurchase: '2025-08-26T15:30:00Z',
      isOnline: true,
      avatar: 'https://randomuser.me/api/portraits/women/3.jpg',
      address: '789 Brigade Road, Mumbai',
      creditEnabled: false,
      creditLimit: 0,
      creditLedger: [],
      purchaseHistory: [
        {
          id: 'p5',
          orderId: 'ORD005',
          date: '2025-08-26T15:30:00Z',
          items: ['Silver Necklace', 'Matching Bangles'],
          amount: 7500,
          status: 'paid',
        },
        {
          id: 'p6',
          orderId: 'ORD006',
          date: '2025-08-22T11:00:00Z',
          items: ['Embroidered Dupatta'],
          amount: 2500,
          status: 'paid',
        },
      ],
      lastMessage: {
        type: 'received',
        content: 'Do you have matching earrings for the necklace I bought?',
        timestamp: '2025-08-27T10:20:00Z',
      },
    },
    {
      id: '4',
      name: 'Vikram Patel',
      phone: '+91 98765 43213',
      email: 'vikram.patel@email.com',
      tags: ['VIP', 'Wholesale'],
      totalSpent: 125000,
      lastPurchase: '2025-08-29T09:45:00Z',
      isOnline: false,
      avatar: 'https://randomuser.me/api/portraits/men/4.jpg',
      address: '321 Commercial Street, Ahmedabad',
      creditEnabled: true,
      creditLimit: 50000,
      creditLedger: [],
      purchaseHistory: [
        {
          id: 'p7',
          orderId: 'ORD007',
          date: '2025-08-29T09:45:00Z',
          items: ['Bulk Saree Order (50 pieces)'],
          amount: 75000,
          status: 'paid',
        },
        {
          id: 'p8',
          orderId: 'ORD008',
          date: '2025-08-15T14:20:00Z',
          items: ['Designer Collection (25 pieces)'],
          amount: 50000,
          status: 'paid',
        },
      ],
      lastMessage: {
        type: 'sent',
        content: 'Your wholesale order has been dispatched. Tracking ID: TRK123456',
        timestamp: '2025-08-29T16:00:00Z',
      },
    },
    {
      id: '5',
      name: 'Meera Reddy',
      phone: '+91 98765 43214',
      email: 'meera.reddy@email.com',
      tags: ['Regular'],
      totalSpent: 12500,
      lastPurchase: '2025-08-24T13:15:00Z',
      isOnline: true,
      avatar: 'https://randomuser.me/api/portraits/women/5.jpg',
      address: '654 Tank Bund Road, Hyderabad',
      creditEnabled: false,
      creditLimit: 0,
      creditLedger: [],
      purchaseHistory: [
        {
          id: 'p9',
          orderId: 'ORD009',
          date: '2025-08-24T13:15:00Z',
          items: ['Handloom Saree', 'Traditional Blouse'],
          amount: 6500,
          status: 'paid',
        },
        {
          id: 'p10',
          orderId: 'ORD010',
          date: '2025-08-18T10:30:00Z',
          items: ['Silk Scarf', 'Clutch Bag'],
          amount: 4000,
          status: 'paid',
        },
      ],
      lastMessage: {
        type: 'received',
        content: 'The handloom saree is gorgeous! Do you have more in different colors?',
        timestamp: '2025-08-25T08:45:00Z',
      },
    },
  ]);

  // Add credit entry handler
  const handleAddCreditEntry = (customerId, entry) => {
    setCustomers(prevCustomers =>
      prevCustomers.map(c => {
        if (c.id === customerId) {
          const updatedLedger = c.creditLedger ? [...c.creditLedger, entry] : [entry];
          return {
            ...c,
            creditLedger: updatedLedger,
          };
        }
        return c;
      })
    );
  };

  // Edit customer handler
  const handleEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setIsEditModalOpen(true);
  };

  // Update customer handler
  const handleUpdateCustomer = (updated) => {
    setCustomers(prev =>
      prev.map(c => (c.id === updated.id ? { ...c, ...updated } : c))
    );
    setIsEditModalOpen(false);
  };

  // Filter and search customers
  const filteredCustomers = useMemo(() => {
    let filtered = customers.filter(customer => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          customer.name.toLowerCase().includes(query) ||
          customer.phone.includes(query) ||
          customer.email.toLowerCase().includes(query) ||
          customer.tags.some(tag => tag.toLowerCase().includes(query));
        
        if (!matchesSearch) return false;
      }

      // Tag filter
      if (filters.tag) {
        if (!customer.tags.some(tag => tag.toLowerCase() === filters.tag.toLowerCase())) {
          return false;
        }
      }

      // Spending filter
      if (filters.spending) {
        const [min, max] = filters.spending.split('-').map(v => v.replace('+', ''));
        const minAmount = parseInt(min) || 0;
        const maxAmount = max ? parseInt(max) : Infinity;
        
        if (customer.totalSpent < minAmount || customer.totalSpent > maxAmount) {
          return false;
        }
      }

      // Date range filter
      if (filters.dateFrom || filters.dateTo) {
        const purchaseDate = new Date(customer.lastPurchase);
        if (filters.dateFrom && purchaseDate < new Date(filters.dateFrom)) return false;
        if (filters.dateTo && purchaseDate > new Date(filters.dateTo)) return false;
      }

      return true;
    });

    // Sort customers
    filtered.sort((a, b) => {
      switch (filters.sort) {
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'spent-desc':
          return b.totalSpent - a.totalSpent;
        case 'spent-asc':
          return a.totalSpent - b.totalSpent;
        case 'recent':
          return new Date(b.lastPurchase) - new Date(a.lastPurchase);
        case 'oldest':
          return new Date(a.lastPurchase) - new Date(b.lastPurchase);
        default:
          return 0;
      }
    });

    return filtered;
  }, [customers, searchQuery, filters]);

  // Voice search functionality
  const handleVoiceSearch = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      setIsVoiceSearchActive(true);

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsVoiceSearchActive(false);
      };

      recognition.onerror = () => {
        setIsVoiceSearchActive(false);
      };

      recognition.onend = () => {
        setIsVoiceSearchActive(false);
      };

      recognition.start();
    }
  };

  // Customer selection handlers
  const handleSelectCustomer = (customerId) => {
    setSelectedCustomers(prev =>
      prev.includes(customerId)
        ? prev.filter(id => id !== customerId)
        : [...prev, customerId]
    );
  };

  const handleSelectAll = () => {
    if (selectedCustomers.length === filteredCustomers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(filteredCustomers.map(c => c.id));
    }
  };

  const handleClearSelection = () => {
    setSelectedCustomers([]);
  };

  // Customer expansion handlers
  const handleToggleExpand = (customerId) => {
    setExpandedCustomers(prev =>
      prev.includes(customerId)
        ? prev.filter(id => id !== customerId)
        : [...prev, customerId]
    );
  };

  // Customer actions
  const handleCall = (customer) => {
    window.open(`tel:${customer.phone}`, '_self');
  };

  const handleMessage = (customer) => {
    const message = encodeURIComponent(`Hello ${customer.name}, this is from HelloShop CRM. How can we help you today?`);
    window.open(`https://wa.me/${customer.phone.replace(/\D/g, '')}?text=${message}`, '_blank');
  };

  const handleCreatePaymentLink = (customer) => {
    navigate('/payment-links', { state: { customerId: customer.id, customerName: customer.name } });
  };

  // Add customer handler
  const handleAddCustomer = async (newCustomer) => {
    setCustomers(prev => [newCustomer, ...prev]);
  };

  // Import customers handler
  const handleImportCustomers = async (importedCustomers) => {
    setCustomers(prev => [...importedCustomers, ...prev]);
  };

  // Bulk actions
  const handleExportCSV = async () => {
    const selectedData = customers.filter(c => selectedCustomers.includes(c.id));
    const csvContent = [
      ['Name', 'Phone', 'Email', 'Tags', 'Total Spent', 'Last Purchase', 'Credit Enabled', 'Credit Limit'].join(','),
      ...selectedData.map(customer => [
        customer.name,
        customer.phone,
        customer.email,
        customer.tags.join(';'),
        customer.totalSpent,
        new Date(customer.lastPurchase).toLocaleDateString('en-IN'),
        customer.creditEnabled ? 'Yes' : 'No',
        customer.creditLimit
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleCreateCampaign = () => {
    navigate('/campaign-creation', { state: { selectedCustomers } });
  };

  const handleDeleteSelected = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedCustomers.length} customer(s)?`)) {
      setCustomers(prev => prev.filter(c => !selectedCustomers.includes(c.id)));
      setSelectedCustomers([]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Global Header */}
      <GlobalHeader 
        searchEnabled={true}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      />
      {/* Main Content */}
      <div className="pt-14 pb-20 lg:pb-6 lg:pl-60">
        <div className="p-4 lg:p-6">
          {/* Breadcrumb */}
          <NavigationBreadcrumb />

          {/* Page Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-heading font-bold text-foreground">
                Customer Management
              </h1>
              <p className="text-muted-foreground mt-1">
                Manage your customers and their purchase history
              </p>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => setIsImportModalOpen(true)}
                iconName="Upload"
                iconPosition="left"
                className="shadow-card hover:shadow-floating"
              >
                Import CSV
              </Button>
              <Button
                variant="default"
                onClick={() => setIsAddModalOpen(true)}
                iconName="UserPlus"
                iconPosition="left"
              >
                Add Customer
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center space-x-3 mb-6">
            {/* Mobile Search */}
            <div className="flex-1 lg:hidden relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Icon name="Search" size={16} color="var(--color-muted-foreground)" />
              </div>
              <Input
                type="search"
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-12"
              />
              <button
                onClick={handleVoiceSearch}
                className={`absolute inset-y-0 right-0 pr-3 flex items-center ${
                  isVoiceSearchActive ? 'text-primary animate-pulse' : 'text-muted-foreground'
                }`}
              >
                <Icon name="Mic" size={16} color="currentColor" />
              </button>
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setIsFiltersOpen(true)}
              iconName="Filter"
              iconPosition="left"
              className="lg:hidden"
            >
              Filters
            </Button>

            {/* Select All */}
            <Button
              variant="outline"
              onClick={handleSelectAll}
              iconName={selectedCustomers.length === filteredCustomers.length ? "CheckSquare" : "Square"}
              size="sm"
              className="hidden sm:flex"
            >
              {selectedCustomers.length === filteredCustomers.length ? 'Deselect' : 'Select'} All
            </Button>
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {filteredCustomers.length} of {customers.length} customers
              {selectedCustomers.length > 0 && (
                <span className="ml-2 text-primary font-medium">
                  • {selectedCustomers.length} selected
                </span>
              )}
            </p>

            {/* Mobile Actions */}
            <div className="lg:hidden flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsImportModalOpen(true)}
                iconName="Upload"
              />
              <Button
                variant="default"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
                iconName="Plus"
              />
            </div>
          </div>

          {/* Desktop Layout */}
          <div className="lg:grid lg:grid-cols-12 lg:gap-6">
            {/* Desktop Filters Sidebar */}
            <div className="hidden lg:block lg:col-span-3">
              <CustomerFilters
                isOpen={true}
                onClose={() => {}}
                filters={filters}
                onFiltersChange={setFilters}
                onClearFilters={() => setFilters({
                  tag: '',
                  spending: '',
                  dateFrom: '',
                  dateTo: '',
                  sort: 'name-asc',
                })}
              />
            </div>

            {/* Customer List */}
            <div className="lg:col-span-9">
              {filteredCustomers.length === 0 ? (
                <div className="text-center py-12">
                  <Icon name="Users" size={48} color="var(--color-muted-foreground)" className="mx-auto mb-4" />
                  <h3 className="text-lg font-heading font-medium text-foreground mb-2">
                    No customers found
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery || Object.values(filters).some(f => f && f !== 'name-asc')
                      ? 'Try adjusting your search or filters'
                      : 'Get started by adding your first customer'}
                  </p>
                  <Button
                    variant="default"
                    onClick={() => setIsAddModalOpen(true)}
                    iconName="UserPlus"
                    iconPosition="left"
                  >
                    Add Customer
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredCustomers.map((customer) => (
                    <CustomerCard
                      key={customer.id}
                      customer={customer}
                      isSelected={selectedCustomers.includes(customer.id)}
                      onSelect={handleSelectCustomer}
                      isExpanded={expandedCustomers.includes(customer.id)}
                      onToggleExpand={handleToggleExpand}
                      onCall={handleCall}
                      onMessage={handleMessage}
                      onCreatePaymentLink={handleCreatePaymentLink}
                      onAddCreditEntry={(entry) => handleAddCreditEntry(customer.id, entry)}
                      onEditCustomer={handleEditCustomer}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Panel */}
      <CustomerFilters
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={() => setFilters({
          tag: '',
          spending: '',
          dateFrom: '',
          dateTo: '',
          sort: 'name-asc',
        })}
      />

      {/* Add Customer Modal */}
      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddCustomer={handleAddCustomer}
      />

      {/* Edit Customer Modal */}
      <EditCustomerModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        customerData={editingCustomer}
        onUpdateCustomer={handleUpdateCustomer}
      />

      {/* CSV Import Modal */}
      <CSVImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportCustomers}
      />

      {/* Bulk Actions Toolbar */}
      <BulkActionsToolbar
        selectedCount={selectedCustomers.length}
        onExportCSV={handleExportCSV}
        onCreateCampaign={handleCreateCampaign}
        onDeleteSelected={handleDeleteSelected}
        onClearSelection={handleClearSelection}
      />

      {/* Bottom Navigation */}
      <BottomTabNavigation />

      {/* Quick Actions FAB */}
      <DashboardQuickActions />
    </div>
  );
};

export default CustomerManagement;