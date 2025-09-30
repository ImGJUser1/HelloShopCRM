import React, { useState, useEffect } from 'react';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import DashboardQuickActions from '../../components/ui/DashboardQuickActions';
import BusinessProfileSection from './components/BusinessProfileSection';
import PaymentConfigSection from './components/PaymentConfigSection';
import CommunicationPreferences from './components/CommunicationPreferences';
import StaffManagementSection from './components/StaffManagementSection';
import DataManagementSection from './components/DataManagementSection';
import AccountSecuritySection from './components/AccountSecuritySection';
import PWASettingsSection from './components/PWASettingsSection';
import Icon from '../../components/AppIcon';
import { useTranslation } from 'react-i18next';

const Settings = () => {
  const { t } = useTranslation();

  const [expandedSections, setExpandedSections] = useState({
    businessProfile: false,
    paymentConfig: false,
    communication: false,
    staffManagement: false,
    dataManagement: false,
    accountSecurity: false,
    pwaSettings: false,
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleToggleSection = (sectionKey) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev?.[sectionKey],
    }));
  };

  const handleExpandAll = () => {
    const allExpanded = Object.values(expandedSections).every(Boolean);
    const newState = Object.keys(expandedSections).reduce((acc, key) => {
      acc[key] = !allExpanded;
      return acc;
    }, {});
    setExpandedSections(newState);
  };

  const settingsSections = [
    {
      key: 'businessProfile',
      component: BusinessProfileSection,
      searchTerms: ['business', 'profile', 'shop', 'name', 'address', 'gst', 'contact', 'hours'],
    },
    {
      key: 'paymentConfig',
      component: PaymentConfigSection,
      searchTerms: ['payment', 'razorpay', 'api', 'webhook', 'configuration', 'integration'],
    },
    {
      key: 'communication',
      component: CommunicationPreferences,
      searchTerms: ['communication', 'language', 'notifications', 'whatsapp', 'messages', 'alerts'],
    },
    {
      key: 'staffManagement',
      component: StaffManagementSection,
      searchTerms: ['staff', 'team', 'members', 'invite', 'permissions', 'roles', 'admin'],
    },
    {
      key: 'dataManagement',
      component: DataManagementSection,
      searchTerms: ['data', 'export', 'import', 'backup', 'csv', 'analytics', 'customers'],
    },
    {
      key: 'accountSecurity',
      component: AccountSecuritySection,
      searchTerms: ['security', 'password', '2fa', 'authentication', 'sessions', 'login'],
    },
    {
      key: 'pwaSettings',
      component: PWASettingsSection,
      searchTerms: ['pwa', 'app', 'install', 'offline', 'cache', 'updates', 'notifications'],
    },
  ];

  const filteredSections = settingsSections.filter((section) => {
    if (!searchQuery) return true;
    return section.searchTerms.some((term) =>
      term.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader
        searchEnabled={true}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="pt-14 pb-20 lg:pb-6 lg:pl-60">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Header Section */}
          <div className="mb-6">
            <NavigationBreadcrumb />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-foreground">Settings</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage your business configuration and preferences
                </p>
              </div>
              <div className="flex items-center space-x-3">
                {hasUnsavedChanges && (
                  <div className="flex items-center space-x-2 px-3 py-2 bg-warning/10 border border-warning/20 rounded-lg">
                    <Icon name="AlertCircle" size={16} color="var(--color-warning)" />
                    <span className="text-xs text-warning font-medium">Unsaved changes</span>
                  </div>
                )}
                <button
                  onClick={handleExpandAll}
                  className="flex items-center space-x-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground bg-muted/50 hover:bg-muted rounded-lg transition-colors"
                >
                  <Icon
                    name={Object.values(expandedSections).every(Boolean) ? "Minimize2" : "Maximize2"}
                    size={16}
                  />
                  <span>{Object.values(expandedSections).every(Boolean) ? 'Collapse All' : 'Expand All'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Search Results Info */}
          {searchQuery && (
            <div className="mb-4 p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center space-x-2">
                <Icon name="Search" size={16} color="var(--color-primary)" />
                <p className="text-sm text-primary">
                  {filteredSections.length} section{filteredSections.length !== 1 ? 's' : ''} found for "{searchQuery}"
                </p>
              </div>
            </div>
          )}

          {/* Settings Sections */}
          <div className="space-y-4">
            {filteredSections.length > 0 ? (
              filteredSections.map(({ key, component: SectionComponent }) => (
                <SectionComponent
                  key={key}
                  isExpanded={expandedSections[key]}
                  onToggle={() => handleToggleSection(key)}
                />
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Icon name="Search" size={24} color="var(--color-muted-foreground)" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No settings found</h3>
                <p className="text-sm text-muted-foreground">
                  Try searching with different keywords or clear your search.
                </p>
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="mt-8 pt-6 border-t border-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-muted-foreground">
              <div className="flex items-center space-x-4">
                <span>HelloShop CRM v1.2.3</span>
                <span>•</span>
                <span>Last updated: {new Date().toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex items-center space-x-4">
                <button className="hover:text-foreground transition-colors">Help & Support</button>
                <span>•</span>
                <button className="hover:text-foreground transition-colors">Privacy Policy</button>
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

export default Settings;
