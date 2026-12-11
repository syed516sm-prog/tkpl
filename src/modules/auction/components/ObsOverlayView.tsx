import React, { useState } from 'react';
import { Fire, Gavel, Lightning, MapPin } from '@phosphor-icons/react';
import { useAuction } from '../context/AuctionContext';
import { formatRupees } from '../lib/auctionEngine';
import { BRAND_LOGO_SRC, SponsorLogo, TITLE_SPONSOR_NAME } from '../../core/components/BrandLogo';

/**
 * YouTube Live / OBS Studio Lower-Third Broadcast Overlay (`/auction?view=obs`).
 * Transparent background by default so OBS Browser Source overlays cleanly onto live camera feeds.
 */
export const ObsOverlayView: React.FC = () => {
  const { state, activePlayer, teamMetrics } = useAuction();
  const [chromaGreen, setChromaGreen] = useState<boolean>(false);

  const leadingTeamMetric = teamMetrics.find((m) => m.team.id === state.leadingTeamId) ?? null;

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-end p-6 select-none ${
        chromaGreen ? 'bg-[#00ff00]' : 'bg-transparent'
      }`}
    >
      {/* Subtle Hover Helper for Camera Crew (Invisible when mouse leaves) */}
      <div className="fixed top-3 right-3 z-50 opacity-10 hover:opacity-100 transition-opacity flex gap-2">
        <button
          type="button"
          onClick={() => setChromaGreen(!chromaGreen)}
          className="rounded-lg bg-slate-900/90 border border-white/20 px-3 py-1.5 text-xs font-bold text-white"
        >
          {chromaGreen ? 'Switch to Transparent Alpha' : 'Switch to Chroma Green (#00FF00)'}
        </button>
      </div>

      <div className="mx-auto w-full max-w-6xl space-y-2">
        {/* Main Lower-Third Broadcast Graphic Bar */}
        {activePlayer ? (
          <div className="relative overflow-hidden rounded-2xl border-2 border-amber-400/70 bg-[#040f24]/95 text-white shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            <div className="h-1 w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700]" />
            <div className="grid items-center gap-4 p-4 md:grid-cols-[auto_1fr_240px_260px]">
              {/* 1. Player Portrait + Haroon Bajaj TKPL Badge */}
              <div className="flex items-center gap-3.5">
                <img src={BRAND_LOGO_SRC} alt="Haroon Bajaj Presents TKPL" className="h-16 w-auto" />
                {activePlayer.photo_b64 && (
                  <img
                    src={activePlayer.photo_b64}
                    alt={activePlayer.name}
                    className="h-20 w-16 rounded-xl object-cover border-2 border-amber-400"
                  />
                )}
              </div>

              {/* 2. Player Name & Role Details */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-amber-400 px-2.5 py-0.5 font-mono text-sm font-black text-slate-950">
                    #{activePlayer.short_no}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-lime-400 px-2.5 py-0.5 text-xs font-black text-slate-950 uppercase">
                    <Lightning size={12} weight="fill" />
                    {activePlayer.role_label}
                  </span>
                  {activePlayer.is_u19 && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-0.5 text-xs font-black text-slate-950 uppercase">
                      <Fire size={12} weight="fill" />
                      U19
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-300">
                    <MapPin size={13} weight="fill" className="text-amber-400" />
                    {activePlayer.locality}
                  </span>
                </div>
                <div className="mt-1 truncate font-display text-3xl font-black tracking-tight text-white uppercase">
                  {activePlayer.name}
                </div>
                <div className="text-xs font-semibold text-slate-300">
                  🏏 {activePlayer.batting_label} · ⚾ {activePlayer.bowling_label} · Base:{' '}
                  <strong className="text-amber-300">{formatRupees(state.activeBasePrice)}</strong>
                </div>
              </div>

              {/* 3. Live Bid Box */}
              <div className="rounded-xl border border-amber-400/30 bg-slate-900/90 px-4 py-2.5 text-center">
                <div className="text-[10px] font-black tracking-widest text-amber-400 uppercase">
                  {state.blockStatus === 'SOLD'
                    ? 'FINAL SOLD PRICE'
                    : state.currentBid > 0
                      ? 'CURRENT HIGHEST BID'
                      : 'BASE PRICE'}
                </div>
                <div className="font-display text-4xl font-black text-lime-400">
                  {formatRupees(state.currentBid > 0 ? state.currentBid : state.activeBasePrice)}
                </div>
              </div>

              {/* 4. Leading / Winning Team Box */}
              <div
                className="flex flex-col items-center justify-center rounded-xl border-2 px-4 py-2.5 text-center"
                style={{
                  borderColor: leadingTeamMetric ? leadingTeamMetric.team.color : '#334155',
                  backgroundColor: leadingTeamMetric
                    ? `${leadingTeamMetric.team.color}25`
                    : 'rgba(15,23,42,0.8)',
                }}
              >
                {state.blockStatus === 'SOLD' && leadingTeamMetric ? (
                  <>
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500 px-2.5 py-0.5 text-[11px] font-black text-slate-950 uppercase">
                      <Gavel size={12} weight="fill" />
                      SOLD TO
                    </span>
                    <span className="mt-1 truncate text-base font-black text-white uppercase">
                      {leadingTeamMetric.team.name}
                    </span>
                  </>
                ) : state.blockStatus === 'UNSOLD' ? (
                  <span className="text-xl font-black tracking-widest text-rose-500 uppercase">
                    UNSOLD
                  </span>
                ) : leadingTeamMetric ? (
                  <>
                    <span className="text-[10px] font-black tracking-widest text-slate-300 uppercase">
                      LEADING BIDDER
                    </span>
                    <span
                      className="mt-1 rounded px-2.5 py-0.5 text-xs font-black text-slate-950 uppercase"
                      style={{ backgroundColor: leadingTeamMetric.team.color }}
                    >
                      {leadingTeamMetric.team.shortName}
                    </span>
                    <span className="mt-0.5 truncate text-sm font-black text-white uppercase">
                      {leadingTeamMetric.team.name}
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-bold text-slate-400 uppercase">
                    Awaiting First Bid
                  </span>
                )}
              </div>
            </div>

            {/* Bottom Live Team Purse Strip */}
            <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#020816]/90 px-4 py-1.5 text-[11px] overflow-x-auto">
              <span className="inline-flex items-center gap-2 font-black text-amber-400 uppercase shrink-0">
                <SponsorLogo className="h-4 w-auto" alt={TITLE_SPONSOR_NAME} />
                <span>TKPL LIVE PURSES:</span>
              </span>
              <div className="flex items-center gap-4">
                {teamMetrics.map((m) => (
                  <div key={m.team.id} className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: m.team.color }}
                    />
                    <span className="font-black text-white">{m.team.shortName}:</span>
                    <span className="font-bold text-amber-300">
                      {formatRupees(m.remainingPurse)}
                    </span>
                    <span className="text-slate-400">
                      ({m.filledSlots}/{m.team.maxSquadSize})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Standings Strip when no player is on the block */
          <div className="overflow-hidden rounded-2xl border-2 border-amber-400/50 bg-[#040f24]/95 text-white shadow-2xl">
            <div className="h-1 w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700]" />
            <div className="flex items-center justify-between gap-4 px-5 py-3">
            <div className="flex items-center gap-3 shrink-0">
              <img src={BRAND_LOGO_SRC} alt="Haroon Bajaj Presents TKPL" className="h-12 w-auto" />
              <div>
                <div className="text-[10px] font-black tracking-widest text-amber-400 uppercase">
                  LIVE YOUTUBE BROADCAST · TITLE SPONSOR: {TITLE_SPONSOR_NAME.toUpperCase()}
                </div>
                <div className="text-sm font-black text-white uppercase">
                  Haroon Bajaj Presents TKPL 2026 Auction
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {teamMetrics.map((m) => (
                <div
                  key={m.team.id}
                  className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1"
                >
                  <span className="font-black" style={{ color: m.team.color }}>
                    {m.team.shortName}
                  </span>{' '}
                  <span className="font-bold text-amber-300">
                    {formatRupees(m.remainingPurse)}
                  </span>{' '}
                  <span className="text-[10px] text-slate-400">
                    ({m.filledSlots}/{m.team.maxSquadSize})
                  </span>
                </div>
              ))}
            </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
