import type {
  AcquisitionType,
  AuctionConfig,
  AuctionPlayer,
  AuctionState,
  AuctionStateSnapshot,
  FranchiseTeam,
  IncrementSlab,
  PlayerTraitRecord,
  SoldPlayerEntry,
  TeamBidEligibility,
  TeamComputedMetrics,
  TrialGrade,
} from '../types/auction';

export const DEFAULT_INCREMENT_SLABS: IncrementSlab[] = [
  { upTo: 3000, increment: 200 },
  { upTo: 6000, increment: 500 },
  { upTo: null, increment: 1000 },
];

export const DEFAULT_AUCTION_CONFIG: AuctionConfig = {
  tournamentTitle: 'Haroon Bajaj Presents TKPL 2026 · Mega Player Auction',
  defaultTeamPurse: 80000,
  defaultSquadSize: 15,
  defaultMinU19: 2,
  basePriceAllRounder: 2000,
  basePriceOthers: 1000,
  minReserveBasePrice: 1000,
  round2DropBasePriceToMin: false,
  enforceMaxBidLock: true,
  enforceU19QuotaLock: true,
  soundEnabled: true,
  slabs: DEFAULT_INCREMENT_SLABS,
};

export const TEAM_COLOR_PALETTE = [
  '#f59e0b', // Royal Gold
  '#84cc16', // Stadium Lime
  '#ef4444', // Crimson Strikers
  '#06b6d4', // Electric Cyan
  '#a855f7', // Royal Purple
  '#f97316', // Sunset Orange
  '#3b82f6', // Titanium Blue
  '#ec4899', // Magenta Blaze
  '#10b981', // Emerald Green
  '#eab308', // Sunburst Yellow
  '#6366f1', // Indigo Kings
  '#14b8a6', // Teal Titans
];

export function createDefaultTeams(count = 8): FranchiseTeam[] {
  const defaultNames = [
    { name: 'Kadapa Royal Kings', short: 'KRK' },
    { name: 'Proddatur Super Strikers', short: 'PSS' },
    { name: 'Vempalli Warriors', short: 'VPW' },
    { name: 'Rayachoty Riders', short: 'RYR' },
    { name: 'Pulivendula Panthers', short: 'PLP' },
    { name: 'Badvel Blasters', short: 'BDB' },
    { name: 'Mydukur Mavericks', short: 'MYM' },
    { name: 'Rajampet Royals', short: 'RJR' },
    { name: 'Yerraguntla Eagles', short: 'YGE' },
    { name: 'Kamalapuram Knights', short: 'KMK' },
    { name: 'Porumamilla Titans', short: 'PMT' },
    { name: 'Khajipeta Challengers', short: 'KJC' },
  ];

  return Array.from({ length: count }, (_, idx) => {
    const preset = defaultNames[idx] ?? {
      name: `Franchise Team ${idx + 1}`,
      short: `TM${idx + 1}`,
    };
    return {
      id: `team-${idx + 1}`,
      name: preset.name,
      shortName: preset.short,
      ownerName: `Franchise Owner ${idx + 1}`,
      color: TEAM_COLOR_PALETTE[idx % TEAM_COLOR_PALETTE.length],
      logoUrl: '',
      totalPurse: DEFAULT_AUCTION_CONFIG.defaultTeamPurse,
      maxSquadSize: DEFAULT_AUCTION_CONFIG.defaultSquadSize,
      minU19Quota: DEFAULT_AUCTION_CONFIG.defaultMinU19,
    };
  });
}

export function createInitialAuctionState(teamCount = 8): AuctionState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    round: 1,
    config: { ...DEFAULT_AUCTION_CONFIG, slabs: [...DEFAULT_INCREMENT_SLABS] },
    teams: createDefaultTeams(teamCount),
    soldPlayers: {},
    unsoldPlayers: {},
    playerTraits: {},
    activePlayerRegNo: null,
    activeBasePrice: 2000,
    currentBid: 0,
    leadingTeamId: null,
    bidHistory: [],
    blockStatus: 'IDLE',
    spinningCandidateRegNos: [],
    lastActionBanner: null,
    undoStack: [],
  };
}

