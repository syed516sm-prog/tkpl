import React, { useMemo, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  Broadcast,
  CheckCircle,
  Crown,
  DeviceMobile,
  DownloadSimple,
  Fire,
  Gavel,
  Gear,
  Lightning,
  MagnifyingGlass,
  MonitorPlay,
  Shuffle,
  SpeakerHigh,
  SpeakerSlash,
  Star,
  Table,
  VideoCamera,
  Warning,
  XCircle,
} from '@phosphor-icons/react';
import { useAuction } from '../context/AuctionContext';
import {
  checkTeamBidEligibility,
  filterAuctionPool,
  findPlayerByChitInput,
  formatRupees,
  generateSquadsCsv,
  getIncrementForCurrentBid,
  getPlayerBasePrice,
} from '../lib/auctionEngine';
import type { TrialGrade } from '../types/auction';
import { TeamSetupModal } from './TeamSetupModal';
import { ReceiptQr } from '../../payments/components/ReceiptQr';
import { BRAND_LOGO_SRC, TITLE_SPONSOR_NAME } from '../../core/components/BrandLogo';

interface OperatorDeskProps {
  onSwitchView: (view: 'operator' | 'projector' | 'mobile' | 'obs' | 'squads') => void;
}

export const OperatorDesk: React.FC<OperatorDeskProps> = ({ onSwitchView }) => {
  const {
    players,
    state,
    activePlayer,
    teamMetrics,
    lanInfo,
    lastSavedAt,
    serverConnected,
    putPlayerOnBlock,
    triggerRandomDraw,
    placeTeamBid,
    setGoingStatus,
    markActivePlayerSold,
    markActivePlayerUnsold,
    undoLastAction,
    reopenPlayerToBlock,
    startUnsoldRound2,
    updatePlayerTrait,
    toggleSound,
  } = useAuction();

  // Filter states for the Player Queue
  const [roleFilter, setRoleFilter] = useState<
    'all' | 'marquee' | 'u19' | 'all_rounder' | 'batter' | 'bowler' | 'wicketkeeper'
  >('all');
  const [gradeFilter, setGradeFilter] = useState<
    'all' | 'A' | 'B' | 'C' | 'D' | 'present' | 'ungraded'
  >('all');
  const [statusTab, setStatusTab] = useState<'available' | 'unsold' | 'sold' | 'all'>('available');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Quick Chit # input box
  const [chitInput, setChitInput] = useState<string>('');
  const [operatorAlert, setOperatorAlert] = useState<string | null>(null);

  // Custom increment or jump bid state
  const [selectedStepOverride, setSelectedStepOverride] = useState<number | null>(null);
  const [jumpBidAmount, setJumpBidAmount] = useState<string>('');
  const [jumpBidTeamId, setJumpBidTeamId] = useState<string>(state.teams[0]?.id || 'team-1');
  const [dropRound2Base, setDropRound2Base] = useState<boolean>(true);

  // Modals
  const [setupModalOpen, setSetupModalOpen] = useState<boolean>(false);
  const [setupModalTab, setSetupModalTab] = useState<'teams' | 'preselect' | 'rules' | 'backup'>(
    'preselect'
  );
  const [wifiModalOpen, setWifiModalOpen] = useState<boolean>(false);

  const filteredPool = useMemo(() => {
    return filterAuctionPool(players, state, {
      roleFilter,
      gradeFilter,
      statusTab,
      searchQuery,
    });
  }, [players, state, roleFilter, gradeFilter, statusTab, searchQuery]);

  // Available candidates in the current Role + Grade filter (for Random Draw & Next in Queue)
  const availableInCurrentSet = useMemo(() => {
    return filterAuctionPool(players, state, {
      roleFilter,
      gradeFilter,
      statusTab: 'available',
      searchQuery: '',
    });
  }, [players, state, roleFilter, gradeFilter]);

  const soldCount = Object.keys(state.soldPlayers).length;
  const unsoldCount = Object.keys(state.unsoldPlayers).length;
  const availableTotal = Math.max(0, players.length - soldCount - unsoldCount);

  const leadingTeamMetric = teamMetrics.find((m) => m.team.id === state.leadingTeamId) ?? null;
  const autoIncrementStep = getIncrementForCurrentBid(state.currentBid, state.config.slabs);

  const showTempAlert = (msg: string) => {
    setOperatorAlert(msg);
    setTimeout(() => setOperatorAlert(null), 4000);
  };

  const handleChitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chitInput.trim()) return;
    const found = findPlayerByChitInput(players, chitInput);
    if (!found) {
      showTempAlert(`No player found matching Chit/Reg "${chitInput}"`);
      return;
    }
    if (state.soldPlayers[found.reg_no]) {
      showTempAlert(
        `${found.name} (#${found.short_no}) is already assigned/sold! Click "Re-Open" in Sold tab if you want to re-auction.`
      );
      return;
    }
    putPlayerOnBlock(found.reg_no);
    setChitInput('');
  };

  const handleNextInSet = () => {
    if (availableInCurrentSet.length === 0) {
      showTempAlert('No available players left in this filtered set!');
      return;
    }
    if (!activePlayer) {
      putPlayerOnBlock(availableInCurrentSet[0].reg_no);
      return;
    }
    const idx = availableInCurrentSet.findIndex((p) => p.reg_no === activePlayer.reg_no);
    const nextPlayer =
      idx >= 0 && idx + 1 < availableInCurrentSet.length
        ? availableInCurrentSet[idx + 1]
        : availableInCurrentSet[0];
    putPlayerOnBlock(nextPlayer.reg_no);
  };

  const handleTeamPaddleClick = (teamId: string) => {
    const res = placeTeamBid(teamId, {
      customIncrement: selectedStepOverride ?? undefined,
    });
    if (!res.ok && res.error) {
      showTempAlert(res.error);
    }
  };

  const handleJumpBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(jumpBidAmount);
    if (!amt || amt <= 0) return;
    const res = placeTeamBid(jumpBidTeamId, { customAmount: amt });
    if (!res.ok && res.error) {
      showTempAlert(res.error);
    } else {
      setJumpBidAmount('');
    }
  };

  const handleSoldClick = () => {
    const res = markActivePlayerSold();
    if (!res.ok && res.error) {
      showTempAlert(res.error);
    }
  };

  const handleExportCsv = () => {
    const csv = generateSquadsCsv(state, players);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TKPL_2026_Final_Team_Squads_Round${state.round}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openPopoutWindow = (view: 'projector' | 'obs', width = 1440, height = 900) => {
    window.open(
      `/auction?view=${view}`,
      `tkpl_${view}_window`,
      `width=${width},height=${height},menubar=no,toolbar=no,location=no,status=no`
    );
  };

  const mobileQrUrl =
    lanInfo?.mobileUrl || `${window.location.origin}/auction?view=mobile`;

  return (
    <div className="min-h-screen bg-[#030b1a] text-slate-100 flex flex-col">
      <div className="h-1 w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700]" />
      {/* 1. TOP OPERATOR COMMAND BAR */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/25 bg-[#06142e]/95 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <img src={BRAND_LOGO_SRC} alt="Haroon Bajaj Presents TKPL" className="h-11 w-auto" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-black tracking-wide text-white uppercase">
                {TITLE_SPONSOR_NAME} Presents TKPL · Operator Desk
              </span>
              <span className="rounded bg-amber-400/20 border border-amber-400/40 px-2 py-0.5 text-[11px] font-black text-amber-300">
                ROUND {state.round}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  serverConnected
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {serverConnected
                  ? `Local Server Synced${lastSavedAt ? ` (${lastSavedAt})` : ''}`
                  : 'Browser Offline Auto-Save'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              Pool: <strong className="text-white">{availableTotal} Available</strong> ·{' '}
              <strong className="text-emerald-400">{soldCount} Sold/Assigned</strong> ·{' '}
              <strong className="text-rose-400">{unsoldCount} Unsold</strong>
            </div>
          </div>
        </div>

        {/* Multi-Screen Launchers & Setup Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openPopoutWindow('projector', 1440, 900)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black uppercase text-slate-950 shadow-md hover:brightness-110"
          >
            <MonitorPlay size={16} weight="fill" />
            <span>Pop-Out Projector Window</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchView('projector')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/20"
          >
            <span>Projector Tab</span>
          </button>

          <button
            type="button"
            onClick={() => setWifiModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-400/20"
          >
            <DeviceMobile size={16} weight="fill" />
            <span>Owner Wi-Fi QR</span>
          </button>

          <button
            type="button"
            onClick={() => openPopoutWindow('obs', 1280, 340)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-400/20"
          >
            <VideoCamera size={16} weight="fill" />
            <span>OBS Live Overlay</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchView('squads')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-400/20"
          >
            <Table size={16} weight="bold" />
            <span>Team Squads ({soldCount})</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
          >
            <DownloadSimple size={15} weight="bold" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSetupModalTab('preselect');
              setSetupModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3 py-2 text-xs font-bold text-purple-200 hover:bg-purple-500/25"
          >
            <Gear size={16} weight="fill" />
            <span>Teams &amp; Pre-Select Setup</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            title="Toggle Audio"
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10"
          >
            {state.config.soundEnabled ? (
              <SpeakerHigh size={18} weight="fill" className="text-amber-400" />
            ) : (
              <SpeakerSlash size={18} />
            )}
          </button>
        </div>
      </header>

      {/* Alert Banner if operator hits a locked button */}
      {operatorAlert && (
        <div className="bg-amber-500/20 border-b border-amber-400/50 px-4 py-2 text-center text-xs font-black text-amber-200 flex items-center justify-center gap-2">
          <Warning size={16} weight="fill" className="text-amber-400" />
          <span>{operatorAlert}</span>
        </div>
      )}

      {/* 2. MAIN WORKSPACE: LEFT QUEUE & FILTERS + RIGHT LIVE BIDDING DESK */}
      <div className="grid flex-1 gap-4 p-4 lg:grid-cols-[410px_1fr]">
        {/* LEFT COLUMN: CHIT ENTRY, CATEGORY SETS, TRIAL GRADES & PLAYER QUEUE */}
        <aside className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/80 p-4 shadow-xl">
          {/* A. Physical Chit Number Quick Entry */}
          <form onSubmit={handleChitSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={chitInput}
                onChange={(e) => setChitInput(e.target.value)}
                placeholder="Type Chit # (e.g. 135) + Enter..."
                className="w-full rounded-xl border border-amber-400/40 bg-slate-950 px-3.5 py-2.5 text-sm font-bold text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black uppercase text-slate-950 shadow hover:brightness-110"
            >
              Spotlight #
            </button>
          </form>

          {/* B. Random Draw & Next Player Action Bar */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => triggerRandomDraw(availableInCurrentSet)}
              disabled={availableInCurrentSet.length === 0 || state.blockStatus === 'SPINNING'}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-lime-400 px-3 py-2.5 text-xs font-black uppercase text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-40"
            >
              <Shuffle size={16} weight="bold" />
              <span>Random Draw ({availableInCurrentSet.length})</span>
            </button>

            <button
              type="button"
              onClick={handleNextInSet}
              disabled={availableInCurrentSet.length === 0}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-black uppercase text-white transition hover:bg-white/20 disabled:opacity-40"
            >
              <span>Next in Set</span>
              <ArrowRight size={15} weight="bold" />
            </button>
          </div>

          {/* C. Category / Role Set Selector */}
          <div className="mt-3.5">
            <div className="text-[10px] font-black tracking-wider text-slate-400 uppercase mb-1.5">
              1. Category / Role Set
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Roles' },
                { id: 'marquee', label: '⭐ Marquee' },
                { id: 'u19', label: '🔥 Under-19' },
                { id: 'all_rounder', label: '⚡ All-Rounders' },
                { id: 'batter', label: '🏏 Batters' },
                { id: 'bowler', label: '⚾ Bowlers' },
                { id: 'wicketkeeper', label: '🧤 WKs' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setRoleFilter(cat.id as typeof roleFilter)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    roleFilter === cat.id
                      ? 'bg-amber-400 text-slate-950 font-black shadow'
                      : 'bg-slate-950 text-slate-300 border border-white/10 hover:bg-white/5'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* D. On-Ground Trial Section (A / B / C / D) Selector */}
          <div className="mt-3">
            <div className="text-[10px] font-black tracking-wider text-slate-400 uppercase mb-1.5">
              2. On-Ground Trial Grade Filter
            </div>
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'A', label: 'Sec A' },
                { id: 'B', label: 'Sec B' },
                { id: 'C', label: 'Sec C' },
                { id: 'D', label: 'Sec D' },
                { id: 'present', label: '✓ Present' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGradeFilter(g.id as typeof gradeFilter)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    gradeFilter === g.id
                      ? 'bg-emerald-400 text-slate-950 font-black'
                      : 'bg-slate-950 text-slate-300 border border-white/10 hover:bg-white/5'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* E. Pool Status Tabs & Search */}
          <div className="mt-3 flex items-center justify-between gap-1 border-b border-white/10 pb-2">
            {[
              { id: 'available', label: `Available (${availableTotal})` },
              { id: 'unsold', label: `Unsold (${unsoldCount})` },
              { id: 'sold', label: `Sold (${soldCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id as typeof statusTab)}
                className={`flex-1 rounded-lg py-1.5 text-center text-[11px] font-black uppercase transition ${
                  statusTab === tab.id
                    ? 'bg-white/15 text-white border border-white/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Unsold Round 2 Re-Entry Banner when viewing Unsold Tab or when Unsold > 0 */}
          {unsoldCount > 0 && statusTab === 'unsold' && (
            <div className="mt-2.5 rounded-xl border border-amber-400/35 bg-amber-400/10 p-3 space-y-2">
              <div className="text-xs font-black text-amber-300 uppercase">
                Accelerated Round {state.round + 1} Re-Entry
              </div>
              <label className="flex items-center gap-2 text-[11px] text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dropRound2Base}
                  onChange={(e) => setDropRound2Base(e.target.checked)}
                />
                <span>Drop all Round {state.round + 1} base prices to ₹1,000</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  const count = startUnsoldRound2(dropRound2Base);
                  setStatusTab('available');
                  showTempAlert(`Moved ${count} unsold players back into Available pool!`);
                }}
                className="w-full rounded-lg bg-amber-400 py-1.5 text-xs font-black uppercase text-slate-950 shadow hover:brightness-110"
              >
                Re-Enter All {unsoldCount} Unsold Players Now
              </button>
            </div>
          )}

          {/* Search inside filtered list */}
          <div className="relative mt-2.5">
            <MagnifyingGlass
              size={14}
              className="pointer-events-none absolute top-2.5 left-3 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${filteredPool.length} players by name, town, or #...`}
              className="w-full rounded-lg border border-white/10 bg-slate-950 py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-500"
            />
          </div>

          {/* F. Scrollable Filtered Player List */}
          <div className="mt-2.5 flex-1 space-y-1.5 overflow-y-auto max-h-[430px] pr-1">
            {filteredPool.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No players match the current category / grade filter.
              </div>
            ) : (
              filteredPool.slice(0, 120).map((p) => {
                const isOnBlock = state.activePlayerRegNo === p.reg_no;
                const soldInfo = state.soldPlayers[p.reg_no];
                const unsoldInfo = state.unsoldPlayers[p.reg_no];
                const trait = state.playerTraits[p.reg_no] || {
                  grade: '',
                  present: false,
                  isMarquee: false,
                  notes: '',
                };
                const basePrice = getPlayerBasePrice(p, state);

                return (
                  <div
                    key={p.reg_no}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2 transition ${
                      isOnBlock
                        ? 'border-amber-400 bg-amber-400/15'
                        : 'border-white/5 bg-slate-950/85 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {p.photo_b64 ? (
                        <img
                          src={p.photo_b64}
                          alt={p.name}
                          className="h-11 w-9 shrink-0 rounded-lg object-cover border border-white/10"
                        />
                      ) : (
                        <div className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold">
                          #{p.short_no}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black text-amber-400">
                            #{p.short_no}
                          </span>
                          <span className="truncate text-xs font-bold text-white">{p.name}</span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px]">
                          <span className="rounded bg-white/10 px-1.5 py-0.2 text-slate-300">
                            {p.role_label}
                          </span>
                          {p.is_u19 && (
                            <span className="rounded bg-amber-500/25 px-1.5 py-0.2 font-black text-amber-300">
                              U19
                            </span>
                          )}
                          <span className="text-slate-400">Base: {formatRupees(basePrice)}</span>
                        </div>
                        {/* Quick inline Marquee Star & Grade A/B/C/D buttons */}
                        <div className="mt-1 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updatePlayerTrait(p.reg_no, { isMarquee: !trait.isMarquee })
                            }
                            title="Toggle Marquee Star"
                            className={`rounded px-1 py-0.2 text-[10px] font-bold ${
                              trait.isMarquee
                                ? 'bg-purple-500 text-white'
                                : 'bg-white/5 text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            ★
                          </button>
                          {(['A', 'B', 'C', 'D'] as TrialGrade[]).map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() =>
                                updatePlayerTrait(p.reg_no, {
                                  grade: trait.grade === g ? '' : g,
                                })
                              }
                              className={`rounded px-1.5 py-0.2 text-[9px] font-black ${
                                trait.grade === g
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-white/5 text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {soldInfo || unsoldInfo ? (
                        <button
                          type="button"
                          onClick={() => reopenPlayerToBlock(p.reg_no)}
                          className="rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-[11px] font-black text-amber-300 hover:bg-amber-400/25"
                        >
                          Re-Open
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => putPlayerOnBlock(p.reg_no)}
                          className={`rounded-lg px-3 py-1.5 text-[11px] font-black uppercase transition ${
                            isOnBlock
                              ? 'bg-lime-400 text-slate-950'
                              : 'bg-amber-400/20 text-amber-300 border border-amber-400/40 hover:bg-amber-400 hover:text-slate-950'
                          }`}
                        >
                          {isOnBlock ? 'On Block' : 'Spotlight'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT COLUMN: ACTIVE PLAYER MONITOR, 1-CLICK TEAM PADDLES & HAMMER CONTROLS */}
        <section className="flex flex-col justify-between gap-4">
          {/* A. Active Player Live Monitor & Hammer Action Bar */}
          <div className="rounded-2xl border border-amber-400/30 bg-slate-900/90 p-5 shadow-xl">
            {!activePlayer ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-base font-bold text-slate-300">
                  No player is currently on the projector block.
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Type a Chit # on the left, click <strong>Random Draw</strong>, or click{' '}
                  <strong>Spotlight</strong> on any player in the list.
                </p>
              </div>
            ) : (
              <div className="grid items-center gap-5 xl:grid-cols-[1fr_320px_290px]">
                {/* Player Info Summary */}
                <div className="flex items-center gap-4">
                  {activePlayer.photo_b64 && (
                    <img
                      src={activePlayer.photo_b64}
                      alt={activePlayer.name}
                      className="h-24 w-20 shrink-0 rounded-2xl object-cover border-2 border-amber-400/60 shadow-lg"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-amber-400 px-2.5 py-0.5 font-mono text-sm font-black text-slate-950">
                        #{activePlayer.short_no}
                      </span>
                      <span className="rounded-lg bg-lime-400/20 border border-lime-400/40 px-2.5 py-0.5 text-xs font-black text-lime-300 uppercase">
                        {activePlayer.role_label}
                      </span>
                      {activePlayer.is_u19 && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-0.5 text-xs font-black text-slate-950 uppercase">
                          <Fire size={13} weight="fill" />
                          UNDER-19
                        </span>
                      )}
                      {state.playerTraits[activePlayer.reg_no]?.grade && (
                        <span className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-xs font-black text-emerald-300">
                          SEC {state.playerTraits[activePlayer.reg_no].grade}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-2xl font-black text-white uppercase">
                      {activePlayer.name}
                    </h2>
                    <p className="text-xs text-slate-300">
                      📍 {activePlayer.locality} · {activePlayer.age ? `${activePlayer.age} Yrs · ` : ''}
                      {activePlayer.batting_label} · {activePlayer.bowling_label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-amber-300/90 line-clamp-1">
                      🏆 {activePlayer.clean_exp}
                    </p>
                  </div>
                </div>

                {/* Live Bid Status Box */}
                <div className="rounded-2xl border border-white/15 bg-slate-950 p-4 text-center">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                    <span>BASE: {formatRupees(state.activeBasePrice)}</span>
                    <span>
                      AUTO STEP: +{formatRupees(selectedStepOverride ?? autoIncrementStep)}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-4xl font-black text-lime-400">
                    {formatRupees(state.currentBid > 0 ? state.currentBid : state.activeBasePrice)}
                  </div>
                  <div className="mt-1 truncate text-xs font-black uppercase">
                    {leadingTeamMetric ? (
                      <span style={{ color: leadingTeamMetric.team.color }}>
                        Leading: {leadingTeamMetric.team.name} ({leadingTeamMetric.team.shortName})
                      </span>
                    ) : (
                      <span className="text-slate-500">No Paddle Raised Yet</span>
                    )}
                  </div>
                </div>

                {/* Hammer Actions: Going Once / Twice / SOLD / UNSOLD / Undo */}
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGoingStatus('GOING_ONCE')}
                      className={`rounded-xl border px-3 py-2 text-xs font-black uppercase transition ${
                        state.blockStatus === 'GOING_ONCE'
                          ? 'border-amber-400 bg-amber-400 text-slate-950'
                          : 'border-amber-400/40 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20'
                      }`}
                    >
                      🔔 Going Once
                    </button>
                    <button
                      type="button"
                      onClick={() => setGoingStatus('GOING_TWICE')}
                      className={`rounded-xl border px-3 py-2 text-xs font-black uppercase transition ${
                        state.blockStatus === 'GOING_TWICE'
                          ? 'border-orange-500 bg-orange-500 text-white'
                          : 'border-orange-400/40 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20'
                      }`}
                    >
                      🚨 Going Twice
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSoldClick}
                      disabled={!state.leadingTeamId || state.blockStatus === 'SOLD'}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-3 text-sm font-black uppercase text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-40"
                    >
                      <Gavel size={18} weight="fill" />
                      <span>MARK SOLD!</span>
                    </button>

                    <button
                      type="button"
                      onClick={markActivePlayerUnsold}
                      disabled={state.blockStatus === 'UNSOLD'}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-3 text-sm font-black uppercase text-white shadow-lg transition hover:brightness-110 disabled:opacity-40"
                    >
                      <XCircle size={18} weight="fill" />
                      <span>UNSOLD</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Increment Step Selector & Undo Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-black uppercase text-slate-400 mr-1">
                  Paddle Step:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedStepOverride(null)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    selectedStepOverride === null
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'bg-slate-950 text-slate-300 border border-white/10'
                  }`}
                >
                  Auto Slab (+{formatRupees(autoIncrementStep)})
                </button>
                {[100, 200, 250, 500, 1000, 2000].map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setSelectedStepOverride(step)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      selectedStepOverride === step
                        ? 'bg-amber-400 text-slate-950 font-black'
                        : 'bg-slate-950 text-slate-300 border border-white/10 hover:bg-white/5'
                    }`}
                  >
                    +{formatRupees(step)}
                  </button>
                ))}
              </div>

              {/* Custom Jump Bid & Undo Button */}
              <div className="flex flex-wrap items-center gap-2">
                <form onSubmit={handleJumpBidSubmit} className="flex items-center gap-1.5">
                  <select
                    value={jumpBidTeamId}
                    onChange={(e) => setJumpBidTeamId(e.target.value)}
                    className="rounded-lg border border-white/15 bg-slate-950 px-2 py-1 text-xs font-bold text-white"
                  >
                    {state.teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.shortName}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step={100}
                    value={jumpBidAmount}
                    onChange={(e) => setJumpBidAmount(e.target.value)}
                    placeholder="Jump ₹..."
                    className="w-24 rounded-lg border border-white/15 bg-slate-950 px-2.5 py-1 text-xs font-bold text-white"
                  />
                  <button
                    type="submit"
                    disabled={!activePlayer || !jumpBidAmount}
                    className="rounded-lg border border-amber-400/40 bg-amber-400/15 px-2.5 py-1 text-xs font-black text-amber-300 hover:bg-amber-400/25 disabled:opacity-40"
                  >
                    Jump Bid
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    const undone = undoLastAction();
                    if (!undone) showTempAlert('Nothing to undo!');
                  }}
                  disabled={!state.undoStack || state.undoStack.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-black text-white hover:bg-white/20 disabled:opacity-35"
                >
                  <ArrowCounterClockwise size={15} weight="bold" />
                  <span>
                    Undo{' '}
                    {state.undoStack?.[0] ? `(${state.undoStack[0].label.slice(0, 18)})` : ''}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* B. 1-CLICK FRANCHISE TEAM BIDDING PADDLES GRID */}
          <div className="flex-1 rounded-2xl border border-white/10 bg-slate-900/75 p-4 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black tracking-wider text-slate-300 uppercase">
                1-Click Franchise Bidding Paddles (Click Team Card When Paddle Is Raised)
              </h3>
              <span className="text-[11px] text-slate-400">
                Max-Bid Reserve Lock (₹1,000/slot) &amp; Mandatory 2-U19 Quota Guardrails Active
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {teamMetrics.map((m, idx) => {
                const isLeading = state.leadingTeamId === m.team.id;
                const customNextAmt =
                  selectedStepOverride && activePlayer
                    ? !state.leadingTeamId || state.currentBid <= 0
                      ? state.activeBasePrice + selectedStepOverride
                      : state.currentBid + selectedStepOverride
                    : undefined;

                const eligibility = checkTeamBidEligibility(
                  m,
                  activePlayer,
                  state,
                  customNextAmt
                );
                const u19Met = m.u19Count >= m.team.minU19Quota;

                return (
                  <button
                    key={m.team.id}
                    type="button"
                    onClick={() => handleTeamPaddleClick(m.team.id)}
                    disabled={!eligibility.canBid}
                    className={`group relative flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all ${
                      isLeading
                        ? 'border-amber-400 bg-amber-400/15 shadow-[0_0_25px_rgba(245,158,11,0.3)]'
                        : eligibility.canBid
                          ? 'border-white/15 bg-slate-950/90 hover:border-amber-400/70 hover:bg-slate-900 active:scale-[0.98]'
                          : 'border-white/5 bg-slate-950/40 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    {/* Top Team Color Bar */}
                    <div
                      className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl"
                      style={{ backgroundColor: m.team.color }}
                    />

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-lg px-2.5 py-0.5 text-xs font-black text-slate-950 uppercase"
                            style={{ backgroundColor: m.team.color }}
                          >
                            {m.team.shortName}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500">#{idx + 1}</span>
                        </div>
                        <span className="rounded-lg bg-white/10 px-2 py-0.5 text-xs font-black text-white">
                          Squad: {m.filledSlots}/{m.team.maxSquadSize}
                        </span>
                      </div>

                      <div className="mt-2 truncate text-sm font-black text-white uppercase">
                        {m.team.name}
                      </div>

                      {/* Purse & Max Bid Stats */}
                      <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-slate-900/90 p-2.5 text-xs">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase">Purse Left</div>
                          <div className="font-black text-amber-300">
                            {formatRupees(m.remainingPurse)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase">Max Legal Bid</div>
                          <div className="font-black text-emerald-400">
                            {formatRupees(m.maxAllowedBid)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* U19 Quota & Action Button Footer */}
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${
                            u19Met
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : m.mustBuyU19Only
                                ? 'bg-rose-600 text-white'
                                : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          <Fire size={12} weight="fill" />
                          <span>
                            U19: {m.u19Count}/{m.team.minU19Quota}
                            {u19Met ? ' ✓' : m.mustBuyU19Only ? ' (MUST BUY U19!)' : ''}
                          </span>
                        </span>
                        <span className="text-slate-400">{m.remainingSlots} slots left</span>
                      </div>

                      {isLeading ? (
                        <div className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-black uppercase text-slate-950">
                          <Crown size={15} weight="fill" />
                          <span>HOLDING BID ({formatRupees(state.currentBid)})</span>
                        </div>
                      ) : eligibility.canBid ? (
                        <div className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-lime-400 py-2 text-xs font-black uppercase text-slate-950 shadow group-hover:brightness-110">
                          <Lightning size={15} weight="fill" />
                          <span>RAISE BID TO {formatRupees(eligibility.nextBidAmount)}</span>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-center text-[10px] font-bold text-rose-300 leading-tight">
                          {eligibility.reason}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* TEAM & PRE-SELECTED SETUP MODAL */}
      <TeamSetupModal
        open={setupModalOpen}
        onClose={() => setSetupModalOpen(false)}
        initialTab={setupModalTab}
      />

      {/* HALL WI-FI QR CODE MODAL FOR TEAM OWNERS */}
      {wifiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-slate-950 p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300 border border-cyan-400/30">
              <Broadcast size={26} weight="fill" />
            </div>
            <h3 className="mt-3 text-lg font-black uppercase text-white">
              Team Owner Live Wi-Fi Dashboard
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Connect Team Owners&apos; phones to the same Hall Wi-Fi router as this laptop and scan
              this QR code to view live team purses, U19 quotas, and full squads!
            </p>

            <div className="my-5 flex justify-center">
              <div className="rounded-2xl border-4 border-amber-400 bg-white p-3 shadow-xl">
                <ReceiptQr value={mobileQrUrl} size={180} label="Team Owner Mobile Live URL" />
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900 p-3 text-xs font-mono text-cyan-300 break-all">
              {mobileQrUrl}
            </div>

            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setWifiModalOpen(false);
                  onSwitchView('mobile');
                }}
                className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black uppercase text-slate-950"
              >
                Preview Mobile View
              </button>
              <button
                type="button"
                onClick={() => setWifiModalOpen(false)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
