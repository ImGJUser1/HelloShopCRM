import React from "react";
import { Routes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import Dashboard from './pages/dashboard';
import CustomerManagement from './pages/customer-management';
import CampaignCreation from './pages/campaign-creation';
import PaymentLinks from './pages/payment-links';
import PaymentLinksPage from './pages/payment-links';
import AnalyticsDashboard from './pages/analytics-dashboard';
import Settings from './pages/settings';
import InvoiceManagement from './pages/invoice-management';
import CommunicationHub from './pages/communication-hub';
import TaskManagement from './pages/task-management';
import LeadManagement from './pages/lead-management';
import UserManagement from './pages/user-management';
import QuotationCreation from './pages/quotation-creation';
import POCreation from './pages/po-creation';

import NotFound from "pages/NotFound";

const AppRoutes = () => (
  <ErrorBoundary>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<AnalyticsDashboard />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/po-creation" element={<POCreation />} />
      <Route path="/customer-management" element={<CustomerManagement />} />
      <Route path="/campaign-creation" element={<CampaignCreation />} />
      <Route path="/payment-links" element={<PaymentLinksPage />} />
      <Route path="/payment-links-legacy" element={<PaymentLinks />} />
      <Route path="/analytics-dashboard" element={<AnalyticsDashboard />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/invoice-management" element={<InvoiceManagement />} />
      <Route path="/communication-hub" element={<CommunicationHub />} />
      <Route path="/task-management" element={<TaskManagement />} />
      <Route path="/lead-management" element={<LeadManagement />} />
      <Route path="/user-management" element={<UserManagement />} />
      <Route path="/quotation-creation" element={<QuotationCreation />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </ErrorBoundary>
);

export default AppRoutes;
