import React, { useState } from 'react';
import {
  ArrowLeft,
  DownloadSimple,
  Fire,
  Printer,
  Trash,
  Trophy,
} from '@phosphor-icons/react';
import { useAuction } from '../context/AuctionContext';
import { formatRupees, generateSquadsCsv } from '../lib/auctionEngine';
import { BRAND_LOGO_SRC, SponsorLogo, TITLE_SPONSOR_NAME } from '../../core/components/BrandLogo';

interface SquadsExportViewProps {
  onSwitchView?: (view: 'operator' | 'projector' | 'mobile' | 'obs' | 'squads') => void;
}

export const SquadsExportView: React.FC<SquadsExportViewProps> = ({ onSwitchView }) => {
  const { players, state, teamMetrics, removeSoldOrPreSelected } = useAuction();
  const [filterTeamId, setFilterTeamId] = useState<string>('all');

  const soldCount = Object.keys(state.soldPlayers).length;
  const totalSpentAllTeams = teamMetrics.reduce((sum, m) => sum + m.spentPurse, 0);

  const handleDownloadCsv = () => {
    const csv = generateSquadsCsv(state, players);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TKPL_2026_Official_Team_Squads_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visibleTeams =
    filterTeamId === 'all'
      ? teamMetrics
      : teamMetrics.filter((m) => m.team.id === filterTeamId);

  return (
    <div className="min-h-screen bg-[#030b1a] text-slate-100 print:bg-white print:text-slate-900">
      <div className="h-1 w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700] print:hidden" />
      {/* Top Action Bar (Hidden on Print) */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/25 bg-[#06142e]/95 px-6 py-3 backdrop-blur-md print:hidden">
        <div className="flex items-center gap-3">
          {onSwitchView && (
            <button
              type="button"
              onClick={() => onSwitchView('operator')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white hover:bg-white/15"
            >
              <ArrowLeft size={15} weight="bold" />
              <span>Back to Operator Desk</span>
            </button>
          )}
          <img src={BRAND_LOGO_SRC} alt="Haroon Bajaj Presents TKPL" className="h-11 w-auto" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black uppercase text-white">
                {TITLE_SPONSOR_NAME} Presents TKPL 2026 · Franchise Squads
              </h1>
              <SponsorLogo className="hidden sm:inline-block h-4 w-auto" alt={TITLE_SPONSOR_NAME} />
            </div>
            <p className="text-xs text-slate-400">
              {soldCount} Players Acquired Across {state.teams.length} Teams · Total Purse Spent:{' '}
              <strong className="text-amber-300">{formatRupees(totalSpentAllTeams)}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filterTeamId}
            onChange={(e) => setFilterTeamId(e.target.value)}
            className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs font-bold text-white"
          >
            <option value="all">Show All {state.teams.length} Franchise Teams</option>
            {state.teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.shortName})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black uppercase text-slate-950 shadow hover:brightness-110"
          >
            <DownloadSimple size={16} weight="bold" />
            <span>Export Squads to Excel (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black uppercase text-slate-950 shadow hover:brightness-110"
          >
            <Printer size={16} weight="bold" />
            <span>Print / Save Squad Sheets (PDF)</span>
          </button>
        </div>
      </header>

      {/* Main Printable Team Squad Cards */}
      <main className="mx-auto max-w-7xl p-6 space-y-8 print:p-0 print:space-y-6">
        {visibleTeams.map((m) => {
          const u19Met = m.u19Count >= m.team.minU19Quota;
          return (
            <section
              key={m.team.id}
              className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900/80 shadow-xl print:break-inside-avoid print:border-slate-300 print:bg-white print:shadow-none"
            >
              {/* Team Header Strip */}
              <div
                className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-slate-950/90 px-6 py-4 print:bg-slate-100 print:border-slate-300"
                style={{ borderTop: `5px solid ${m.team.color}` }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="rounded-xl px-3.5 py-1.5 text-base font-black text-slate-950 uppercase shadow"
                    style={{ backgroundColor: m.team.color }}
                  >
                    {m.team.shortName}
                  </span>
                  <div>
                    <h2 className="text-xl font-black uppercase text-white print:text-slate-900">
                      {m.team.name}
                    </h2>
                    <div className="text-xs text-slate-400 print:text-slate-600">
                      Total Purse: {formatRupees(m.team.totalPurse)} · Spent:{' '}
                      <strong className="text-white print:text-slate-900">
                        {formatRupees(m.spentPurse)}
                      </strong>{' '}
                      · Remaining / Owner Refund:{' '}
                      <strong className="text-amber-300 print:text-emerald-700">
                        {formatRupees(m.remainingPurse)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-black">
                  <span className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-white print:border-slate-300 print:text-slate-900">
                    Squad: {m.filledSlots} / {m.team.maxSquadSize} Players
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 ${
                      u19Met
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 print:text-emerald-800'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 print:text-amber-800'
                    }`}
                  >
                    <Fire size={14} weight="fill" />
                    <span>
                      U19 Quota: {m.u19Count} / {m.team.minU19Quota}
                      {u19Met ? ' ✓' : ''}
                    </span>
                  </span>
                </div>
              </div>

              {/* Roster Table */}
              {m.roster.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No players assigned to {m.team.name} yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 bg-slate-950/50 text-[11px] font-black uppercase text-slate-400 print:bg-slate-50 print:text-slate-700">
                      <tr>
                        <th className="px-4 py-3">#</th>
                        <th className="px-4 py-3">Chit / Reg No</th>
                        <th className="px-4 py-3">Player Name</th>
                        <th className="px-4 py-3">Category / Type</th>
                        <th className="px-4 py-3">Role &amp; Style</th>
                        <th className="px-4 py-3">U19 / Age</th>
                        <th className="px-4 py-3">Locality</th>
                        <th className="px-4 py-3">Mobile</th>
                        <th className="px-4 py-3 text-right">Price (₹)</th>
                        <th className="px-4 py-3 text-right print:hidden">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 print:divide-slate-200">
                      {m.roster.map(({ entry, player, effectiveIsU19 }, idx) => (
                        <tr
                          key={entry.regNo}
                          className="hover:bg-white/[0.03] print:hover:bg-transparent"
                        >
                          <td className="px-4 py-2.5 font-mono font-bold text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="px-4 py-2.5 font-mono font-black text-amber-400 print:text-slate-900">
                            #{player?.short_no || entry.regNo}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2.5">
                              {player?.photo_b64 && (
                                <img
                                  src={player.photo_b64}
                                  alt={player.name}
                                  className="h-9 w-7 rounded object-cover border border-white/10"
                                />
                              )}
                              <span className="font-black text-white uppercase print:text-slate-900">
                                {player?.name || entry.regNo}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold text-amber-300 print:bg-slate-100 print:text-slate-800">
                              <Trophy size={11} weight="fill" />
                              {entry.label}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-slate-300 print:text-slate-700">
                            <div className="font-bold text-white print:text-slate-900">
                              {player?.role_label || '—'}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {player?.batting_label} · {player?.bowling_label}
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            {effectiveIsU19 ? (
                              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-black text-amber-300 print:bg-amber-100 print:text-amber-900">
                                ★ UNDER-19 {player?.age ? `(${player.age}y)` : ''}
                              </span>
                            ) : (
                              <span className="text-slate-400">
                                {player?.age ? `${player.age} Yrs` : 'Senior'}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-slate-300 print:text-slate-700">
                            {player?.locality || 'Kadapa'}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-300 print:text-slate-800">
                            {player?.phone || '—'}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-sm font-black text-emerald-400 print:text-slate-900">
                            {formatRupees(entry.price)}
                          </td>
                          <td className="px-4 py-2.5 text-right print:hidden">
                            <button
                              type="button"
                              onClick={() => removeSoldOrPreSelected(entry.regNo)}
                              title="Remove from team & refund purse"
                              className="rounded p-1 text-rose-400 hover:bg-rose-500/15"
                            >
                              <Trash size={15} weight="bold" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
};