export function formatRupees(amount: number): string {
  const num = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function getPlayerBasePrice(
  player: AuctionPlayer,
  state: Pick<AuctionState, 'config' | 'playerTraits' | 'round'>
): number {
  const trait = state.playerTraits[player.reg_no];
  if (trait?.customBasePrice && trait.customBasePrice > 0) {
    return trait.customBasePrice;
  }
  if (state.round >= 2 && state.config.round2DropBasePriceToMin) {
    return state.config.minReserveBasePrice;
  }
  return player.role === 'all_rounder'
    ? state.config.basePriceAllRounder
    : state.config.basePriceOthers;
}

export function getIncrementForCurrentBid(currentBid: number, slabs: IncrementSlab[]): number {
  if (!slabs || slabs.length === 0) return 200;
  for (const slab of slabs) {
    if (slab.upTo === null || currentBid < slab.upTo) {
      return slab.increment;
    }
  }
  return slabs[slabs.length - 1].increment;
}

export function getNextBidAmount(
  state: Pick<AuctionState, 'activeBasePrice' | 'currentBid' | 'leadingTeamId' | 'config'>,
  customIncrement?: number
): number {
  // First bid on a player is always at their Base Price
  if (!state.leadingTeamId || state.currentBid <= 0) {
    if (customIncrement && customIncrement > 0) {
      return state.activeBasePrice + customIncrement;
    }
    return state.activeBasePrice;
  }
  const step =
    customIncrement && customIncrement > 0
      ? customIncrement
      : getIncrementForCurrentBid(state.currentBid, state.config.slabs);
  return state.currentBid + step;
}

export function computeTeamMetrics(
  team: FranchiseTeam,
  state: Pick<AuctionState, 'soldPlayers' | 'config'>,
  playerByRegNo: Map<string, AuctionPlayer>
): TeamComputedMetrics {
  const teamEntries = Object.values(state.soldPlayers).filter((e) => e.teamId === team.id);

  const roster = teamEntries.map((entry) => {
    const player = playerByRegNo.get(entry.regNo);
    const effectiveIsU19 =
      typeof entry.isU19Override === 'boolean' ? entry.isU19Override : Boolean(player?.is_u19);
    return {
      entry,
      player,
      effectiveIsU19,
    };
  });

  const spentPurse = roster.reduce((sum, item) => sum + (Number(item.entry.price) || 0), 0);
  const remainingPurse = Math.max(0, team.totalPurse - spentPurse);
  const filledSlots = roster.length;
  const remainingSlots = Math.max(0, team.maxSquadSize - filledSlots);
  const u19Count = roster.filter((r) => r.effectiveIsU19).length;
  const missingU19Count = Math.max(0, team.minU19Quota - u19Count);

  const isSquadFull = remainingSlots <= 0;
  const reservedForOtherSlots = isSquadFull
    ? 0
    : Math.max(0, (remainingSlots - 1) * state.config.minReserveBasePrice);
  const maxAllowedBid = isSquadFull ? 0 : Math.max(0, remainingPurse - reservedForOtherSlots);

  const mustBuyU19Only = !isSquadFull && missingU19Count > 0 && remainingSlots <= missingU19Count;

  return {
    team,
    roster,
    spentPurse,
    remainingPurse,
    filledSlots,
    remainingSlots,
    u19Count,
    missingU19Count,
    reservedForOtherSlots,
    maxAllowedBid,
    mustBuyU19Only,
    isSquadFull,
  };
}

export function computeAllTeamsMetrics(
  state: Pick<AuctionState, 'teams' | 'soldPlayers' | 'config'>,
  players: AuctionPlayer[]
): TeamComputedMetrics[] {
  const map = new Map<string, AuctionPlayer>();
  for (const p of players) {
    map.set(p.reg_no, p);
  }
  return state.teams.map((team) => computeTeamMetrics(team, state, map));
}

export function checkTeamBidEligibility(
  metrics: TeamComputedMetrics,
  activePlayer: AuctionPlayer | null,
  state: Pick<
    AuctionState,
    'activeBasePrice' | 'currentBid' | 'leadingTeamId' | 'config' | 'blockStatus'
  >,
  customNextAmount?: number
): TeamBidEligibility {
  const nextBidAmount =
    customNextAmount && customNextAmount > 0 ? customNextAmount : getNextBidAmount(state);

  if (!activePlayer) {
    return { canBid: false, nextBidAmount, reason: 'No active player on block' };
  }

  if (state.blockStatus === 'SOLD' || state.blockStatus === 'UNSOLD') {
    return { canBid: false, nextBidAmount, reason: `Player already marked ${state.blockStatus}` };
  }

  if (state.leadingTeamId === metrics.team.id && !customNextAmount) {
    return { canBid: false, nextBidAmount, reason: 'Already holds the highest bid' };
  }

  if (metrics.isSquadFull) {
    return {
      canBid: false,
      nextBidAmount,
      reason: `Squad Full (${metrics.filledSlots}/${metrics.team.maxSquadSize})`,
    };
  }

  if (nextBidAmount > metrics.remainingPurse) {
    return {
      canBid: false,
      nextBidAmount,
      reason: `Insufficient Purse (Has ${formatRupees(metrics.remainingPurse)})`,
    };
  }

  // Max-Bid reserve lock check
  if (nextBidAmount > metrics.maxAllowedBid) {
    const msg = `Max Bid is ${formatRupees(metrics.maxAllowedBid)} (Must reserve ${formatRupees(metrics.reservedForOtherSlots)} for ${metrics.remainingSlots - 1} other empty slot(s))`;
    if (state.config.enforceMaxBidLock) {
      return { canBid: false, nextBidAmount, reason: msg };
    }
    return { canBid: true, nextBidAmount, warning: msg };
  }

  // Mandatory U19 quota lock check
  if (metrics.mustBuyU19Only && !activePlayer.is_u19) {
    const msg = `U19 Quota Lock: Only ${metrics.remainingSlots} slot(s) left & still needs ${metrics.missingU19Count} U19 player(s)`;
    if (state.config.enforceU19QuotaLock) {
      return { canBid: false, nextBidAmount, reason: msg };
    }
    return { canBid: true, nextBidAmount, warning: msg };
  }

  return { canBid: true, nextBidAmount };
}

export function extractSnapshot(state: AuctionState): AuctionStateSnapshot {
  const { undoStack, ...snapshot } = state;
  void undoStack;
  return JSON.parse(JSON.stringify(snapshot)) as AuctionStateSnapshot;
}

export function withUndoSnapshot(state: AuctionState, label: string): AuctionState {
  const snap = extractSnapshot(state);
  const nextUndo = [{ label, snapshot: snap }, ...(state.undoStack || [])].slice(0, 20);
  return {
    ...state,
    undoStack: nextUndo,
  };
}

export function assignPreSelectedPlayer(
  state: AuctionState,
  params: {
    regNo: string;
    teamId: string;
    price: number;
    acquisitionType: AcquisitionType;
    customLabel?: string;
    isU19Override?: boolean;
  }
): AuctionState {
  const defaultLabels: Record<AcquisitionType, string> = {
    iconic: 'Iconic Player',
    captain: 'Captain',
    pre_u19: 'Pre-Selected U19',
    pre_selected: 'Pre-Selected',
    auction_bid: 'Auction Bid',
  };

  const entry: SoldPlayerEntry = {
    regNo: params.regNo,
    teamId: params.teamId,
    price: Math.max(0, Math.round(params.price)),
    acquisitionType: params.acquisitionType,
    label: params.customLabel || defaultLabels[params.acquisitionType],
    isU19Override: params.isU19Override,
    soldAt: new Date().toISOString(),
    round: 0,
  };

  const nextUnreadUnsold = { ...state.unsoldPlayers };
  delete nextUnreadUnsold[params.regNo];

  const baseState = withUndoSnapshot(state, `Pre-assign ${params.regNo}`);
  return {
    ...baseState,
    updatedAt: new Date().toISOString(),
    soldPlayers: {
      ...baseState.soldPlayers,
      [params.regNo]: entry,
    },
    unsoldPlayers: nextUnreadUnsold,
    activePlayerRegNo:
      baseState.activePlayerRegNo === params.regNo ? null : baseState.activePlayerRegNo,
  };
}

export function findPlayerByChitInput(
  players: AuctionPlayer[],
  rawInput: string
): AuctionPlayer | null {
  const cleaned = rawInput.trim().toUpperCase();
  if (!cleaned) return null;

  // Exact reg_no match (e.g., TKPL-2026-0135)
  const exact = players.find((p) => p.reg_no.toUpperCase() === cleaned);
  if (exact) return exact;

  // Numeric match (e.g., "135" or "0135" or "#135")
  const digitsMatch = /(\d+)/.exec(cleaned);
  if (digitsMatch) {
    const targetNum = parseInt(digitsMatch[1], 10);
    const byNum = players.find((p) => p.numeric_no === targetNum);
    if (byNum) return byNum;
  }

  // Fallback substring match on name
  const byName = players.find((p) => p.name.toUpperCase().includes(cleaned));
  return byName ?? null;
}

export function filterAuctionPool(
  players: AuctionPlayer[],
  state: Pick<AuctionState, 'soldPlayers' | 'unsoldPlayers' | 'playerTraits'>,
  filters: {
    roleFilter: 'all' | 'marquee' | 'u19' | 'all_rounder' | 'batter' | 'bowler' | 'wicketkeeper';
    gradeFilter: 'all' | 'A' | 'B' | 'C' | 'D' | 'present' | 'ungraded';
    statusTab: 'available' | 'unsold' | 'sold' | 'all';
    searchQuery: string;
  }
): AuctionPlayer[] {
  const q = filters.searchQuery.trim().toLowerCase();

  return players.filter((p) => {
    const isSold = Boolean(state.soldPlayers[p.reg_no]);
    const isUnsold = Boolean(state.unsoldPlayers[p.reg_no]);
    const trait: PlayerTraitRecord = state.playerTraits[p.reg_no] || {
      grade: '',
      present: false,
      isMarquee: false,
      notes: '',
    };

    // 1. Status tab filter
    if (filters.statusTab === 'available' && (isSold || isUnsold)) return false;
    if (filters.statusTab === 'unsold' && (!isUnsold || isSold)) return false;
    if (filters.statusTab === 'sold' && !isSold) return false;

    // 2. Role / Category filter
    if (filters.roleFilter === 'marquee' && !trait.isMarquee) return false;
    if (filters.roleFilter === 'u19' && !p.is_u19) return false;
    if (
      filters.roleFilter !== 'all' &&
      filters.roleFilter !== 'marquee' &&
      filters.roleFilter !== 'u19' &&
      p.role !== filters.roleFilter
    ) {
      return false;
    }

    // 3. Trial Grade filter
    if (filters.gradeFilter === 'present' && !trait.present) return false;
    if (filters.gradeFilter === 'ungraded' && trait.grade !== '') return false;
    if (
      (filters.gradeFilter === 'A' ||
        filters.gradeFilter === 'B' ||
        filters.gradeFilter === 'C' ||
        filters.gradeFilter === 'D') &&
      trait.grade !== filters.gradeFilter
    ) {
      return false;
    }

    // 4. Search query
    if (q) {
      const hay = `${p.reg_no} ${p.short_no} ${p.name} ${p.locality} ${p.role_label} ${p.clean_exp} ${trait.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function parseTrialGradesJson(
  rawJsonText: string,
  existingTraits: Record<string, PlayerTraitRecord>
): { traits: Record<string, PlayerTraitRecord>; importedCount: number } {
  const parsed = JSON.parse(rawJsonText) as Record<string, unknown>;
  // Supports either direct `{ "TKPL-2026-0101": { grade: "A", present: true, notes: "..." } }`
  // or wrapped `{ grades: { ... }, starred: [...] }` from TKPL_2026_Player_Catalog.html
  const gradesMap =
    parsed && typeof parsed === 'object' && 'grades' in parsed && typeof parsed.grades === 'object'
      ? (parsed.grades as Record<string, Record<string, unknown>>)
      : (parsed as Record<string, Record<string, unknown>>);

  const starredArr =
    parsed && typeof parsed === 'object' && Array.isArray((parsed as { starred?: unknown }).starred)
      ? ((parsed as { starred: string[] }).starred ?? [])
      : [];
  const starredSet = new Set(starredArr);

  const nextTraits: Record<string, PlayerTraitRecord> = { ...existingTraits };
  let importedCount = 0;

  for (const [regNo, row] of Object.entries(gradesMap || {})) {
    if (!regNo.startsWith('TKPL-') || !row || typeof row !== 'object') continue;
    const prev = nextTraits[regNo] || { grade: '', present: false, isMarquee: false, notes: '' };
    const rawGrade = String(row.grade || '').toUpperCase();
    const validGrade: TrialGrade = ['A', 'B', 'C', 'D'].includes(rawGrade)
      ? (rawGrade as TrialGrade)
      : prev.grade;

    nextTraits[regNo] = {
      ...prev,
      grade: validGrade,
      present: Boolean(row.present ?? prev.present),
      isMarquee: starredSet.has(regNo) ? true : prev.isMarquee,
      notes: String(row.notes ?? prev.notes ?? ''),
    };
    importedCount += 1;
  }

  for (const starredReg of starredSet) {
    if (!nextTraits[starredReg]) {
      nextTraits[starredReg] = { grade: '', present: false, isMarquee: true, notes: '' };
      importedCount += 1;
    } else {
      nextTraits[starredReg].isMarquee = true;
    }
  }

  return { traits: nextTraits, importedCount };
}

export function generateSquadsCsv(
  state: Pick<AuctionState, 'teams' | 'soldPlayers' | 'unsoldPlayers' | 'playerTraits'>,
  players: AuctionPlayer[]
): string {
  const playerMap = new Map(players.map((p) => [p.reg_no, p]));
  const teamMap = new Map(state.teams.map((t) => [t.id, t]));

  const headers = [
    'Team Name',
    'Team Short',
    'Acquisition Type',
    'Price (INR)',
    'Reg No',
    'Chit #',
    'Player Name',
    'Role',
    'U19 Status',
    'Trial Grade',
    'Age',
    'Locality',
    'Batting Style',
    'Bowling Style',
    'Mobile Number',
  ];

  const escapeCsv = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows: string[] = [headers.map(escapeCsv).join(',')];

  // Sort sold entries by team order, then by price descending
  const sortedEntries = Object.values(state.soldPlayers).sort((a, b) => {
    if (a.teamId !== b.teamId) return a.teamId.localeCompare(b.teamId);
    return b.price - a.price;
  });

  for (const entry of sortedEntries) {
    const team = teamMap.get(entry.teamId);
    const p = playerMap.get(entry.regNo);
    const trait = state.playerTraits[entry.regNo];
    const isU19 =
      typeof entry.isU19Override === 'boolean' ? entry.isU19Override : Boolean(p?.is_u19);

    rows.push(
      [
        team?.name || entry.teamId,
        team?.shortName || '',
        entry.label,
        entry.price,
        entry.regNo,
        p?.short_no || '',
        p?.name || 'Custom Player',
        p?.role_label || '',
        isU19 ? 'YES (U19)' : 'No',
        trait?.grade ? `Section ${trait.grade}` : '',
        p?.age ?? '',
        p?.locality || '',
        p?.batting_label || '',
        p?.bowling_label || '',
        p?.phone || '',
      ]
        .map(escapeCsv)
        .join(',')
    );
  }

  return `\uFEFF${rows.join('\n')}`;
}
