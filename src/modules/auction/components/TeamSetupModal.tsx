import React, { useMemo, useState } from 'react';
import {
  CheckCircle,
  DownloadSimple,
  Gear,
  Plus,
  ShieldCheck,
  Sparkle,
  Trash,
  UploadSimple,
  UsersThree,
  Warning,
  X,
} from '@phosphor-icons/react';
import { useAuction } from '../context/AuctionContext';
import type { AcquisitionType, AuctionConfig, FranchiseTeam } from '../types/auction';
import { formatRupees, TEAM_COLOR_PALETTE } from '../lib/auctionEngine';

interface TeamSetupModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: 'teams' | 'preselect' | 'rules' | 'backup';
}

export const TeamSetupModal: React.FC<TeamSetupModalProps> = ({
  open,
  onClose,
  initialTab = 'preselect',
}) => {
  const {
    players,
    playerByRegNo,
    state,
    teamMetrics,
    assignPreSelected,
    removeSoldOrPreSelected,
    updateTeamsAndConfig,
    importTrialGrades,
    resetAuction,
    importFullStateJson,
  } = useAuction();

  const [activeTab, setActiveTab] = useState<'teams' | 'preselect' | 'rules' | 'backup'>(
    initialTab
  );

  // Draft state for Teams & Rules editing
  const [draftTeams, setDraftTeams] = useState<FranchiseTeam[]>(() => state.teams);
  const [draftConfig, setDraftConfig] = useState<AuctionConfig>(() => state.config);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Pre-selected assignment form state
  const [selectedTeamId, setSelectedTeamId] = useState<string>(state.teams[0]?.id || 'team-1');
  const [acqType, setAcqType] = useState<AcquisitionType>('iconic');
  const [prePrice, setPrePrice] = useState<number>(10000);
  const [playerSearch, setPlayerSearch] = useState<string>('');
  const [selectedPlayerRegNo, setSelectedPlayerRegNo] = useState<string>('');
  const [forceU19Badge, setForceU19Badge] = useState<boolean>(false);

  const handleAcqTypeChange = (nextType: AcquisitionType) => {
    setAcqType(nextType);
    if (nextType === 'iconic' || nextType === 'captain') {
      setPrePrice(10000);
      setForceU19Badge(false);
    } else if (nextType === 'pre_u19') {
      setPrePrice(1000);
      setForceU19Badge(true);
    } else {
      setPrePrice(2000);
      setForceU19Badge(false);
    }
  };

  const filteredCandidates = useMemo(() => {
    const q = playerSearch.trim().toLowerCase();
    const available = players.filter((p) => !state.soldPlayers[p.reg_no]);
    if (!q) return available.slice(0, 40);
    return available
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.short_no.toLowerCase().includes(q) ||
          p.reg_no.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [players, state.soldPlayers, playerSearch]);

  if (!open) return null;

  const handleAddTeam = () => {
    const nextIdx = draftTeams.length + 1;
    const newTeam: FranchiseTeam = {
      id: `team-${Date.now().toString(36)}-${nextIdx}`,
      name: `Franchise Team ${nextIdx}`,
      shortName: `TM${nextIdx}`,
      ownerName: `Owner ${nextIdx}`,
      color: TEAM_COLOR_PALETTE[(nextIdx - 1) % TEAM_COLOR_PALETTE.length],
      logoUrl: '',
      totalPurse: draftConfig.defaultTeamPurse,
      maxSquadSize: draftConfig.defaultSquadSize,
      minU19Quota: draftConfig.defaultMinU19,
    };
    setDraftTeams([...draftTeams, newTeam]);
  };

  const handleRemoveTeam = (teamId: string) => {
    if (draftTeams.length <= 2) return;
    setDraftTeams(draftTeams.filter((t) => t.id !== teamId));
  };

  const handleSaveTeamsAndRules = () => {
    updateTeamsAndConfig(draftTeams, draftConfig);
    setSaveMessage('Saved Teams & Tournament Rules!');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleAssignPreSelected = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayerRegNo || !selectedTeamId) return;
    const p = playerByRegNo.get(selectedPlayerRegNo);
    const effectiveU19 = acqType === 'pre_u19' || forceU19Badge || Boolean(p?.is_u19);
    assignPreSelected({
      regNo: selectedPlayerRegNo,
      teamId: selectedTeamId,
      price: prePrice,
      acquisitionType: acqType,
      isU19Override: effectiveU19,
    });
    setSelectedPlayerRegNo('');
    setPlayerSearch('');
    setSaveMessage(`Assigned ${p?.name || selectedPlayerRegNo} to squad!`);
    setTimeout(() => setSaveMessage(null), 2500);
  };

  const handleDownloadFullBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TKPL_2026_Auction_Backup_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-400/30 bg-slate-950 text-slate-100 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400 border border-amber-400/30">
              <Gear size={22} weight="fill" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-wide text-white uppercase">
                TKPL 2026 · Franchise Teams, Pre-Selected Players &amp; Rules Setup
              </h2>
              <p className="text-xs text-slate-400">
                Assign Iconic (₹10K), Captain (₹10K), &amp; Pre-Picked U19 players, or edit team
                purses &amp; bid slabs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-900/50 px-6 py-2.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('preselect')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold uppercase transition ${
                activeTab === 'preselect'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Sparkle size={15} weight="fill" />
              <span>1. Pre-Selected Players (Iconic / Captain / U19)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftTeams(state.teams);
                setDraftConfig(state.config);
                setActiveTab('teams');
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold uppercase transition ${
                activeTab === 'teams'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <UsersThree size={15} weight="fill" />
              <span>2. Franchise Teams ({state.teams.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftTeams(state.teams);
                setDraftConfig(state.config);
                setActiveTab('rules');
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold uppercase transition ${
                activeTab === 'rules'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <ShieldCheck size={15} weight="fill" />
              <span>3. Purse, Base Prices &amp; Slabs</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold uppercase transition ${
                activeTab === 'backup'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <UploadSimple size={15} weight="bold" />
              <span>4. Trial Grades Import &amp; Backup</span>
            </button>
          </div>

          {saveMessage && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
              <CheckCircle size={14} weight="fill" />
              <span>{saveMessage}</span>
            </span>
          )}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: PRE-SELECTED PLAYERS (ICONIC / CAPTAIN / PRE-PICKED U19) */}
          {activeTab === 'preselect' && (
            <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
              {/* Left Form: Assign Pre-Selected Player */}
              <form
                onSubmit={handleAssignPreSelected}
                className="space-y-4 rounded-xl border border-white/10 bg-slate-900/70 p-5"
              >
                <h3 className="text-sm font-black tracking-wide text-amber-400 uppercase">
                  Assign Pre-Selected Player to Team
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Lock in a team&apos;s <strong>Iconic Player (₹10,000)</strong>,{' '}
                  <strong>Captain (₹10,000)</strong>, or an{' '}
                  <strong>already-selected U19 player</strong> before live bidding begins.
                </p>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                    1. Select Franchise Team
                  </label>
                  <select
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm font-bold text-white"
                  >
                    {state.teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.shortName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                    2. Pre-Selection Category
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'iconic', label: '⭐ Iconic (₹10K)' },
                      { id: 'captain', label: '👑 Captain (₹10K)' },
                      { id: 'pre_u19', label: '🔥 Pre-Selected U19' },
                      { id: 'pre_selected', label: '📌 Other Retained' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleAcqTypeChange(opt.id as AcquisitionType)}
                        className={`rounded-lg border px-2.5 py-2 text-left text-xs font-bold transition ${
                          acqType === opt.id
                            ? 'border-amber-400 bg-amber-400/20 text-amber-300'
                            : 'border-white/10 bg-slate-950 text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                    3. Purse Amount to Deduct (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={prePrice}
                    onChange={(e) => setPrePrice(Number(e.target.value))}
                    className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-sm font-black text-amber-300"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {[10000, 5000, 2000, 1000, 0].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPrePrice(preset)}
                        className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-slate-300 hover:bg-white/15"
                      >
                        {formatRupees(preset)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                    4. Find &amp; Pick Registered Player
                  </label>
                  <input
                    type="text"
                    value={playerSearch}
                    onChange={(e) => setPlayerSearch(e.target.value)}
                    placeholder="Type Chit # (e.g. 0135), Name, or Town..."
                    className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                  />
                  <div className="mt-2 max-h-44 overflow-y-auto rounded-lg border border-white/10 bg-slate-950 divide-y divide-white/5">
                    {filteredCandidates.map((p) => {
                      const isSelected = selectedPlayerRegNo === p.reg_no;
                      return (
                        <button
                          key={p.reg_no}
                          type="button"
                          onClick={() => {
                            setSelectedPlayerRegNo(p.reg_no);
                            if (p.is_u19) setForceU19Badge(true);
                          }}
                          className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition ${
                            isSelected
                              ? 'bg-amber-400/20 text-amber-200 font-bold'
                              : 'text-slate-300 hover:bg-white/5'
                          }`}
                        >
                          <div className="truncate pr-2">
                            <span className="font-mono font-bold text-amber-400">
                              #{p.short_no}
                            </span>{' '}
                            <span>{p.name}</span>{' '}
                            <span className="text-[10px] text-slate-400">({p.locality})</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {p.is_u19 && (
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                                U19
                              </span>
                            )}
                            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">
                              {p.role_label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={forceU19Badge}
                    onChange={(e) => setForceU19Badge(e.target.checked)}
                    className="rounded border-white/20 bg-slate-950 text-amber-400"
                  />
                  <span>Count this player toward the Team&apos;s Mandatory 2-U19 Quota</span>
                </label>

                <button
                  type="submit"
                  disabled={!selectedPlayerRegNo}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-black uppercase text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-40"
                >
                  <Plus size={16} weight="bold" />
                  <span>Assign Player to Team Squad</span>
                </button>
              </form>

              {/* Right Overview: All Teams Pre-Selected & Current Rosters */}
              <div className="space-y-3">
                <h3 className="text-sm font-black tracking-wide text-white uppercase">
                  Team-Wise Pre-Selected &amp; Assigned Players Overview
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {teamMetrics.map((m) => (
                    <div
                      key={m.team.id}
                      className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: m.team.color }}
                          />
                          <span className="text-xs font-black text-white uppercase">
                            {m.team.name}
                          </span>
                        </div>
                        <div className="text-right text-[11px]">
                          <span className="font-bold text-amber-300">
                            Purse Left: {formatRupees(m.remainingPurse)}
                          </span>
                          <span className="ml-2 text-slate-400">
                            ({m.filledSlots}/{m.team.maxSquadSize} · U19: {m.u19Count}/
                            {m.team.minU19Quota})
                          </span>
                        </div>
                      </div>

                      {m.roster.length === 0 ? (
                        <p className="py-3 text-center text-[11px] text-slate-500">
                          No Iconic, Captain, or Pre-Selected players assigned yet.
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-1.5 max-h-36 overflow-y-auto">
                          {m.roster.map(({ entry, player, effectiveIsU19 }) => (
                            <li
                              key={entry.regNo}
                              className="flex items-center justify-between rounded-lg bg-slate-950/80 px-2.5 py-1.5 text-xs"
                            >
                              <div className="truncate pr-2">
                                <span className="font-mono text-[11px] text-amber-400">
                                  #{player?.short_no || entry.regNo}
                                </span>{' '}
                                <span className="font-bold text-white">
                                  {player?.name || entry.regNo}
                                </span>
                                <span className="ml-1.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
                                  {entry.label}
                                </span>
                                {effectiveIsU19 && (
                                  <span className="ml-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                                    U19
                                  </span>
                                )}
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span className="font-bold text-emerald-400">
                                  {formatRupees(entry.price)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeSoldOrPreSelected(entry.regNo)}
                                  title="Remove & refund purse"
                                  className="text-red-400 hover:text-red-300"
                                >
                                  <Trash size={14} weight="bold" />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FRANCHISE TEAMS EDITOR */}
          {activeTab === 'teams' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-400">
                  Customize franchise names, 3-letter short codes, colors, total purse (default
                  ₹80,000), squad size (15), and mandatory U19 quota (2).
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleAddTeam}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400/25"
                  >
                    <Plus size={14} weight="bold" />
                    <span>Add Franchise Team</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTeamsAndRules}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-black uppercase text-slate-950 shadow hover:brightness-110"
                  >
                    <CheckCircle size={15} weight="fill" />
                    <span>Save Team Changes</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {draftTeams.map((team, idx) => (
                  <div
                    key={team.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-white/10 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-amber-400">
                        Franchise #{idx + 1}
                      </span>
                      {draftTeams.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTeam(team.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-red-400 hover:text-red-300"
                        >
                          <Trash size={13} />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-[1fr_90px_48px] gap-2">
                      <div>
                        <label className="block text-[10px] uppercase text-slate-400">
                          Team Name
                        </label>
                        <input
                          type="text"
                          value={team.name}
                          onChange={(e) => {
                            const next = [...draftTeams];
                            next[idx] = { ...team, name: e.target.value };
                            setDraftTeams(next);
                          }}
                          className="w-full rounded border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-slate-400">
                          Short Code
                        </label>
                        <input
                          type="text"
                          maxLength={5}
                          value={team.shortName}
                          onChange={(e) => {
                            const next = [...draftTeams];
                            next[idx] = { ...team, shortName: e.target.value.toUpperCase() };
                            setDraftTeams(next);
                          }}
                          className="w-full rounded border border-white/15 bg-slate-950 px-2.5 py-1.5 text-xs font-black uppercase text-amber-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-slate-400">Color</label>
                        <input
                          type="color"
                          value={team.color}
                          onChange={(e) => {
                            const next = [...draftTeams];
                            next[idx] = { ...team, color: e.target.value };
                            setDraftTeams(next);
                          }}
                          className="h-8 w-full cursor-pointer rounded border border-white/15 bg-slate-950"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] uppercase text-slate-400">
                          Total Purse (₹)
                        </label>
                        <input
                          type="number"
                          step={1000}
                          value={team.totalPurse}
                          onChange={(e) => {
                            const next = [...draftTeams];
                            next[idx] = { ...team, totalPurse: Number(e.target.value) };
                            setDraftTeams(next);
                          }}
                          className="w-full rounded border border-white/15 bg-slate-950 px-2.5 py-1 text-xs font-bold text-emerald-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-slate-400">
                          Squad Size
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={team.maxSquadSize}
                          onChange={(e) => {
                            const next = [...draftTeams];
                            next[idx] = { ...team, maxSquadSize: Number(e.target.value) };
                            setDraftTeams(next);
                          }}
                          className="w-full rounded border border-white/15 bg-slate-950 px-2.5 py-1 text-xs font-bold text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase text-slate-400">
                          Min U19 Quota
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={15}
                          value={team.minU19Quota}
                          onChange={(e) => {
                            const next = [...draftTeams];
                            next[idx] = { ...team, minU19Quota: Number(e.target.value) };
                            setDraftTeams(next);
                          }}
                          className="w-full rounded border border-white/15 bg-slate-950 px-2.5 py-1 text-xs font-bold text-amber-300"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PURSE, BASE PRICES & BID INCREMENT SLABS */}
          {activeTab === 'rules' && (
            <div className="space-y-6 max-w-3xl">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                  <label className="block text-xs font-bold uppercase text-amber-400">
                    All-Rounder Base Price (₹)
                  </label>
                  <input
                    type="number"
                    step={100}
                    value={draftConfig.basePriceAllRounder}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        basePriceAllRounder: Number(e.target.value),
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-base font-black text-white"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Official TKPL rule default: ₹2,000
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                  <label className="block text-xs font-bold uppercase text-amber-400">
                    Batter / Bowler / WK Base (₹)
                  </label>
                  <input
                    type="number"
                    step={100}
                    value={draftConfig.basePriceOthers}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        basePriceOthers: Number(e.target.value),
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-base font-black text-white"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Official TKPL rule default: ₹1,000
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-900/70 p-4">
                  <label className="block text-xs font-bold uppercase text-emerald-400">
                    Min Slot Reserve Price (₹)
                  </label>
                  <input
                    type="number"
                    step={100}
                    value={draftConfig.minReserveBasePrice}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        minReserveBasePrice: Number(e.target.value),
                      })
                    }
                    className="mt-2 w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-base font-black text-emerald-300"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Reserved per empty squad slot for Max-Bid lock
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
                <h4 className="text-xs font-black uppercase text-amber-400">
                  Smart Bid Increment Slabs
                </h4>
                <div className="grid gap-3 sm:grid-cols-3">
                  {draftConfig.slabs.map((slab, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-white/10 bg-slate-950 p-3 space-y-2"
                    >
                      <span className="text-[11px] font-bold uppercase text-slate-400">
                        Slab #{idx + 1}{' '}
                        {slab.upTo ? `(Up to ${formatRupees(slab.upTo)})` : '(Above previous)'}
                      </span>
                      {slab.upTo !== null && (
                        <div>
                          <label className="block text-[10px] text-slate-400">
                            Up To Threshold (₹)
                          </label>
                          <input
                            type="number"
                            step={500}
                            value={slab.upTo}
                            onChange={(e) => {
                              const nextSlabs = [...draftConfig.slabs];
                              nextSlabs[idx] = { ...slab, upTo: Number(e.target.value) };
                              setDraftConfig({ ...draftConfig, slabs: nextSlabs });
                            }}
                            className="w-full rounded border border-white/15 bg-slate-900 px-2 py-1 text-xs font-bold text-white"
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-[10px] text-slate-400">
                          Bid Step Increment (+₹)
                        </label>
                        <input
                          type="number"
                          step={50}
                          value={slab.increment}
                          onChange={(e) => {
                            const nextSlabs = [...draftConfig.slabs];
                            nextSlabs[idx] = { ...slab, increment: Number(e.target.value) };
                            setDraftConfig({ ...draftConfig, slabs: nextSlabs });
                          }}
                          className="w-full rounded border border-white/15 bg-slate-900 px-2 py-1 text-xs font-black text-amber-300"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
                <h4 className="text-xs font-black uppercase text-white">
                  Safety Locks &amp; Guardrails
                </h4>
                <label className="flex items-center gap-3 text-xs font-semibold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftConfig.enforceMaxBidLock}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, enforceMaxBidLock: e.target.checked })
                    }
                    className="h-4 w-4 rounded"
                  />
                  <span>
                    <strong>Enforce Max-Bid Reserve Lock:</strong> Automatically block a team from
                    bidding more than their Max Allowed Bid (reserving ₹1,000 × remaining empty
                    slots).
                  </span>
                </label>

                <label className="flex items-center gap-3 text-xs font-semibold text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftConfig.enforceU19QuotaLock}
                    onChange={(e) =>
                      setDraftConfig({ ...draftConfig, enforceU19QuotaLock: e.target.checked })
                    }
                    className="h-4 w-4 rounded"
                  />
                  <span>
                    <strong>Enforce Mandatory 2-U19 Quota Lock:</strong> Block a team from bidding
                    on non-U19 players if their remaining open squad slots equal their missing U19
                    player count.
                  </span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleSaveTeamsAndRules}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-xs font-black uppercase text-slate-950 shadow-lg hover:brightness-110"
              >
                <CheckCircle size={16} weight="fill" />
                <span>Save Rules &amp; Increment Slabs</span>
              </button>
            </div>
          )}

          {/* TAB 4: TRIAL GRADES IMPORT, FULL BACKUP & RESET */}
          {activeTab === 'backup' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
                <h3 className="text-sm font-black uppercase text-amber-400">
                  Import On-Ground Trial Grades (Section A / B / C / D)
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  If you graded players during trials inside{' '}
                  <code>TKPL_2026_Player_Catalog.html</code> and clicked{' '}
                  <strong>&quot;Backup Grades (.json)&quot;</strong>, upload that file here to carry
                  all Section A/B/C/D badges and Marquee stars into the auction!
                </p>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 py-2.5 text-xs font-black uppercase text-amber-300 hover:bg-amber-400/25">
                  <UploadSimple size={16} weight="bold" />
                  <span>Choose Trial Grades JSON File</span>
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const res = importTrialGrades(String(reader.result || ''));
                        if (res.ok) {
                          setSaveMessage(`Imported ${res.count} trial grade records!`);
                        } else {
                          setSaveMessage(`Could not parse JSON: ${res.error}`);
                        }
                      };
                      reader.readAsText(file);
                    }}
                  />
                </label>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
                <h3 className="text-sm font-black uppercase text-emerald-400">
                  Full Auction State Backup &amp; Restore
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The local server automatically saves every single bid to{' '}
                  <code>reports/auction_state.json</code>. You can also manually download or restore
                  a snapshot file anytime.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadFullBackup}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-black uppercase text-slate-950 shadow hover:brightness-110"
                  >
                    <DownloadSimple size={16} weight="bold" />
                    <span>Download Backup (.json)</span>
                  </button>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-white/10">
                    <UploadSimple size={16} weight="bold" />
                    <span>Restore Backup (.json)</span>
                    <input
                      type="file"
                      accept=".json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const ok = importFullStateJson(String(reader.result || ''));
                          setSaveMessage(
                            ok ? 'Restored Full Auction State!' : 'Invalid backup file'
                          );
                        };
                        reader.readAsText(file);
                      }}
                    />
                  </label>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2">
                  <h4 className="flex items-center gap-1.5 text-xs font-black uppercase text-red-400">
                    <Warning size={15} weight="fill" />
                    <span>Reset Options (Undoable)</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetAuction(true);
                        setSaveMessage(
                          'Cleared auction bids (kept Teams & Pre-Selected Iconic/Captain/U19 players)!'
                        );
                      }}
                      className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                    >
                      Reset Only Auction Bids (Keep Pre-Selected Players)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetAuction(false);
                        setSaveMessage('Reset to fresh 8-Team state (Click Undo to revert)!');
                      }}
                      className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20"
                    >
                      Full Factory Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
