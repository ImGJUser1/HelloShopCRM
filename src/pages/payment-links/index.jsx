import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';
import PaymentLinkForm from './components/PaymentLinkForm';
import PaymentLinksList from './components/PaymentLinksList';
import BulkPaymentUpload from './components/BulkPaymentUpload';
import PaymentLinkAnalytics from './components/PaymentLinkAnalytics';
import Icon from '../../components/AppIcon';
import { useTranslation } from 'react-i18next';



const PaymentLinksPage = () => {
  const { t } = useTranslation(); 
  const [activeTab, setActiveTab] = useState('create');
  const [paymentLinks, setPaymentLinks] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAnalytics, setSelectedAnalytics] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  const [notification, setNotification] = useState(null);

  // Mock customers data
  const mockCustomers = [
    {
      id: '1',
      name: 'Priya Sharma',
      phone: '9876543210',
      email: 'priya.sharma@email.com',
      tags: ['VIP', 'Regular']
    },
    {
      id: '2',
      name: 'Rajesh Kumar',
      phone: '9876543211',
      email: 'rajesh.kumar@email.com',
      tags: ['New Customer']
    },
    {
      id: '3',
      name: 'Anita Patel',
      phone: '9876543212',
      email: 'anita.patel@email.com',
      tags: ['VIP', 'Bulk Buyer']
    },
    {
      id: '4',
      name: 'Suresh Reddy',
      phone: '9876543213',
      email: 'suresh.reddy@email.com',
      tags: ['Regular']
    },
    {
      id: '5',
      name: 'Meera Singh',
      phone: '9876543214',
      email: 'meera.singh@email.com',
      tags: ['Premium']
    }
  ];

  // Mock payment links data
  const mockPaymentLinks = [
    {
      id: 'pl_001',
      customer: mockCustomers?.[0],
      amount: 2500,
      description: 'Silk Saree - Red with Gold Border',
      status: 'paid',
      createdAt: '2025-08-31T08:30:00Z',
      expiresAt: '2025-08-31T08:35:00Z',
      paidAt: '2025-08-31T08:32:00Z',
      linkUrl: 'https://razorpay.me/helloshop/2500',
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    },
    {
      id: 'pl_002',
      customer: mockCustomers?.[1],
      amount: 1200,
      description: 'Cotton Kurta Set - Blue',
      status: 'pending',
      createdAt: '2025-08-31T09:15:00Z',
      expiresAt: '2025-08-31T09:20:00Z',
      linkUrl: 'https://razorpay.me/helloshop/1200',
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    },
    {
      id: 'pl_003',
      customer: mockCustomers?.[2],
      amount: 3500,
      description: 'Designer Lehenga - Pink',
      status: 'expired',
      createdAt: '2025-08-30T14:00:00Z',
      expiresAt: '2025-08-30T14:05:00Z',
      linkUrl: 'https://razorpay.me/helloshop/3500',
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    },
    {
      id: 'pl_004',
      customer: mockCustomers?.[3],
      amount: 800,
      description: 'Traditional Dhoti - White',
      status: 'pending',
      createdAt: '2025-08-31T09:40:00Z',
      expiresAt: '2025-08-31T09:45:00Z',
      linkUrl: 'https://razorpay.me/helloshop/800',
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    },
    {
      id: 'pl_005',
      customer: mockCustomers?.[4],
      amount: 4200,
      description: 'Bridal Saree Collection',
      status: 'pending',
      createdAt: '2025-08-31T09:30:00Z',
      expiresAt: '2025-08-31T09:35:00Z',
      linkUrl: 'https://razorpay.me/helloshop/4200',
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    }
  ];

  useEffect(() => {
    setCustomers(mockCustomers);
    setPaymentLinks(mockPaymentLinks);
  }, []);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const generatePaymentLink = (linkData) => {
    const linkId = `pl_${Date.now()}`;
    const linkUrl = `https://razorpay.me/helloshop/${linkData?.amount}`;
    const qrCode = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    
    return {
      id: linkId,
      customer: linkData?.customer,
      amount: linkData?.amount,
      description: linkData?.description,
      status: 'pending',
      createdAt: new Date()?.toISOString(),
      expiresAt: linkData?.expiresAt?.toISOString(),
      linkUrl,
      qrCode
    };
  };

  const handleCreateLink = async (linkData) => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newLink = generatePaymentLink(linkData);
      setPaymentLinks(prev => [newLink, ...prev]);
      
      showNotification(`Payment link created for ${linkData?.customer?.name}`, 'success');
      
      // Switch to links tab to show the created link
      setActiveTab('links');
    } catch (error) {
      showNotification('Failed to create payment link. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkCreate = async (bulkData) => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newLinks = bulkData?.map(data => {
        const customer = {
          id: `temp_${Date.now()}_${Math.random()}`,
          name: data?.name,
          phone: data?.phone,
          email: `${data?.name?.toLowerCase()?.replace(' ', '.')}@email.com`,
          tags: ['Bulk Import']
        };
        
        return generatePaymentLink({
          customer,
          amount: data?.amount,
          description: data?.description,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
        });
      });
      
      setPaymentLinks(prev => [...newLinks, ...prev]);
      showNotification(`${newLinks?.length} payment links created successfully`, 'success');
      
      // Switch to links tab
      setActiveTab('links');
    } catch (error) {
      showNotification('Failed to create bulk payment links. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShareLink = async (link, method) => {
    const message = `Hi ${link?.customer?.name},\n\nPlease pay ₹${link?.amount?.toLocaleString('en-IN')} for ${link?.description}.\n\nPayment Link: ${link?.linkUrl}\n\nThank you!\nHelloShop`;
    
    try {
      if (method === 'whatsapp') {
        const whatsappUrl = `https://wa.me/${link?.customer?.phone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
        showNotification('WhatsApp opened with payment link', 'success');
      } else if (method === 'copy') {
        await navigator.clipboard?.writeText(link?.linkUrl);
        showNotification('Payment link copied to clipboard', 'success');
      } else if (method === 'sms') {
        const smsUrl = `sms:${link?.customer?.phone}?body=${encodeURIComponent(message)}`;
        window.open(smsUrl);
        showNotification('SMS app opened with payment link', 'success');
      }
    } catch (error) {
      showNotification('Failed to share payment link', 'error');
    }
  };

  const handleRenewLink = async (link) => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const renewedLink = {
        ...link,
        id: `pl_${Date.now()}`,
        status: 'pending',
        createdAt: new Date()?.toISOString(),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)?.toISOString()
      };
      
      setPaymentLinks(prev => [renewedLink, ...prev?.filter(l => l?.id !== link?.id)]);
      showNotification('Payment link renewed successfully', 'success');
    } catch (error) {
      showNotification('Failed to renew payment link', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewAnalytics = (link) => {
    setSelectedAnalytics(link);
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
  };

  const tabOptions = [
    { id: 'create', label: 'Create Link', icon: 'Plus' },
    { id: 'links', label: 'Active Links', icon: 'Link' },
    { id: 'bulk', label: 'Bulk Upload', icon: 'Upload' }
  ];

  const filteredLinks = paymentLinks?.filter(link => {
    if (!searchValue) return true;
    return link?.customer?.name?.toLowerCase()?.includes(searchValue?.toLowerCase()) ||
           link?.customer?.phone?.includes(searchValue) ||
           link?.description?.toLowerCase()?.includes(searchValue?.toLowerCase());
  });

  return (
    <>
      <Helmet>
        <title>Payment Links - HelloShop CRM</title>
        <meta name="description" content="Create and manage payment links for seamless customer transactions" />
      </Helmet>
      <div className="min-h-screen bg-background">
        <GlobalHeader 
          searchEnabled={activeTab === 'links'}
          onSearchChange={handleSearchChange}
          searchValue={searchValue}
        />
        
        <div className="pt-14 pb-20 lg:pb-6 lg:pl-60">
          <div className="p-4 lg:p-6">
            <NavigationBreadcrumb />
            
            {/* Page Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-heading font-bold text-foreground">Payment Links</h1>
                <p className="text-muted-foreground">
                  Create and manage secure payment requests for your customers
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1 px-3 py-2 bg-success/10 rounded-lg">
                  <Icon name="CheckCircle" size={16} color="var(--color-success)" />
                  <span className="text-sm font-medium text-success">
                    {paymentLinks?.filter(l => l?.status === 'paid')?.length} Paid
                  </span>
                </div>
                <div className="flex items-center space-x-1 px-3 py-2 bg-warning/10 rounded-lg">
                  <Icon name="Clock" size={16} color="var(--color-warning)" />
                  <span className="text-sm font-medium text-warning">
                    {paymentLinks?.filter(l => l?.status === 'pending')?.length} Pending
                  </span>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center space-x-1 mb-6 bg-muted/20 p-1 rounded-lg w-fit">
              {tabOptions?.map((tab) => (
                <button
                  key={tab?.id}
                  onClick={() => setActiveTab(tab?.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                    activeTab === tab?.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <Icon 
                    name={tab?.icon} 
                    size={16} 
                    color="currentColor" 
                    strokeWidth={activeTab === tab?.id ? 2.5 : 2}
                  />
                  <span className="text-sm font-medium">{tab?.label}</span>
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {activeTab === 'create' && (
                <>
                  <div className="xl:col-span-5">
                    <PaymentLinkForm
                      onCreateLink={handleCreateLink}
                      customers={customers}
                      isLoading={isLoading}
                    />
                  </div>
                  <div className="xl:col-span-7">
                    <PaymentLinksList
                      links={filteredLinks?.slice(0, 6)}
                      onShare={handleShareLink}
                      onRenew={handleRenewLink}
                      onViewAnalytics={handleViewAnalytics}
                    />
                  </div>
                </>
              )}

              {activeTab === 'links' && (
                <div className="xl:col-span-12">
                  <PaymentLinksList
                    links={filteredLinks}
                    onShare={handleShareLink}
                    onRenew={handleRenewLink}
                    onViewAnalytics={handleViewAnalytics}
                  />
                </div>
              )}

              {activeTab === 'bulk' && (
                <>
                  <div className="xl:col-span-5">
                    <BulkPaymentUpload
                      onBulkCreate={handleBulkCreate}
                      isLoading={isLoading}
                    />
                  </div>
                  <div className="xl:col-span-7">
                    <PaymentLinksList
                      links={filteredLinks?.slice(0, 6)}
                      onShare={handleShareLink}
                      onRenew={handleRenewLink}
                      onViewAnalytics={handleViewAnalytics}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <BottomTabNavigation />
        <DashboardQuickActions />

        {/* Analytics Modal */}
        {selectedAnalytics && (
          <PaymentLinkAnalytics
            link={selectedAnalytics}
            onClose={() => setSelectedAnalytics(null)}
          />
        )}

        {/* Notification Toast */}
        {notification && (
          <div className={`fixed top-20 right-4 z-1001 px-4 py-3 rounded-lg shadow-floating backdrop-blur-sm transition-all duration-300 ${
            notification?.type === 'success' ?'bg-success text-success-foreground' :'bg-error text-error-foreground'
          }`}>
            <div className="flex items-center space-x-2">
              <Icon 
                name={notification?.type === 'success' ? 'CheckCircle' : 'AlertCircle'} 
                size={16} 
                color="currentColor" 
              />
              <span className="text-sm font-medium">{notification?.message}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default PaymentLinksPage;