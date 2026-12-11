import React, { useMemo, useState } from 'react';
import {
  Crown,
  Fire,
  Gavel,
  Lightning,
  MagnifyingGlass,
  ShieldStar,
  UsersThree,
} from '@phosphor-icons/react';
import { useAuction } from '../context/AuctionContext';
import { filterAuctionPool, formatRupees, getPlayerBasePrice } from '../lib/auctionEngine';
import { BRAND_LOGO_SRC, TITLE_SPONSOR_NAME } from '../../core/components/BrandLogo';

interface MobileOwnerViewProps {
  onSwitchView?: (view: 'operator' | 'projector' | 'mobile' | 'obs' | 'squads') => void;
}

export const MobileOwnerView: React.FC<MobileOwnerViewProps> = ({ onSwitchView }) => {
  const { players, state, activePlayer, teamMetrics } = useAuction();

  const [activeTab, setActiveTab] = useState<'my_team' | 'all_teams' | 'pool'>('my_team');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(state.teams[0]?.id || 'team-1');
  const [roleFilter, setRoleFilter] = useState<
    'all' | 'marquee' | 'u19' | 'all_rounder' | 'batter' | 'bowler' | 'wicketkeeper'
  >('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const myTeamMetric =
    teamMetrics.find((m) => m.team.id === selectedTeamId) ?? teamMetrics[0] ?? null;
  const leadingTeamMetric = teamMetrics.find((m) => m.team.id === state.leadingTeamId) ?? null;

  const availablePool = useMemo(() => {
    return filterAuctionPool(players, state, {
      roleFilter,
      gradeFilter: 'all',
      statusTab: 'available',
      searchQuery,
    });
  }, [players, state, roleFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#030b1a] text-slate-100 pb-16">
      <div className="h-1 w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700]" />
      {/* Top Mobile Header */}
      <header className="sticky top-0 z-30 border-b border-amber-400/25 bg-[#06142e]/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={BRAND_LOGO_SRC} alt="Haroon Bajaj Presents TKPL" className="h-10 w-auto" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] font-black tracking-widest text-amber-400 uppercase">
                  TEAM OWNER LIVE VIEW · ROUND {state.round}
                </span>
              </div>
              <h1 className="text-sm font-black text-white uppercase">
                {TITLE_SPONSOR_NAME} Presents TKPL 2026
              </h1>
            </div>
          </div>

          {onSwitchView && (
            <button
              type="button"
              onClick={() => onSwitchView('operator')}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-bold text-slate-300"
            >
              Operator
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-xl p-4 space-y-4">
        {/* 1. LIVE ON THE BLOCK TICKER CARD */}
        <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-4 shadow-xl">
          <div className="flex items-center justify-between text-[10px] font-black tracking-widest text-amber-400 uppercase">
            <span>LIVE ON THE AUCTION BLOCK</span>
            <span>{state.blockStatus}</span>
          </div>

          {!activePlayer ? (
            <div className="py-4 text-center text-xs text-slate-400">
              Waiting for the auctioneer to bring the next player onto the block...
            </div>
          ) : (
            <div className="mt-2.5 flex items-center gap-3.5">
              {activePlayer.photo_b64 && (
                <img
                  src={activePlayer.photo_b64}
                  alt={activePlayer.name}
                  className="h-20 w-16 shrink-0 rounded-xl object-cover border border-amber-400/50"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-amber-400 px-2 py-0.5 font-mono text-xs font-black text-slate-950">
                    #{activePlayer.short_no}
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200">
                    {activePlayer.role_label}
                  </span>
                  {activePlayer.is_u19 && (
                    <span className="rounded bg-amber-500 px-2 py-0.5 text-[10px] font-black text-slate-950">
                      U19
                    </span>
                  )}
                </div>
                <div className="mt-1 truncate text-base font-black text-white uppercase">
                  {activePlayer.name}
                </div>
                <div className="text-[11px] text-slate-400">
                  📍 {activePlayer.locality} · {activePlayer.batting_label}
                </div>
                <div className="mt-1.5 flex items-baseline justify-between border-t border-white/10 pt-1.5">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase">Current Bid: </span>
                    <span className="text-lg font-black text-lime-400">
                      {formatRupees(
                        state.currentBid > 0 ? state.currentBid : state.activeBasePrice
                      )}
                    </span>
                  </div>
                  {leadingTeamMetric && (
                    <span
                      className="rounded px-2 py-0.5 text-[11px] font-black text-slate-950 uppercase"
                      style={{ backgroundColor: leadingTeamMetric.team.color }}
                    >
                      {leadingTeamMetric.team.shortName}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. MOBILE VIEW TABS */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-slate-900 p-1">
          {[
            { id: 'my_team', label: 'My Franchise' },
            { id: 'all_teams', label: 'All Purses' },
            { id: 'pool', label: `Unsold Pool (${availablePool.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`rounded-lg py-2 text-xs font-black uppercase transition ${
                activeTab === t.id
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: MY FRANCHISE SQUAD & PURSE CALCULATOR */}
        {activeTab === 'my_team' && myTeamMetric && (
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Select Your Franchise Team:
              </label>
              <select
                value={myTeamMetric.team.id}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2.5 text-sm font-black text-white"
              >
                {state.teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.shortName})
                  </option>
                ))}
              </select>
            </div>

            {/* Purse & Quota Summary Card */}
            <div
              className="rounded-2xl border-2 bg-slate-900/90 p-4 space-y-3"
              style={{ borderColor: myTeamMetric.team.color }}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-black uppercase text-white">
                  {myTeamMetric.team.name}
                </span>
                <span
                  className="rounded-lg px-2.5 py-0.5 text-xs font-black text-slate-950"
                  style={{ backgroundColor: myTeamMetric.team.color }}
                >
                  {myTeamMetric.team.shortName}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-slate-950 p-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Remaining Purse
                  </div>
                  <div className="mt-0.5 text-2xl font-black text-amber-300">
                    {formatRupees(myTeamMetric.remainingPurse)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Spent: {formatRupees(myTeamMetric.spentPurse)} /{' '}
                    {formatRupees(myTeamMetric.team.totalPurse)}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950 p-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Max Legal Bid Right Now
                  </div>
                  <div className="mt-0.5 text-2xl font-black text-emerald-400">
                    {formatRupees(myTeamMetric.maxAllowedBid)}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Reserves {formatRupees(myTeamMetric.reservedForOtherSlots)} for{' '}
                    {Math.max(0, myTeamMetric.remainingSlots - 1)} slots
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3.5 py-2.5 text-xs font-bold">
                <span>
                  Squad Slots:{' '}
                  <strong className="text-white">
                    {myTeamMetric.filledSlots} / {myTeamMetric.team.maxSquadSize}
                  </strong>
                </span>
                <span
                  className={`rounded-lg px-2.5 py-0.5 font-black ${
                    myTeamMetric.u19Count >= myTeamMetric.team.minU19Quota
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  U19 Quota: {myTeamMetric.u19Count} / {myTeamMetric.team.minU19Quota}
                  {myTeamMetric.u19Count >= myTeamMetric.team.minU19Quota ? ' ✓' : ''}
                </span>
              </div>
            </div>

            {/* Bought Roster List */}
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <h3 className="text-xs font-black uppercase text-slate-300 mb-3">
                Current Squad Roster ({myTeamMetric.roster.length} Players)
              </h3>
              {myTeamMetric.roster.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  No players acquired yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {myTeamMetric.roster.map(({ entry, player, effectiveIsU19 }, idx) => (
                    <div
                      key={entry.regNo}
                      className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-950 p-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xs font-mono font-bold text-slate-500">
                          {idx + 1}.
                        </span>
                        {player?.photo_b64 && (
                          <img
                            src={player.photo_b64}
                            alt={player.name}
                            className="h-10 w-8 rounded object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-black text-white">
                            #{player?.short_no} {player?.name || entry.regNo}
                          </div>
                          <div className="flex flex-wrap items-center gap-1 text-[10px] text-slate-400">
                            <span>{player?.role_label}</span>
                            <span>•</span>
                            <span className="text-amber-300">{entry.label}</span>
                            {effectiveIsU19 && (
                              <span className="rounded bg-amber-500/20 px-1.5 font-black text-amber-300">
                                U19
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 font-black text-sm text-emerald-400">
                        {formatRupees(entry.price)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ALL TEAMS STANDINGS */}
        {activeTab === 'all_teams' && (
          <div className="space-y-2.5">
            {teamMetrics.map((m) => (
              <div
                key={m.team.id}
                onClick={() => {
                  setSelectedTeamId(m.team.id);
                  setActiveTab('my_team');
                }}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900 p-3.5 cursor-pointer hover:border-amber-400/40"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-black text-slate-950"
                    style={{ backgroundColor: m.team.color }}
                  >
                    {m.team.shortName}
                  </span>
                  <div>
                    <div className="text-sm font-black text-white uppercase">{m.team.name}</div>
                    <div className="text-xs text-slate-400">
                      Squad: <strong className="text-white">{m.filledSlots}/{m.team.maxSquadSize}</strong> ·
                      U19: <strong className="text-amber-300">{m.u19Count}/{m.team.minU19Quota}</strong>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-black text-amber-300">
                    {formatRupees(m.remainingPurse)}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-bold">
                    Max Bid: {formatRupees(m.maxAllowedBid)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: SEARCH AVAILABLE POOL */}
        {activeTab === 'pool' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'u19', label: '🔥 U19' },
                { id: 'all_rounder', label: '⚡ All-Rounders' },
                { id: 'batter', label: '🏏 Batters' },
                { id: 'bowler', label: '⚾ Bowlers' },
                { id: 'wicketkeeper', label: '🧤 WKs' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setRoleFilter(c.id as typeof roleFilter)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    roleFilter === c.id
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'bg-slate-900 text-slate-300 border border-white/10'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <MagnifyingGlass
                size={15}
                className="pointer-events-none absolute top-3 left-3 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search available players by name, # or town..."
                className="w-full rounded-xl border border-white/15 bg-slate-900 py-2 pr-3 pl-9 text-xs text-white"
              />
            </div>

            <div className="space-y-2">
              {availablePool.slice(0, 80).map((p) => (
                <div
                  key={p.reg_no}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/80 p-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {p.photo_b64 && (
                      <img
                        src={p.photo_b64}
                        alt={p.name}
                        className="h-11 w-9 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-black text-white">
                        <span className="text-amber-400 font-mono">#{p.short_no}</span> {p.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {p.role_label} · 📍 {p.locality} {p.age ? `· ${p.age}y` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {p.is_u19 && (
                      <span className="block rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                        U19
                      </span>
                    )}
                    <span className="text-xs font-bold text-slate-300">
                      {formatRupees(getPlayerBasePrice(p, state))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
