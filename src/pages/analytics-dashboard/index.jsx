import React, { useState, useEffect } from 'react';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';
import MetricsCard from './components/MetricsCard';
import DateRangeFilter from './components/DateRangeFilter';
import MessageStatusChart from './components/MessageStatusChart';
import PaymentCompletionChart from './components/PaymentCompletionChart';
import RevenueChart from './components/RevenueChart';
import CustomerEngagementChart from './components/CustomerEngagementChart';
import ExportControls from './components/ExportControls';
import VoiceAnalyticsQuery from './components/VoiceAnalyticsQuery';
import LeadScoreChart from './components/LeadScoreChart';
import GSTReportChart from './components/GSTReportChart';
import TasksChart from './components/TasksChart';
import Icon from '../../components/AppIcon';
import { useTranslation } from 'react-i18next';

const AnalyticsDashboard = () => {
  const { t } = useTranslation();
  const [selectedRange, setSelectedRange] = useState('month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [searchValue, setSearchValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for saved language preference
    const savedLanguage = localStorage.getItem('helloshop_language') || 'en';
    setCurrentLanguage(savedLanguage);

    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleRangeChange = (range) => {
    setSelectedRange(range);
    if (range !== 'custom') {
      setCustomStartDate('');
      setCustomEndDate('');
    }
  };

  const handleCustomDateChange = (field, value) => {
    if (field === 'start') {
      setCustomStartDate(value);
    } else {
      setCustomEndDate(value);
    }
  };

  const handleVoiceQuery = (queryData) => {
    console.log('Voice query received:', queryData);

    // Process voice command and update dashboard accordingly
    if (queryData?.timeRange) {
      setSelectedRange(queryData?.timeRange);
    }

    // Show response based on query type
    const responses = {
      en: {
        revenue: `Total revenue for this ${queryData?.timeRange === 'month' ? 'month' : 'period'} is ₹2,25,000.`,
        customer: `There are 385 customers in total, of which 68% are active.`,
        payment: `Payment completion rate is 68%, with 340 payments completed.`,
        message: `1,250 messages sent, 890 read.`
      }
    };

    const response = responses?.[currentLanguage]?.[queryData?.queryType] ||
                      `${queryData?.command} data has been updated.`;

    // You could show this in a toast or modal
    alert(response);
  };

  const handleExport = (exportData) => {
    console.log('Export requested:', exportData);
  };

  const metricsData = [
    {
      title: 'Total Revenue',
      value: '₹18,50,000',
      change: '+12.5%',
      changeType: 'positive',
      icon: 'IndianRupee',
      color: 'success'
    },
    {
      title: 'Messages Sent',
      value: '1,250',
      change: '+8.3%',
      changeType: 'positive',
      icon: 'Send',
      color: 'primary'
    },
    {
      title: 'Payment Rate',
      value: '68%',
      change: '+5.2%',
      changeType: 'positive',
      icon: 'CreditCard',
      color: 'accent'
    },
    {
      title: 'Active Customers',
      value: '385',
      change: '+15.8%',
      changeType: 'positive',
      icon: 'Users',
      color: 'warning'
    },
    {
      title: 'Lead Conversion Rate',
      value: '42%',
      change: '+10.3%',
      changeType: 'positive',
      icon: 'TrendingUp',
      color: 'info'
    },
    {
      title: 'GST Collected',
      value: '₹1,25,000',
      change: '+8.7%',
      changeType: 'positive',
      icon: 'FileText',
      color: 'success'
    },
    {
      title: 'Tasks Completed',
      value: '85',
      change: '+12%',
      changeType: 'positive',
      icon: 'CheckCircle',
      color: 'primary'
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <GlobalHeader searchEnabled={false} />
        <div className="pt-14 pb-24 lg:pb-10 lg:pl-60">
          <div className="p-4">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-muted rounded-lg w-1/3"></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4]?.map((i) => (
                  <div key={i} className="h-32 bg-muted rounded-lg"></div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-96 bg-muted rounded-lg"></div>
                <div className="h-96 bg-muted rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
        <BottomTabNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader
        searchEnabled={true}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
      />
      <div className="pt-14 pb-16 lg:pb-6 lg:pl-60">
        <div className="p-4 space-y-6">
          {/* Breadcrumb Navigation */}
          <NavigationBreadcrumb />

          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-heading font-semibold text-foreground">
                Analytics Dashboard
              </h1>
              <p className="text-sm text-muted-foreground font-body mt-1">
                Business insights and performance metrics
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              <span className="text-xs text-muted-foreground font-caption">
                Live Data
              </span>
            </div>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {metricsData?.map((metric, index) => (
              <MetricsCard
                key={index}
                title={metric?.title}
                value={metric?.value}
                change={metric?.change}
                changeType={metric?.changeType}
                icon={metric?.icon}
                color={metric?.color}
              />
            ))}
          </div>

          {/* Filters and Voice Query */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <DateRangeFilter
              selectedRange={selectedRange}
              onRangeChange={handleRangeChange}
              customStartDate={customStartDate}
              customEndDate={customEndDate}
              onCustomDateChange={handleCustomDateChange}
            />

            <VoiceAnalyticsQuery
              onVoiceQuery={handleVoiceQuery}
              currentLanguage={currentLanguage}
            />

            <ExportControls
              selectedRange={selectedRange}
              onExport={handleExport}
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <MessageStatusChart
              selectedRange={selectedRange}
              data={metricsData}
            />

            <PaymentCompletionChart
              selectedRange={selectedRange}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <LeadScoreChart selectedRange={selectedRange} />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <RevenueChart
              selectedRange={selectedRange}
            />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <CustomerEngagementChart
              selectedRange={selectedRange}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <GSTReportChart selectedRange={selectedRange} />
            <TasksChart selectedRange={selectedRange} />
          </div>

          {/* Real-time Updates Indicator */}
          <div className="fixed bottom-20 left-0 right-0 z-50 px-4">
            <div className="max-w-screen-xl mx-auto bg-card border border-border rounded-lg p-4 shadow-card flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Icon name="Activity" size={18} strokeWidth={2} color="var(--color-success)" />
                <span className="text-sm font-body text-foreground">
                  Real-time Updates
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
                  <span className="text-xs font-caption text-muted-foreground">
                    Last Update: {new Date()?.toLocaleTimeString('en-IN')}
                  </span>
                </div>
                <button className="text-xs text-primary hover:text-primary/80 font-caption animate-scale">
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <BottomTabNavigation />
      <DashboardQuickActions />
    </div>
  );
};

export default AnalyticsDashboard;