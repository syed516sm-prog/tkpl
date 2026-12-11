import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react';
import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  Lightning,
  MagnifyingGlass,
  Medal,
  Trophy,
  UserPlus,
  YoutubeLogo,
} from '@phosphor-icons/react';
import { useTournament } from '../../core/context/TournamentContext';
import { formatInrFromPaise } from '../../core/lib/validation';
import { FullBrandLogo, TITLE_SPONSOR_NAME } from '../../core/components/BrandLogo';
import { SponsorSpotlight } from '../../core/components/SponsorSpotlight';
import { OrganizerShowcase } from '../../core/components/OrganizerShowcase';
import { SocialShowcase } from '../../core/components/SocialShowcase';
import { TKPL_YOUTUBE_URL } from '../../core/components/InstagramFollowSection';

export const HomePage: React.FC = () => {
  const { settings, players, payments, publicStats, adminSession } = useTournament();
  const preferReducedMotion = useReducedMotion();

  const feeFormatted = formatInrFromPaise(settings.fee_paise);
  const confirmedCount = adminSession
    ? payments.filter((p) => p.status === 'verified').length
    : publicStats?.confirmed_count ??
      publicStats?.auction_eligible_count ??
      publicStats?.registered_count ??
      (payments.length > 0
        ? payments.filter((p) => p.status === 'verified').length
        : players.length);

  const deadlinePassed = Boolean(settings.deadline) && new Date(settings.deadline).getTime() < Date.now();
  const registrationOpen = settings.registration_open && !deadlinePassed;
  const deadlineLabel = settings.deadline
    ? new Date(settings.deadline).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <div className="relative overflow-x-hidden text-slate-100">
      {adminSession && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-center text-xs text-amber-300">
          <span>Admin Session Active: <strong>{confirmedCount} confirmed players</strong> registered. </span>
          <Link to="/admin/players" className="font-bold underline ml-1 hover:text-white">
            Open Admin Desk &rarr;
          </Link>
        </div>
      )}

      <Hero
        feeFormatted={feeFormatted}
        registrationOpen={registrationOpen}
        deadlineLabel={deadlineLabel}
        season={settings.season}
        reduceMotion={Boolean(preferReducedMotion)}
      />

      <SponsorSpotlight />

      <OrganizerShowcase />

      <FeaturedBanner />

      <PrizePool />

      <SocialShowcase />

      <ClosingCta feeFormatted={feeFormatted} registrationOpen={registrationOpen} />
    </div>
  );
};

interface HeroProps {
  feeFormatted: string;
  registrationOpen: boolean;
  deadlineLabel: string;
  season: string;
  reduceMotion: boolean;
}

