import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { TournamentProvider } from './modules/core/context/TournamentContext';
import { Navbar } from './modules/core/components/Navbar';
import { Footer } from './modules/core/components/Footer';
import { ScrollToTop } from './modules/core/components/ScrollToTop';
import { StadiumBackground } from './modules/core/components/StadiumBackground';
import { HomePage } from './modules/registration/pages/HomePage';
import { RegisterPage } from './modules/registration/pages/RegisterPage';
import { ReceiptPage } from './modules/registration/pages/ReceiptPage';
import { CheckStatusPage } from './modules/registration/pages/CheckStatusPage';
import { PolicyPage } from './modules/legal/pages/PolicyPage';
import { AdminLoginPage } from './modules/admin/pages/AdminLoginPage';
import { AdminLayout } from './modules/admin/components/AdminLayout';
import { AdminOverviewPage } from './modules/admin/pages/AdminOverviewPage';
import { AdminPlayersPage } from './modules/players/pages/AdminPlayersPage';
import { AdminPlayerDetailPage } from './modules/players/pages/AdminPlayerDetailPage';
import { AdminPaymentsPage } from './modules/payments/pages/AdminPaymentsPage';
import { PendingFollowUpPage } from './modules/admin/pages/PendingFollowUpPage';
import { AdminSettingsPage } from './modules/settings/pages/AdminSettingsPage';
import { AuctionStudioPage } from './modules/auction/pages/AuctionStudioPage';

const AppShell: React.FC = () => {
  const location = useLocation();
  const isAuctionStudio = location.pathname.startsWith('/auction');

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col overflow-x-hidden ${
        isAuctionStudio ? '' : 'text-zinc-100'
      }`}
    >
      {!isAuctionStudio && <StadiumBackground />}
      <ScrollToTop />
      {!isAuctionStudio && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/receipt" element={<ReceiptPage />} />
          {/* Old bookmark from the UTR flow. */}
          <Route path="/registration-success" element={<Navigate to="/receipt" replace />} />
          <Route path="/find-ticket" element={<CheckStatusPage />} />
          <Route path="/check-status" element={<CheckStatusPage />} />
          <Route path="/policies" element={<Navigate to="/policies/terms" replace />} />
          <Route path="/policies/:slug" element={<PolicyPage />} />
          <Route path="/follow-up" element={<PendingFollowUpPage isStandalone={true} />} />
          <Route path="/notifications" element={<Navigate to="/follow-up" replace />} />
          <Route path="/auction" element={<AuctionStudioPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="players" element={<AdminPlayersPage />} />
            <Route path="players/:id" element={<AdminPlayerDetailPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="follow-up" element={<PendingFollowUpPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAuctionStudio && <Footer />}
      <Analytics />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <TournamentProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </TournamentProvider>
  );
};

export default App;
