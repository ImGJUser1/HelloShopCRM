import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Icon from '../AppIcon';

const BottomTabNavigation = ({ className = '' }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('/dashboard');

  useEffect(() => {
    setActiveTab(location.pathname);
  }, [location.pathname]);

  const handleTabClick = (tab) => {
    setActiveTab(tab.path);
    navigate(tab.path);
  };

  const isTabActive = (tabPath) => {
    return (
      activeTab === tabPath ||
      (tabPath === '/customer-management' && activeTab.startsWith('/customer-management')) ||
      (tabPath === '/payment-links' && activeTab.startsWith('/payment-links'))
    );
  };

  // Navigation items for mobile and desktop
  const navItems = [
    {
      label: t('Bill/Quotation'),
      items: [
        { id: 'invoice', path: '/invoice-management', label: t('InvoiceManagement'), icon: 'FileText' },
        { id: 'quotation', path: '/quotation-creation', label: t('Bill/Quotation Creation'), icon: 'Edit' },
      ],
    },
    {
      label: t('MainMenu'),
      items: [
        { id: 'dashboard', path: '/dashboard', label: t('Dashboard'), icon: 'LayoutDashboard' },
        { id: 'analytics', path: '/analytics-dashboard', label: t('Analytics'), icon: 'BarChart3' },
        { id: 'payments', path: '/payment-links', label: t('Payment Links'), icon: 'CreditCard' },
        { id: 'campaigns', path: '/campaign-creation', label: t('Create Campaign'), icon: 'Mail' },
        { id: 'communication', path: '/communication-hub', label: t('Communication'), icon: 'MessageCircle' },
        { id: 'customers', path: '/customer-management', label: t('Customer Management'), icon: 'Users', badge: 12 },
        { id: 'leads', path: '/lead-management', label: t('Leads Management'), icon: 'Target' },
        { id: 'tasks', path: '/task-management', label: t('Tasks Management'), icon: 'CheckSquare' },
        { id: 'users', path: '/user-management', label: t('Staff Management'), icon: 'User' },
      ],
    },
  ];

  // Mobile tabs (subset for simplicity)
  const mobileTabs = navItems.flatMap((section) =>
    section.items.filter((item) => ['dashboard', 'customers', 'payments', 'quotation'].includes(item.id))
  );

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <nav
        className={`fixed bottom-0 left-0 right-0 z-[999] bg-card border-t border-border safe-area-bottom ${className} lg:hidden`}
        role="tablist"
        aria-label={t('MobileLabel')}
      >
        <div className="flex items-center justify-around h-16 px-2">
          {mobileTabs.map((tab) => {
            const active = isTabActive(tab.path);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${tab.id}-tab`}
                aria-selected={active}
                aria-controls={`${tab.id}-panel`}
                onClick={() => handleTabClick(tab)}
                className={`relative flex flex-col items-center justify-center flex-1 py-2 px-1 rounded-lg transition-colors duration-200 animate-scale ${
                  active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted-50'
                }`}
              >
                <div className="relative">
                  <Icon
                    name={tab.icon}
                    size={20}
                    color={active ? 'var(--color-primary)' : 'currentColor'}
                    strokeWidth={active ? 2.5 : 2}
                  />
                  {tab.badge && (
                    <span className="absolute -top-2 -right-2 w-4 h-4 bg-error text-white text-xs rounded-full flex items-center justify-center select-none">
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs font-caption mt-1 truncate w-full text-center ${
                    active ? 'font-medium' : 'font-normal'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar Navigation */}
      <nav
        className="hidden lg:flex flex-col fixed top-14 left-0 bottom-0 w-60 z-[999] bg-card border-r border-border"
        role="tablist"
        aria-label={t('label')}
      >
        <div className="flex flex-col h-full p-4">
          {navItems.map((section, index) => (
            <div key={index} className="space-y-2">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                {section.label}
              </h2>
              <ul className="space-y-1">
                {section.items.map((tab) => {
                  const active = isTabActive(tab.path);
                  return (
                    <li key={tab.id}>
                      <button
                        type="button"
                        role="tab"
                        id={`${tab.id}-tab`}
                        aria-selected={active}
                        aria-controls={`${tab.id}-panel`}
                        onClick={() => handleTabClick(tab)}
                        className={`relative w-full flex items-center gap-3 rounded-lg px-4 py-3 transition-colors duration-200 animate-scale ${
                          active
                            ? 'bg-primary text-primary-foreground shadow-card'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted-50'
                        }`}
                      >
                        <div className="relative">
                          <Icon
                            name={tab.icon}
                            size={20}
                            color={active ? 'var(--color-primary-foreground)' : 'currentColor'}
                            strokeWidth={active ? 2.5 : 2}
                          />
                          {tab.badge && (
                            <span className="absolute -top-2 -right-2 w-4 h-4 bg-error text-white text-xs rounded-full flex items-center justify-center select-none">
                              {tab.badge > 99 ? '99+' : tab.badge}
                            </span>
                          )}
                        </div>
                        <span className={`font-body ${active ? 'font-medium' : 'font-normal'}`}>{tab.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Secondary Navigation (Settings) */}
          <div className="mt-auto pt-4 border-t border-border">
            <button
              type="button"
              role="tab"
              id="settings-tab"
              aria-selected={activeTab === '/settings'}
              aria-controls="settings-panel"
              onClick={() => handleTabClick({ path: '/settings', label: t('Settings.Settings'), icon: 'Settings' })}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                activeTab === '/settings'
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted-50'
              }`}
            >
              <Icon
                name="Settings"
                size={20}
                color={activeTab === '/settings' ? 'var(--color-foreground)' : 'currentColor'}
                strokeWidth={activeTab === '/settings' ? 2.5 : 2}
              />
              <span className={`font-body ${activeTab === '/settings' ? 'font-medium' : 'font-normal'}`}>
                {t('Settings.Settings')}
              </span>
            </button>
          </div>

          {/* Footer */}
          <div className="mt-4 px-4 text-xs text-muted-foreground select-none" aria-label={t('ShopInfo')}>
            <div className="font-semibold">{t('ShopName', 'My Shop')}</div>
            <div>{t('plan', 'Premium Plan')}</div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default BottomTabNavigation;