const Hero: React.FC<HeroProps> = ({
  feeFormatted,
  registrationOpen,
  deadlineLabel,
  season,
  reduceMotion,
}) => {
  const pointerX = useSpring(0, { stiffness: 60, damping: 18 });
  const pointerY = useSpring(0, { stiffness: 60, damping: 18 });
  const rotateY = useTransform(pointerX, [-1, 1], [10, -10]) as MotionValue<number>;
  const rotateX = useTransform(pointerY, [-1, 1], [-8, 8]) as MotionValue<number>;
  const glowX = useTransform(pointerX, [-1, 1], ['42%', '58%']) as MotionValue<string>;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section className="relative isolate overflow-hidden border-b border-white/[0.08] px-4 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-20 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_50%_at_50%_-10%,rgba(0,87,184,0.30),transparent_68%),radial-gradient(ellipse_45%_40%_at_85%_15%,rgba(245,183,0,0.14),transparent_60%),radial-gradient(ellipse_48%_42%_at_12%_78%,rgba(227,27,35,0.10),transparent_65%)]"
      />
      {!reduceMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <span className="brand-beam absolute -top-24 left-[12%] h-[62%] w-24 origin-top rotate-[16deg]" />
          <span className="brand-beam absolute -top-24 left-1/2 h-[70%] w-32 -translate-x-1/2" />
          <span className="brand-beam absolute -top-24 right-[12%] h-[62%] w-24 origin-top -rotate-[16deg]" />
        </div>
      )}

      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-10">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          {/* Official Title Sponsor Eyebrow Pill */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/35 bg-[#061736]/85 px-4 py-1.5 shadow-[0_0_24px_rgba(0,87,184,0.3)] backdrop-blur-md">
            <Medal size={15} weight="fill" className="text-brand-yellow shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-extrabold tracking-[0.2em] text-white uppercase">
              Title Sponsor:{' '}
              <span className="text-brand-yellow">{TITLE_SPONSOR_NAME}</span>
            </span>
          </div>

          {/* Championship Headline */}
          <h1 className="mt-5 font-display text-5xl leading-[0.92] font-black tracking-tight text-white uppercase sm:text-6xl md:text-7xl lg:text-[5rem]">
            <span className="block text-xs sm:text-sm font-sans font-extrabold tracking-[0.26em] text-sky-300 uppercase mb-2">
              {TITLE_SPONSOR_NAME} Presents · {season}
            </span>
            <span className="block drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)]">Guru Lazer</span>
            <span className="block brand-text-gradient italic drop-shadow-[0_4px_24px_rgba(245,183,0,0.32)]">
              Kadapa
            </span>
            <span className="block text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.65)]">
              Premier League
            </span>
          </h1>

          {/* High-Clarity Subtext */}
          <p className="mx-auto mt-5 max-w-lg text-sm sm:text-base font-medium leading-relaxed text-slate-200 lg:mx-0">
            New &amp; Old Kadapa players only. Register your player profile, complete the official
            online entry fee, and lock in your verified spot for the franchise auction.
          </p>

          {/* Crisp Feature Highlights */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#06142d]/65 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur-md">
              <CheckCircle size={14} weight="fill" className="text-brand-gold" />
              <span>Guru Lazer Red Hard Tennis Ball</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#06142d]/65 px-3 py-1 text-xs font-semibold text-slate-200 backdrop-blur-md">
              <CheckCircle size={14} weight="fill" className="text-brand-gold" />
              <span>Instant Digital Receipt</span>
            </span>
            <a
              href={TKPL_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/45 bg-red-950/35 px-3 py-1 text-xs font-bold text-white backdrop-blur-md shadow-sm transition hover:border-red-400 hover:bg-brand-red/90"
            >
              <YoutubeLogo size={16} weight="fill" className="text-brand-red drop-shadow-[0_0_6px_rgba(227,27,35,0.55)]" />
              <span>YouTube Live (@tkpl_official)</span>
            </a>
          </div>

          {/* Interactive Action Buttons */}
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
            {registrationOpen ? (
              <Link
                to="/register"
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-brand-lime px-6 py-3.5 text-sm font-black tracking-wide text-brand-ink uppercase shadow-[0_16px_40px_-14px_rgba(245,183,0,0.85)] transition hover:brightness-110 active:scale-[0.98]"
              >
                <UserPlus size={19} weight="bold" />
                <span>Register Now @ {feeFormatted}/-</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-ink/15 transition-transform group-hover:translate-x-1">
                  <ArrowRight size={14} weight="bold" />
                </span>
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-full border border-white/15 bg-black/50 px-6 py-3.5 text-sm font-black tracking-wide text-slate-400 uppercase"
              >
                Registrations closed
              </span>
            )}

            <Link
              to="/find-ticket"
              className="inline-flex items-center justify-center gap-2.5 rounded-full border border-sky-300/25 bg-[#071836]/75 px-6 py-3.5 text-sm font-bold text-white shadow-md backdrop-blur-md transition hover:border-brand-gold hover:bg-[#0b234d] hover:text-brand-yellow active:scale-[0.98]"
            >
              <MagnifyingGlass size={18} weight="bold" />
              <span>Find My Ticket</span>
            </Link>
          </div>

          {registrationOpen && deadlineLabel && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-xs font-bold text-amber-300">
              <CalendarBlank size={15} weight="bold" />
              <span>Entries close {deadlineLabel}</span>
            </p>
          )}
        </div>

        {/* 3D Floating Official Haroon Bajaj × TKPL Championship Crest */}
        <div
          className="order-1 lg:order-2"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div
            className="relative mx-auto w-full max-w-[520px]"
            style={{ perspective: '1200px' }}
          >
            {/* Ambient Bajaj Royal Blue + Championship Gold Spotlight behind logo */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-[radial-gradient(circle,rgba(0,87,184,0.42)_0%,rgba(245,183,0,0.16)_48%,transparent_72%)] blur-3xl"
              style={reduceMotion ? undefined : { left: glowX }}
            />
            {/* Deep Volumetric Navy Shadow directly behind the logo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-[#020816]/90 blur-2xl transform translate-y-8"
            />
            <motion.div
              className="relative will-change-transform"
              style={
                reduceMotion
                  ? undefined
                  : { rotateX, rotateY, transformStyle: 'preserve-3d' }
              }
            >
              <div className={reduceMotion ? '' : 'brand-hero-float'}>
                <FullBrandLogo
                  className="w-full drop-shadow-[0_20px_32px_rgba(2,10,28,0.9)] drop-shadow-[0_0_45px_rgba(0,87,184,0.38)]"
                />
              </div>
            </motion.div>
            {/* Ground contact shadow */}
            <div
              aria-hidden="true"
              className="mx-auto mt-3 h-7 w-3/4 rounded-[50%] bg-[#020816]/85 blur-xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

const FeaturedBanner: React.FC = () => (
  <section aria-label="Official Tournament Announcement" className="relative border-b border-white/[0.08] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
    <div className="mx-auto max-w-5xl">
      <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-brand-surface/85 shadow-[0_16px_45px_rgba(0,12,35,0.65)] backdrop-blur-xl transition-all duration-300 hover:border-brand-gold/45 hover:shadow-[0_0_35px_rgba(245,183,0,0.22)]">
        <picture>
          <source srcSet="/assets/tournament-banner.webp" type="image/webp" />
          <img
            src="/assets/tournament-banner.jpeg"
            alt="Haroon Bajaj Presents TKPL Official League Tournament Banner"
            className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.01]"
            loading="eager"
          />
        </picture>
      </div>
    </div>
  </section>
);

const PRIZE_BANNERS = [
  {
    webp: '/assets/prize-pool-1.webp',
    jpeg: '/assets/prize-pool-1.jpeg',
    alt: 'TKPL Official Tournament Poster 1',
  },
  {
    webp: '/assets/prize-pool-2.webp',
    jpeg: '/assets/prize-pool-2.jpeg',
    alt: 'TKPL Official Tournament Poster 2',
  },
  {
    webp: '/assets/prize-pool-3.webp',
    jpeg: '/assets/prize-pool-3.jpeg',
    alt: 'TKPL Official Tournament Poster 3',
  },
];

const PrizePool: React.FC = () => (
  <section aria-label="Tournament prizes and highlights" className="relative border-b border-white/[0.08] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
    {/* Section Header */}
    <div className="mx-auto max-w-3xl text-center mb-10">
      <div className="inline-flex items-center gap-2 rounded-full border border-brand-yellow/35 bg-brand-yellow/10 px-3.5 py-1 text-[11px] font-bold tracking-[0.24em] text-brand-yellow uppercase shadow-[0_0_20px_rgba(245,183,0,0.18)]">
        <Trophy size={14} weight="fill" className="text-brand-yellow animate-pulse" />
        <span>Championship Rewards &amp; Posters</span>
      </div>
      <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.6)]">
        Tournament <span className="brand-text-gradient">Highlights</span>
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base font-medium leading-relaxed text-slate-300">
        Official league prize pool, champion trophies, and tournament schedule posters.
      </p>
    </div>

    {/* Vertical Posters Stack */}
    <div className="mx-auto max-w-4xl space-y-8 sm:space-y-10">
      {PRIZE_BANNERS.map((banner, index) => (
        <div
          key={banner.webp}
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-brand-surface/85 shadow-[0_16px_45px_rgba(0,12,35,0.65)] backdrop-blur-xl transition-all duration-300 hover:border-brand-gold/45 hover:shadow-[0_0_35px_rgba(245,183,0,0.22)]"
        >
          <picture>
            <source srcSet={banner.webp} type="image/webp" />
            <img
              src={banner.jpeg}
              alt={banner.alt}
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.015]"
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          </picture>
        </div>
      ))}
    </div>
  </section>
);

