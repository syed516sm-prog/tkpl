import React from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  ChartBar,
  Users,
  CurrencyInr,
  GearSix,
  ShieldCheck,
  SignOut,
  CloudCheck,
  ChatCircleDots,
  Gavel,
} from '@phosphor-icons/react';
import { useTournament } from '../../core/context/TournamentContext';
import { SponsorLogo, TITLE_SPONSOR_NAME } from '../../core/components/BrandLogo';

export const AdminLayout: React.FC = () => {
  const location = useLocation();
  const { adminSession, isCloudConnected, logoutAdmin } = useTournament();

  if (!adminSession) {
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { path: '/admin', label: 'Overview & Audit', icon: ChartBar, exact: true },
    { path: '/admin/players', label: 'Players & Roster', icon: Users, exact: false },
    { path: '/admin/payments', label: 'Payment Ledger', icon: CurrencyInr, exact: false },
    { path: '/admin/follow-up', label: 'Pending Follow-Ups (14)', icon: ChatCircleDots, exact: false },
    { path: '/auction', label: 'Live Auction Studio', icon: Gavel, exact: false },
    { path: '/admin/settings', label: 'Tournament Settings', icon: GearSix, exact: false },
  ];

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-[#040b18]/92 text-slate-100">
      {/* Top Admin Context Bar */}
      <div className="border-b border-brand-line bg-brand-surface/95">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <SponsorLogo className="h-5 w-auto" alt={TITLE_SPONSOR_NAME} />
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <ShieldCheck size={20} weight="duotone" className="text-brand-yellow" />
            <span className="text-xs sm:text-sm font-semibold text-slate-200">
              Signed in as: <strong className="text-brand-yellow">{adminSession.full_name}</strong>
            </span>
            <span className="rounded-md border border-sky-400/35 bg-[#0057b8]/25 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-sky-200">
              Tournament Admin
            </span>
            {isCloudConnected && (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                <CloudCheck size={13} className="text-emerald-400" />
                <span>Supabase Cloud</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={async () => {
                await logoutAdmin();
              }}
              title="Sign out of the organizer portal"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-950/20 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-900/40 hover:border-red-500/50 transition"
            >
              <SignOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Admin Sub-Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                  active
                    ? 'border-brand-gold text-brand-yellow bg-[#0f2140]/70'
                    : 'border-transparent text-brand-muted hover:text-white hover:border-sky-400/30'
                }`}
              >
                <Icon size={17} weight={active ? 'duotone' : 'regular'} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Content Outlet */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </div>
    </div>
  );
};
