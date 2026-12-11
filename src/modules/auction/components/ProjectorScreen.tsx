import React from 'react';
import {
  ArrowsOutSimple,
  Crown,
  Fire,
  Gavel,
  Lightning,
  MapPin,
  ShieldStar,
  Sparkle,
  SpeakerHigh,
  SpeakerSlash,
  Trophy,
  Warning,
} from '@phosphor-icons/react';
import { useAuction } from '../context/AuctionContext';
import { formatRupees } from '../lib/auctionEngine';
import { BRAND_LOGO_SRC, SponsorLogo, TITLE_SPONSOR_NAME } from '../../core/components/BrandLogo';

interface ProjectorScreenProps {
  onSwitchView?: (view: 'operator' | 'projector' | 'mobile' | 'obs' | 'squads') => void;
  isStandaloneProjector?: boolean;
}

export const ProjectorScreen: React.FC<ProjectorScreenProps> = ({
  onSwitchView,
  isStandaloneProjector = false,
}) => {
  const { players, state, activePlayer, teamMetrics, toggleSound } = useAuction();

  const soldCount = Object.keys(state.soldPlayers).length;
  const unsoldCount = Object.keys(state.unsoldPlayers).length;
  const availableCount = Math.max(0, players.length - soldCount - unsoldCount);

  const leadingTeamMetric = teamMetrics.find((m) => m.team.id === state.leadingTeamId) ?? null;
  const activeTrait = activePlayer ? state.playerTraits[activePlayer.reg_no] : null;

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#030b1a] text-white select-none">
      {/* Signature Haroon Bajaj × TKPL Top Broadcast Stripe */}
      <div
        aria-hidden="true"
        className="relative z-20 h-1.5 w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700]"
      />

      {/* Ambient Stadium Spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_-10%,rgba(0,87,184,0.32),transparent_65%),radial-gradient(ellipse_55%_45%_at_15%_50%,rgba(59,149,255,0.14),transparent_65%),radial-gradient(ellipse_55%_45%_at_85%_50%,rgba(245,183,0,0.14),transparent_65%)]"
      />

      {/* 1. TOP BROADCAST HEADER BAR */}
      <header className="relative z-10 flex items-center justify-between border-b border-amber-400/25 bg-[#040f24]/92 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <img
            src={BRAND_LOGO_SRC}
            alt="Haroon Bajaj Presents TKPL Logo"
            className="h-14 w-auto drop-shadow-[0_0_18px_rgba(0,87,184,0.5)]"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-black tracking-widest text-white uppercase shadow-[0_0_12px_rgba(220,38,38,0.8)]">
                <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                LIVE AUCTION
              </span>
              <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-xs font-black tracking-wider text-amber-300 uppercase">
                ROUND {state.round}
              </span>
              <span className="hidden lg:inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-[#040b18]/90 px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-amber-300 uppercase">
                <span>Title Sponsor:</span>
                <SponsorLogo className="h-4.5 w-auto" alt={TITLE_SPONSOR_NAME} />
              </span>
            </div>
            <h1 className="mt-0.5 font-display text-xl font-black tracking-wider text-white uppercase sm:text-2xl">
              {state.config.tournamentTitle}
            </h1>
          </div>
        </div>

        {/* Pool Metrics & Quick Controls */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/80 px-4 py-2 text-xs font-bold">
            <div>
              <span className="text-slate-400">AVAILABLE:</span>{' '}
              <span className="text-sm font-black text-white">{availableCount}</span>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">SOLD:</span>{' '}
              <span className="text-sm font-black text-emerald-400">{soldCount}</span>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">UNSOLD:</span>{' '}
              <span className="text-sm font-black text-rose-400">{unsoldCount}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            title="Toggle Stadium Audio Effects"
            className="rounded-xl border border-white/15 bg-white/5 p-2.5 text-slate-200 hover:bg-white/10"
          >
            {state.config.soundEnabled ? (
              <SpeakerHigh size={20} weight="fill" className="text-amber-400" />
            ) : (
              <SpeakerSlash size={20} className="text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title="Toggle Fullscreen Projector View"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/15 px-3.5 py-2 text-xs font-black uppercase text-amber-300 hover:bg-amber-400/25"
          >
            <ArrowsOutSimple size={18} weight="bold" />
            <span className="hidden sm:inline">Fullscreen</span>
          </button>

          {!isStandaloneProjector && onSwitchView && (
            <button
              type="button"
              onClick={() => onSwitchView('operator')}
              className="whitespace-nowrap rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold uppercase text-white hover:bg-white/20"
            >
              Operator Desk
            </button>
          )}
        </div>
      </header>

      {/* 2. CENTRAL STADIUM STAGE */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1650px] flex-1 flex-col justify-center px-6 py-4">
        {!activePlayer ? (
          /* IDLE / WELCOME SCREEN WHEN NO PLAYER IS ON THE BLOCK */
          <div className="flex flex-col items-center justify-center rounded-3xl border border-sky-400/25 bg-[#06132b]/80 p-10 text-center shadow-2xl backdrop-blur-xl">
            <img
              src={BRAND_LOGO_SRC}
              alt="Haroon Bajaj Presents TKPL Emblem"
              className="h-44 w-auto drop-shadow-[0_14px_38px_rgba(0,87,184,0.55)]"
            />
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-4 py-1 text-xs font-black tracking-widest text-amber-300 uppercase">
              <Trophy size={16} weight="fill" />
              <span>{TITLE_SPONSOR_NAME} Presents · Official Franchise Player Auction · Kadapa</span>
            </div>
            <h2 className="mt-3 font-display text-4xl font-black tracking-tight text-white uppercase sm:text-5xl">
              Waiting for Next Player on the Block
            </h2>
            <p className="mt-2 max-w-2xl text-base text-slate-300">
              {availableCount} approved players remaining in the pool · {soldCount} players assigned
              across {state.teams.length} franchises.
            </p>
          </div>
        ) : (
          /* ACTIVE PLAYER SPOTLIGHT CARD */
          <div className="relative grid items-stretch gap-6 lg:grid-cols-[400px_1fr] xl:grid-cols-[440px_1fr]">
            {/* LEFT: GIANT PLAYER PORTRAIT & CHIT BADGES */}
            <div className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-amber-400/45 bg-gradient-to-b from-slate-900 via-slate-950 to-black shadow-[0_0_50px_rgba(245,158,11,0.18)]">
              {/* Top Floating Badges (Chit #, U19, Trial Section) */}
              <div className="flex items-center justify-between gap-2 bg-slate-950/90 px-5 py-3.5 border-b border-white/10">
                <span className="rounded-xl bg-amber-400 px-3.5 py-1 font-mono text-xl font-black text-slate-950 shadow">
                  #{activePlayer.short_no}
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  {activeTrait?.isMarquee && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-purple-500/30 border border-purple-400/50 px-2.5 py-1 text-xs font-black text-purple-200 uppercase">
                      <Crown size={14} weight="fill" />
                      MARQUEE
                    </span>
                  )}
                  {activeTrait?.grade && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/25 border border-emerald-400/50 px-2.5 py-1 text-xs font-black text-emerald-300 uppercase">
                      <ShieldStar size={14} weight="fill" />
                      SEC {activeTrait.grade}
                    </span>
                  )}
                  {activePlayer.is_u19 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1 text-xs font-black text-slate-950 uppercase shadow-[0_0_15px_rgba(245,158,11,0.6)]">
                      <Fire size={14} weight="fill" />
                      UNDER-19
                    </span>
                  )}
                </div>
              </div>

              {/* Portrait Container */}
              <div className="relative flex-1 min-h-[340px] max-h-[450px] w-full overflow-hidden bg-slate-900 flex items-center justify-center">
                {activePlayer.photo_b64 ? (
                  <img
                    src={activePlayer.photo_b64}
                    alt={activePlayer.name}
                    className={`h-full w-full object-cover object-top transition-transform duration-300 ${
                      state.blockStatus === 'SPINNING' ? 'scale-105 blur-[1px]' : 'scale-100'
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-6xl font-black text-slate-700">
                    {activePlayer.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                {/* Role Ribbon at Bottom of Portrait */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 to-transparent p-4 pt-10">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-4 py-1 text-sm font-black tracking-wider text-slate-950 uppercase shadow">
                      <Lightning size={16} weight="fill" />
                      {activePlayer.role_label}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-300">
                      {activePlayer.reg_no}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: PLAYER DETAILS & HUGE LIVE BIDDING ARENA */}
            <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-slate-900/75 p-7 shadow-2xl backdrop-blur-xl">
              {/* Top Section: Name, Town, Age & Playing Style */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-sm font-bold text-slate-200">
                    <MapPin size={16} weight="fill" className="text-amber-400" />
                    <span>{activePlayer.locality}</span>
                    {activePlayer.age && (
                      <>
                        <span className="text-slate-600">•</span>
                        <span>{activePlayer.age} Yrs</span>
                      </>
                    )}
                  </div>

                  {state.blockStatus === 'SPINNING' && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-1.5 text-sm font-black text-slate-950 uppercase animate-pulse">
                      <Sparkle size={18} weight="fill" />
                      RANDOM LUCKY DRAW SPINNING...
                    </span>
                  )}
                  {state.blockStatus === 'GOING_ONCE' && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-1.5 text-base font-black text-slate-950 uppercase animate-bounce shadow-[0_0_25px_rgba(245,158,11,0.7)]">
                      <Warning size={20} weight="fill" />
                      GOING ONCE...
                    </span>
                  )}
                  {state.blockStatus === 'GOING_TWICE' && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-1.5 text-base font-black text-white uppercase animate-bounce shadow-[0_0_30px_rgba(220,38,38,0.9)]">
                      <Gavel size={20} weight="fill" />
                      GOING TWICE... FINAL CALL!
                    </span>
                  )}
                </div>

                {/* Giant Player Full Name */}
                <h2 className="mt-3 font-display text-4xl font-black tracking-tight text-white uppercase sm:text-5xl xl:text-6xl leading-[1.05]">
                  {activePlayer.name}
                </h2>

                {/* Batting, Bowling & Experience Pills */}
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3">
                    <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      Batting Style
                    </div>
                    <div className="mt-0.5 text-base font-black text-white">
                      🏏 {activePlayer.batting_label}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3">
                    <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      Bowling Style
                    </div>
                    <div className="mt-0.5 text-base font-black text-white">
                      ⚾ {activePlayer.bowling_label}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3">
                    <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      Profile &amp; Experience
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-amber-300">
                      🏆 {activePlayer.clean_exp}
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle Section: Giant Live Bid Display & Leading Franchise Box */}
              <div className="my-5 grid items-center gap-5 rounded-3xl border-2 border-amber-400/35 bg-slate-950/95 p-6 shadow-inner lg:grid-cols-[200px_1fr_320px]">
                {/* Base Price */}
                <div className="border-b border-white/10 pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
                  <div className="text-xs font-black tracking-widest text-slate-400 uppercase">
                    BASE PRICE
                  </div>
                  <div className="mt-1 font-display text-3xl font-black text-slate-200 sm:text-4xl">
                    {formatRupees(state.activeBasePrice)}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-400">
                    {activePlayer.role_label} Slab
                  </div>
                </div>

                {/* Live Highest Bid */}
                <div className="text-center">
                  <div className="text-xs font-black tracking-[0.2em] text-amber-400 uppercase">
                    {state.currentBid > 0 ? 'CURRENT HIGHEST BID' : 'OPENING BID AT BASE PRICE'}
                  </div>
                  <div className="mt-1 font-display text-6xl font-black tracking-tight text-lime-400 drop-shadow-[0_0_25px_rgba(132,204,22,0.35)] sm:text-7xl">
                    {formatRupees(state.currentBid > 0 ? state.currentBid : state.activeBasePrice)}
                  </div>
                </div>

                {/* Leading Franchise Card */}
                <div
                  className="flex flex-col items-center justify-center rounded-2xl border-2 p-4 text-center transition-all"
                  style={{
                    borderColor: leadingTeamMetric ? leadingTeamMetric.team.color : '#334155',
                    backgroundColor: leadingTeamMetric
                      ? `${leadingTeamMetric.team.color}22`
                      : 'rgba(15,23,42,0.7)',
                  }}
                >
                  <div className="text-[11px] font-black tracking-widest text-slate-300 uppercase">
                    {leadingTeamMetric ? 'LEADING FRANCHISE' : 'AWAITING FIRST PADDLE'}
                  </div>
                  {leadingTeamMetric ? (
                    <>
                      <div
                        className="mt-1.5 inline-flex items-center gap-2 rounded-xl px-3.5 py-1 text-lg font-black text-slate-950 uppercase shadow"
                        style={{ backgroundColor: leadingTeamMetric.team.color }}
                      >
                        <span>{leadingTeamMetric.team.shortName}</span>
                      </div>
                      <div className="mt-1.5 text-lg font-black text-white uppercase leading-tight">
                        {leadingTeamMetric.team.name}
                      </div>
                    </>
                  ) : (
                    <div className="mt-2 text-base font-bold text-slate-400">
                      No bids placed yet
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom of Card: Live Bid History Trail */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black tracking-wider text-slate-400 uppercase">
                    LIVE BID TRAIL:
                  </span>
                  {state.bidHistory.length === 0 ? (
                    <span className="text-xs text-slate-500">
                      Ready for opening paddle at {formatRupees(state.activeBasePrice)}
                    </span>
                  ) : (
                    state.bidHistory.slice(0, 5).map((b, idx) => (
                      <span
                        key={`${b.teamId}-${b.amount}-${idx}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                          idx === 0
                            ? 'border-amber-400 bg-amber-400/20 text-white'
                            : 'border-white/10 bg-slate-950 text-slate-400'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: b.teamColor }}
                        />
                        <span>{b.teamShortName}</span>
                        <span className="font-black text-amber-300">{formatRupees(b.amount)}</span>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* DRAMATIC SOLD / UNSOLD STAMP OVERLAY */}
            {(state.blockStatus === 'SOLD' || state.blockStatus === 'UNSOLD') && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-3xl bg-black/70 backdrop-blur-sm animate-fadeIn">
                {state.blockStatus === 'SOLD' && leadingTeamMetric ? (
                  <div
                    className="flex flex-col items-center rounded-3xl border-4 bg-slate-950/95 px-12 py-8 text-center shadow-[0_0_90px_rgba(245,158,11,0.7)] transform -rotate-2"
                    style={{ borderColor: leadingTeamMetric.team.color }}
                  >
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-1 text-sm font-black tracking-widest text-slate-950 uppercase">
                      <Gavel size={18} weight="fill" />
                      <span>HAMMER DOWN · OFFICIAL SALE</span>
                    </div>
                    <div className="mt-2 font-display text-7xl font-black tracking-wider text-amber-400 uppercase drop-shadow-[0_4px_20px_rgba(245,158,11,0.6)]">
                      SOLD!
                    </div>
                    <div className="mt-2 text-2xl font-black text-white uppercase">
                      {activePlayer.name} (#{activePlayer.short_no})
                    </div>
                    <div
                      className="mt-3 rounded-2xl px-6 py-2 text-2xl font-black text-slate-950 uppercase shadow-lg"
                      style={{ backgroundColor: leadingTeamMetric.team.color }}
                    >
                      {leadingTeamMetric.team.name}
                    </div>
                    <div className="mt-3 font-display text-5xl font-black text-lime-400">
                      {formatRupees(state.currentBid)}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center rounded-3xl border-4 border-rose-500 bg-slate-950/95 px-12 py-8 text-center shadow-[0_0_80px_rgba(244,63,94,0.6)] transform -rotate-3">
                    <div className="font-display text-7xl font-black tracking-widest text-rose-500 uppercase">
                      UNSOLD
                    </div>
                    <div className="mt-2 text-xl font-bold text-slate-200 uppercase">
                      {activePlayer.name} (#{activePlayer.short_no})
                    </div>
                    <div className="mt-1 text-xs font-semibold text-slate-400 uppercase">
                      Eligible for Accelerated Round 2 Re-Entry
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 3. BOTTOM 8-TEAM LIVE PURSE, SQUAD & U19 QUOTA SCOREBOARD DOCK */}
      <footer className="relative z-10 border-t border-amber-400/25 bg-slate-950/95 px-6 py-3 backdrop-blur-xl">
        <div
          className="mx-auto grid max-w-[1750px] gap-2.5"
          style={{
            gridTemplateColumns: `repeat(${Math.min(teamMetrics.length, 8)}, minmax(0, 1fr))`,
          }}
        >
          {teamMetrics.map((m) => {
            const isLeading = state.leadingTeamId === m.team.id;
            const u19Met = m.u19Count >= m.team.minU19Quota;
            return (
              <div
                key={m.team.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-3 transition-all ${
                  isLeading
                    ? 'border-2 border-amber-400 bg-amber-400/15 shadow-[0_0_25px_rgba(245,158,11,0.4)] -translate-y-1'
                    : 'border-white/10 bg-slate-900/90'
                }`}
              >
                {/* Top Color Strip */}
                <div
                  className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl"
                  style={{ backgroundColor: m.team.color }}
                />

                <div className="mt-1 flex items-center justify-between gap-1">
                  <span
                    className="rounded px-2 py-0.5 text-xs font-black text-slate-950 uppercase"
                    style={{ backgroundColor: m.team.color }}
                  >
                    {m.team.shortName}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] font-black ${
                      m.isSquadFull
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {m.filledSlots}/{m.team.maxSquadSize}
                  </span>
                </div>

                <div className="mt-1.5 truncate text-xs font-extrabold text-white uppercase">
                  {m.team.name}
                </div>

                <div className="mt-1 font-display text-lg font-black text-amber-300 sm:text-xl">
                  {formatRupees(m.remainingPurse)}
                </div>

                <div className="mt-1 flex items-center justify-between text-[10px] font-bold">
                  <span className="text-slate-400">Max: {formatRupees(m.maxAllowedBid)}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-black ${
                      u19Met
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : m.mustBuyU19Only
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    U19: {m.u19Count}/{m.team.minU19Quota}
                    {u19Met ? ' ✓' : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </footer>
    </div>
  );
};
