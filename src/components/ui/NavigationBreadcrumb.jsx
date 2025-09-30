import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Icon from '../AppIcon';

const NavigationBreadcrumb = ({ customPath = null, className = '' }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  // Route map with translatable labels and hierarchy
  const routeMap = {
    '/dashboard': { label: t('navigation.dashboard'), parent: null },
    '/customer-management': { label: t('navigation.customerManagement'), parent: '/dashboard' },
    '/campaign-creation': { label: t('navigation.campaignCreation'), parent: '/customer-management' },
    '/payment-links': { label: t('navigation.paymentLinks'), parent: '/dashboard' },
    '/analytics-dashboard': { label: t('navigation.analyticsDashboard'), parent: '/dashboard' },
    '/settings': { label: t('navigation.settings'), parent: '/dashboard' },
    '/invoice-management': { label: t('navigation.invoiceManagement'), parent: '/dashboard' },
    '/communication-hub': { label: t('navigation.communicationHub'), parent: '/dashboard' },
    '/task-management': { label: t('navigation.taskManagement'), parent: '/dashboard' },
    '/lead-management': { label: t('navigation.leadManagement'), parent: '/dashboard' },
    '/user-management': { label: t('navigation.userManagement'), parent: '/dashboard' },
    '/quotation-creation': { label: t('navigation.quotationCreation'), parent: '/dashboard' },
  };

  const generateBreadcrumbs = () => {
    const currentPath = customPath || location.pathname;
    const breadcrumbs = [];
    let path = currentPath.split('/').slice(0, 3).join('/'); // Handle dynamic segments (e.g., /quotation-creation/preview)

    // Add root dashboard if not already in path
    if (!path || !routeMap[path]) {
      breadcrumbs.push({
        label: t('navigation.dashboard'),
        path: '/dashboard',
        isActive: false,
      });
    }

    // Build breadcrumb trail from routeMap
    while (path && routeMap[path]) {
      breadcrumbs.unshift({
        label: routeMap[path].label,
        path,
        isActive: path === currentPath,
      });
      path = routeMap[path].parent;
    }

    // Handle dynamic or unmapped paths
    if (breadcrumbs.length === 1 && currentPath !== '/dashboard') {
      const segments = currentPath.split('/').filter(Boolean);
      let currentPathBuild = '';
      segments.forEach((segment, index) => {
        currentPathBuild += `/${segment}`;
        if (!routeMap[currentPathBuild]) {
          const label = segment
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
          breadcrumbs.unshift({
            label: t(`navigation.${segment}`, label), // Fallback to raw label if translation missing
            path: currentPathBuild,
            isActive: currentPathBuild === currentPath,
          });
        }
      });
    }

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  const handleBreadcrumbClick = (path) => {
    if (path !== location.pathname) {
      navigate(path);
    }
  };

  // Don't render breadcrumbs for dashboard or single-item cases
  if (breadcrumbs.length <= 1 && location.pathname === '/dashboard') {
    return null;
  }

  return (
    <nav
      className={`flex items-center space-x-2 py-3 px-4 bg-card rounded-lg shadow-card ${className}`}
      aria-label={t('navigation.breadcrumb')}
    >
      <ol className="flex items-center space-x-2">
        {breadcrumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center space-x-2">
            {index > 0 && (
              <Icon
                name="ChevronRight"
                size={14}
                color="var(--color-muted-foreground)"
                strokeWidth={2}
                aria-hidden="true"
              />
            )}
            {crumb.isActive ? (
              <span
                className="text-sm font-medium text-foreground font-body"
                aria-current="page"
              >
                {crumb.label}
              </span>
            ) : (
              <button
                onClick={() => handleBreadcrumbClick(crumb.path)}
                onKeyDown={(e) => e.key === 'Enter' && handleBreadcrumbClick(crumb.path)}
                className="text-sm font-body text-muted-foreground hover:text-foreground transition-colors duration-200 animate-scale focus:outline-none focus:ring-2 focus:ring-primary"
                aria-label={t('navigation.goto', { page: crumb.label })}
              >
                {crumb.label}
              </button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default NavigationBreadcrumb;
