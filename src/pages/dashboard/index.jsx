import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import StatusIndicator from './components/StatusIndicator';
import DashboardCard from './components/DashboardCard';
import RecentActivity from './components/RecentActivity';
import QuickStats from './components/QuickStats';
import { useTranslation } from 'react-i18next';

const Dashboard = () => {
  const { t } = useTranslation();
  const [searchValue, setSearchValue] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleSearchChange = (value) => {
    setSearchValue(value);
    console.log('Searching for:', value);
  };

  const handlePullToRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsRefreshing(false);
  };

  // Dashboard cards configuration
  const dashboardCards = [
    {
      title: "Customers & Campaigns",
      description: "Manage your customer base and marketing campaigns",
      icon: "Users",
      iconColor: "var(--color-primary)",
      badge: "247",
      route: "/customer-management",
      stats: [
        { label: "Active Customers", value: "247", color: "text-primary" },
        { label: "Campaigns This Month", value: "12", color: "text-success" },
        { label: "Response Rate", value: "68%", color: "text-accent" }
      ]
    },
    {
      title: "Analytics",
      description: "Track your business performance and insights",
      icon: "BarChart3",
      iconColor: "var(--color-success)",
      badge: null,
      route: "/analytics-dashboard",
      stats: [
        { label: "Today's Revenue", value: "₹12,450", color: "text-success" },
        { label: "Payment Success Rate", value: "94%", color: "text-primary" },
        { label: "Avg. Order Value", value: "₹1,038", color: "text-accent" }
      ]
    },
    {
      title: "Settings",
      description: "Configure your shop preferences and integrations",
      icon: "Settings",
      iconColor: "var(--color-secondary)",
      badge: "3",
      route: "/settings",
      stats: [
        { label: "Payment Gateway", value: "Connected", color: "text-success" },
        { label: "Messaging Service", value: "Active", color: "text-success" },
        { label: "Notifications", value: "3 Pending", color: "text-warning" }
      ]
    }
  ];

  useEffect(() => {
    document.title = 'Dashboard - HelloShop CRM';
  }, []);

  return (
    <>
      <Helmet>
        <title>Dashboard - HelloShop CRM</title>
        <meta name="description" content="HelloShop CRM Dashboard - Manage your customers, campaigns, and business analytics in one place" />
      </Helmet>
      <div className="min-h-screen bg-background">
        {/* Global Header */}
        <GlobalHeader 
          searchEnabled={true}
          onSearchChange={handleSearchChange}
          searchValue={searchValue}
        />

        {/* Main Content */}
        <main className="pt-14 pb-20 lg:pb-6 lg:pl-60">
          <div className="container mx-auto px-4 py-6 max-w-7xl">
            {/* Breadcrumb Navigation */}
            <NavigationBreadcrumb className="mb-6" />

            {/* Welcome Section */}
            <div className="mb-6">
              <h1 className="text-2xl lg:text-3xl font-heading font-bold text-foreground mb-2">
                Welcome back, Admin! 👋
              </h1>
              <p className="text-muted-foreground">
                Here's what's happening with your business today
              </p>
            </div>

            {/* Status Indicator */}
            <StatusIndicator className="mb-6" />

            {/* Quick Stats */}
            <QuickStats 
              className="mb-8" 
              stats={[
                { label: "Total Revenue", value: "₹18,50,000", change: "+12.5%", color: "text-success" },
                { label: "Messages Sent", value: "1,250", change: "+8.3%", color: "text-primary" },
                { label: "Payment Rate", value: "68%", change: "+5.2%", color: "text-accent" },
                { label: "Active Customers", value: "385", change: "+15.8%", color: "text-primary" }
              ]}
            />

            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
              {dashboardCards?.map((card, index) => (
                <DashboardCard
                  key={card?.title}
                  title={card?.title}
                  description={card?.description}
                  icon={card?.icon}
                  iconColor={card?.iconColor}
                  badge={card?.badge}
                  route={card?.route}
                  stats={card?.stats}
                  className="animate-scale"
                  style={{ animationDelay: `${index * 150}ms` }}
                />
              ))}
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2">
                <RecentActivity />
              </div>
              
              {/* Additional Info Panel for Desktop */}
              <div className="hidden xl:block space-y-6">
                {/* Quick Tips */}
                <div className="bg-card rounded-lg p-6 shadow-card">
                  <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
                    Quick Tips
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                      <p className="text-sm text-muted-foreground">
                        Send personalized campaigns to increase customer engagement by 40%
                      </p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-success rounded-full mt-2 flex-shrink-0" />
                      <p className="text-sm text-muted-foreground">
                        Use payment links to reduce cart abandonment and boost sales
                      </p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                      <p className="text-sm text-muted-foreground">
                        Check analytics daily to identify your best-selling products
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recent Updates */}
                <div className="bg-card rounded-lg p-6 shadow-card">
                  <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
                    What's New
                  </h3>
                  <div className="space-y-3">
                    <div className="border-l-2 border-primary pl-3">
                      <p className="text-sm font-medium text-foreground">Voice Input Support</p>
                      <p className="text-xs text-muted-foreground">
                        Now supports English voice commands
                      </p>
                    </div>
                    <div className="border-l-2 border-success pl-3">
                      <p className="text-sm font-medium text-foreground">Enhanced Analytics</p>
                      <p className="text-xs text-muted-foreground">
                        New charts and export features added
                      </p>
                    </div>
                    <div className="border-l-2 border-accent pl-3">
                      <p className="text-sm font-medium text-foreground">Bulk Import</p>
                      <p className="text-xs text-muted-foreground">
                        CSV import for customer data now available
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Date Filter and Voice Query */}
            <div className="bg-card rounded-lg p-6 shadow-card mt-6">
              <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
                Date Filter
              </h3>
              <select className="border rounded p-2">
                <option>This Month</option>
                <option>Last Month</option>
                <option>This Year</option>
              </select>
              <h3 className="text-lg font-heading font-semibold text-foreground mt-4 mb-4">
                Voice Query
              </h3>
              <button className="bg-primary text-white rounded p-2">Speak</button>
              <p className="text-sm text-muted-foreground mt-2">
                Example Queries:
              </p>
              <ul className="text-sm text-muted-foreground list-disc pl-5">
                <li>Show this month revenue</li>
                <li>Customer engagement report</li>
                <li>What is payment status</li>
                <li>Last week data</li>
              </ul>
              <p className="text-sm text-muted-foreground mt-2">
                Speak in English
              </p>
            </div>

            {/* Export Reports */}
            <div className="bg-card rounded-lg p-6 shadow-card mt-6">
              <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
                Export Reports
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Report Type</label>
                  <select className="border rounded p-2 w-full">
                    <option>Summary Report</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">File Format</label>
                  <select className="border rounded p-2 w-full">
                    <option>CSV File</option>
                    <option>Excel</option>
                    <option>PDF</option>
                  </select>
                </div>
                <button className="bg-primary text-white rounded p-2">Download Report</button>
              </div>
            </div>
          </div>
        </main>

        {/* Navigation */}
        <BottomTabNavigation />

        {/* Quick Actions FAB */}
        <DashboardQuickActions />
      </div>
    </>
  );
};

export default Dashboard;