interface ClosingCtaProps {
  feeFormatted: string;
  registrationOpen: boolean;
}

const ClosingCta: React.FC<ClosingCtaProps> = ({ feeFormatted, registrationOpen }) => (
  <section className="relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
    <div className="mx-auto max-w-4xl">
      {/* Outer ambient glow */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-r from-[#0057b8]/35 via-brand-gold/20 to-[#e31b23]/15 blur-2xl opacity-75"
        />

        {/* Pure Frosted Glass Container */}
        <div className="relative overflow-hidden rounded-3xl border border-sky-300/20 bg-[#07193a]/75 px-6 py-12 text-center shadow-[inset_0_1px_2px_rgba(255,255,255,0.28),0_24px_60px_rgba(0,12,35,0.7)] backdrop-blur-2xl sm:px-12 sm:py-16">
          {/* Top Edge Specular Reflection Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/60 to-transparent"
          />
          {/* Subtle inner light bloom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-48 w-96 -translate-x-1/2 rounded-full bg-[#0057b8]/30 blur-3xl"
          />

          <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-[#040d1e]/60 px-3.5 py-1 text-[11px] font-bold tracking-[0.24em] text-brand-yellow uppercase backdrop-blur-md shadow-[0_0_15px_rgba(245,183,0,0.2)]">
            <Lightning size={14} weight="fill" />
            <span>{TITLE_SPONSOR_NAME} Presents TKPL</span>
          </div>

          <h2 className="mx-auto mt-4 max-w-xl font-display text-4xl sm:text-5xl lg:text-6xl uppercase leading-none font-black tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]">
            Ready to <span className="brand-text-gradient italic drop-shadow-[0_4px_24px_rgba(245,183,0,0.35)]">join the league</span>?
          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm sm:text-base font-medium leading-relaxed text-slate-200">
            Complete your player registration in 2 minutes, pay securely via UPI / Razorpay, and download your official receipt.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {registrationOpen ? (
              <Link
                to="/register"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-brand-lime px-8 py-4 text-sm font-black tracking-wide text-brand-ink uppercase shadow-[0_16px_40px_-14px_rgba(245,183,0,0.9)] transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
              >
                <UserPlus size={19} weight="bold" />
                <span>Register Now for {feeFormatted}</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-ink/15 transition-transform group-hover:translate-x-1">
                  <ArrowRight size={14} weight="bold" />
                </span>
              </Link>
            ) : (
              <span className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-full border border-white/25 bg-[#040d1e]/70 px-8 py-4 text-sm font-black tracking-wide text-slate-200 uppercase shadow-lg backdrop-blur-md sm:w-auto">
                Registrations closed
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  </section>
);
