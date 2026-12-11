import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PhoneCall, YoutubeLogo } from '@phosphor-icons/react';
import { useTournament } from '../context/TournamentContext';
import { BrandMark, SponsorLogo, TITLE_SPONSOR_NAME } from './BrandLogo';
import {
  InstagramIcon,
  TKPL_YOUTUBE_URL,
  TKPL_INSTAGRAM_URL,
  SULTAN_INSTAGRAM_URL,
  NR_SPORTS_INSTAGRAM_URL,
} from './InstagramFollowSection';

const CONTACTS = [
  { shop: 'Sultan Sports', phone: '9110744945', logo: '/assets/sultan-sports-logo.webp' },
  { shop: 'NR Sports', phone: '8919155512', logo: '/assets/nr-sports-logo.webp' },
];

export const Footer: React.FC = () => {
  const { settings } = useTournament();
  const location = useLocation();
  const compact = location.pathname.startsWith('/admin');
  // The receipt prints on its own paper, so the footer never shows there.
  const printHidden = location.pathname.startsWith('/receipt') ? 'no-print ' : '';

  if (compact) {
    return (
      <footer className={`${printHidden}border-t border-white/10 bg-brand-ink/85 backdrop-blur-md px-4 py-6 text-brand-muted sm:px-6 lg:px-8`}>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs sm:flex-row">
          <div className="flex items-center gap-2.5">
            <SponsorLogo className="h-5 w-auto" alt={TITLE_SPONSOR_NAME} />
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <BrandMark size={24} />
            <span className="font-semibold text-slate-200">{settings.tournament_name}</span>
          </div>
          <p>© {new Date().getFullYear()} · {TITLE_SPONSOR_NAME} Presents TKPL · New &amp; Old Kadapa</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className={`${printHidden}border-t border-white/10 bg-[#030916]/75 backdrop-blur-md px-4 py-12 text-brand-muted sm:px-6 lg:px-8`}>
      <div className="mx-auto max-w-6xl">
        {/* Official Title Sponsor Strip */}
        <div className="mb-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-sky-400/20 bg-gradient-to-r from-[#071a3b]/80 via-[#06142e]/85 to-[#071a3b]/80 px-5 py-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.2em] text-brand-yellow uppercase">
              Title Sponsor
            </span>
            <SponsorLogo className="h-7 sm:h-8 w-auto" alt={`${TITLE_SPONSOR_NAME} — Official Title Sponsor`} />
          </div>
          <p className="text-center text-xs font-medium text-slate-300 sm:text-right">
            Official Title Partner · <span className="font-bold text-white">Guru Lazer Red Hard Tennis Kadapa Premier League</span>
          </p>
        </div>

        <div className="grid gap-10 md:grid-cols-[1.25fr_0.75fr_1.35fr]">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark size={40} />
              <div>
                <span className="block text-[10px] font-extrabold tracking-[0.22em] text-sky-300 uppercase">
                  {TITLE_SPONSOR_NAME} Presents
                </span>
                <span className="font-display text-sm leading-tight font-black tracking-tight text-white">
                  {settings.tournament_name}
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-brand-muted">{settings.privacy_notice}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={TKPL_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/35 bg-pink-950/20 px-3 py-1 text-[11px] font-semibold text-pink-300 transition hover:border-pink-400 hover:text-white"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-pink-400" />
                <span>TKPL Instagram</span>
              </a>
              <a
                href={SULTAN_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/35 bg-pink-950/20 px-3 py-1 text-[11px] font-semibold text-pink-300 transition hover:border-pink-400 hover:text-white"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-pink-400" />
                <span>Sultan Sports</span>
              </a>
              <a
                href={NR_SPORTS_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/35 bg-pink-950/20 px-3 py-1 text-[11px] font-semibold text-pink-300 transition hover:border-pink-400 hover:text-white"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-pink-400" />
                <span>NR Sports</span>
              </a>
              <a
                href={TKPL_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-950/30 px-3 py-1 text-[11px] font-semibold text-red-200 transition hover:border-red-400 hover:bg-brand-red hover:text-white"
              >
                <YoutubeLogo size={15} weight="fill" className="text-brand-red group-hover:text-white" />
                <span>YouTube @tkpl_official</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-slate-400 uppercase">
              Policies
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/policies/terms" className="transition hover:text-brand-lime">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/policies/refund" className="transition hover:text-brand-lime">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="transition hover:text-brand-lime">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/pricing" className="transition hover:text-brand-lime">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/policies/contact" className="transition hover:text-brand-lime">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.22em] text-slate-400 uppercase">
              Organizers &amp; Contact
            </h3>
            <div className="mt-3">
              <ul className="space-y-3">
                {CONTACTS.map((c) => (
                  <li key={c.shop} className="flex items-center justify-between gap-3">
                    <img src={c.logo} alt={`${c.shop} logo`} loading="lazy" className="h-9 w-auto max-w-[96px] rounded object-contain" />
                    <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-200 transition hover:text-brand-lime">
                      <PhoneCall size={13} weight="fill" />
                      <span>{c.phone}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-brand-line/70 pt-6 text-[11px] sm:flex-row">
          <p>© {new Date().getFullYear()} {TITLE_SPONSOR_NAME} Presents {settings.tournament_name}</p>
          <p>New Kadapa &amp; Old Kadapa players only</p>
        </div>
      </div>
    </footer>
  );
};
