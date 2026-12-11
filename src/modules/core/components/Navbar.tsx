import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { List, SignOut, UserPlus, X, YoutubeLogo } from '@phosphor-icons/react';
import { useTournament } from '../context/TournamentContext';
import { BrandMark, BrandWordmark, SponsorLogo } from './BrandLogo';
import {
  InstagramIcon,
  TKPL_YOUTUBE_URL,
  TKPL_INSTAGRAM_URL,
  SULTAN_INSTAGRAM_URL,
  NR_SPORTS_INSTAGRAM_URL,
} from './InstagramFollowSection';

interface NavLinkItem {
  label: string;
  to: string;
  isActive: (pathname: string) => boolean;
}

const isActive = (pathname: string, path: string) =>
  path === '/' ? pathname === '/' : pathname.startsWith(path);

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { adminSession, logoutAdmin } = useTournament();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const links: NavLinkItem[] = [
    { label: 'Home', to: '/', isActive: (p) => isActive(p, '/') },
    { label: 'Register', to: '/register', isActive: (p) => isActive(p, '/register') },
    {
      label: 'Find Ticket',
      to: '/find-ticket',
      isActive: (p) => p.startsWith('/find-ticket') || p.startsWith('/check-status'),
    },
    {
      label: adminSession ? 'Admin Desk' : 'Admin',
      to: adminSession ? '/admin' : '/admin/login',
      isActive: (p) => isActive(p, '/admin'),
    },
  ];

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (menuButtonRef.current?.contains(target)) return;
      setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [menuOpen]);

  // The receipt prints on its own paper: no navigation chrome.
  const hideInPrint = location.pathname.startsWith('/receipt');

  return (
    <header
      className={`${hideInPrint ? 'no-print ' : ''}sticky top-0 z-50 border-b border-white/10 bg-[#040d1e]/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,10,28,0.45)]`}
    >
      {/* Signature Haroon Bajaj × TKPL Top Precision Stripe */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700]"
      />

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="Haroon Bajaj Presents TKPL home"
          className="flex min-w-0 items-center gap-2 sm:gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime group"
        >
          {/* Official Title Sponsor Lockup: Haroon Bajaj */}
          <SponsorLogo
            className="h-5 w-auto sm:h-7 shrink-0"
            alt="Haroon Bajaj"
          />

          {/* Crisp Championship Vertical Divider */}
          <span className="h-5 sm:h-7 w-[1.5px] bg-amber-400/45 shrink-0" aria-hidden="true" />

          {/* TKPL Emblem & Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <BrandMark size={28} className="hidden sm:inline-flex h-8 w-8 shrink-0" />
            <BrandWordmark />
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:ml-auto md:flex">
          {links.map((link) => {
            const active = link.isActive(location.pathname);
            return (
              <Link
                key={link.label}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`relative rounded-lg px-3 py-2 text-[13px] font-medium tracking-wide transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-brand-muted hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-[3px] h-[2px] rounded-full transition-opacity ${
                    active
                      ? 'bg-brand-lime opacity-100 shadow-[0_0_12px_rgba(245,183,0,0.85)]'
                      : 'opacity-0'
                  }`}
                />
              </Link>
            );
          })}

          {adminSession && (
            <button
              type="button"
              onClick={logoutAdmin}
              title="Sign out of the admin session"
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-brand-line px-2.5 py-2 text-[13px] font-medium text-brand-muted transition hover:border-brand-red/50 hover:text-white"
            >
              <SignOut size={15} />
              <span>Sign out</span>
            </button>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 md:ml-3 shrink-0">
          <a
            href={TKPL_YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TKPL Official YouTube Channel"
            title="Watch Live on YouTube (@tkpl_official)"
            className="hidden lg:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-500/35 bg-red-950/30 text-brand-red transition hover:border-red-400 hover:bg-brand-red hover:text-white"
          >
            <YoutubeLogo size={18} weight="fill" />
          </a>

          <Link
            to="/register"
            aria-current={isActive(location.pathname, '/register') ? 'page' : undefined}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-lime px-2.5 py-1.5 text-[11px] font-black tracking-wide text-brand-ink uppercase whitespace-nowrap shadow-[0_6px_20px_-6px_rgba(245,183,0,0.75)] transition hover:brightness-110 active:scale-[0.98] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-[13px]"
          >
            <UserPlus size={13} weight="bold" className="sm:h-4 sm:w-4" />
            <span>Register<span className="hidden sm:inline"> Now</span></span>
          </Link>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg border border-brand-line text-slate-200 transition hover:bg-white/5 md:hidden"
          >
            {menuOpen ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav-panel"
        ref={panelRef}
        hidden={!menuOpen}
        className="border-t border-brand-line/80 bg-brand-ink/95 px-4 pb-4 pt-3 md:hidden"
      >
        {/* Title Sponsor Banner inside Mobile Drawer */}
        <div className="mb-3 flex items-center justify-between rounded-xl border border-sky-400/20 bg-[#081a38]/80 px-3 py-2">
          <span className="text-[10px] font-bold tracking-[0.18em] text-sky-300 uppercase">
            Title Sponsor
          </span>
          <SponsorLogo className="h-6 w-auto" alt="Haroon Bajaj" />
        </div>

        <nav aria-label="Mobile navigation" className="flex flex-col">
          {links.map((link) => {
            const active = link.isActive(location.pathname);
            return (
              <Link
                key={link.label}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active
                    ? 'bg-brand-lime/15 text-white'
                    : 'text-brand-muted hover:bg-white/5 hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {active && (
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-lime" />
                )}
              </Link>
            );
          })}

          {adminSession && (
            <button
              type="button"
              onClick={logoutAdmin}
              className="mt-1 flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-medium text-brand-muted transition hover:bg-white/5 hover:text-white"
            >
              <SignOut size={16} />
              <span>Sign out of admin</span>
            </button>
          )}

          <div className="mt-3 pt-3 border-t border-white/10 flex flex-col gap-2">
            <span className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-sky-300">
              Official Channels
            </span>
            <a
              href={TKPL_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-red-500/40 bg-brand-red/90 py-2.5 px-3 text-xs font-black tracking-wide text-white uppercase shadow-md transition hover:brightness-110"
            >
              <YoutubeLogo size={16} weight="fill" />
              <span>Subscribe on YouTube (@tkpl_official)</span>
            </a>
            <div className="grid grid-cols-3 gap-1.5">
              <a
                href={TKPL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 rounded-xl border border-pink-500/30 bg-pink-950/20 py-2.5 px-1.5 text-[11px] font-semibold text-pink-300 transition hover:bg-pink-900/30 hover:text-white"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                <span className="truncate">TKPL</span>
              </a>
              <a
                href={SULTAN_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 rounded-xl border border-pink-500/30 bg-pink-950/20 py-2.5 px-1.5 text-[11px] font-semibold text-pink-300 transition hover:bg-pink-900/30 hover:text-white"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                <span className="truncate">Sultan</span>
              </a>
              <a
                href={NR_SPORTS_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 rounded-xl border border-pink-500/30 bg-pink-950/20 py-2.5 px-1.5 text-[11px] font-semibold text-pink-300 transition hover:bg-pink-900/30 hover:text-white"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                <span className="truncate">NR Sports</span>
              </a>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
};
