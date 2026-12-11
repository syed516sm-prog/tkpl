export type AuctionRole = 'all_rounder' | 'batter' | 'bowler' | 'wicketkeeper';

export type TrialGrade = '' | 'A' | 'B' | 'C' | 'D';

export interface PlayerTraitRecord {
  grade: TrialGrade;
  present: boolean;
  isMarquee: boolean;
  notes: string;
  customBasePrice?: number;
}

export interface AuctionPlayer {
  id: string;
  reg_no: string;
  short_no: string;
  numeric_no: number;
  name: string;
  phone: string;
  dob: string;
  age: number | null;
  locality: string;
  role: AuctionRole;
  role_label: string;
  batting_hand: string;
  batting_label: string;
  bowling_style: string;
  bowling_label: string;
  clean_exp: string;
  is_u19: boolean;
  is_u19_exp: boolean;
  is_u19_age: boolean;
  u19_tag: string | null;
  receipt_no: string;
  default_base_price: number;
  photo_b64: string | null;
}

export type AcquisitionType =
  | 'iconic'
  | 'captain'
  | 'pre_u19'
  | 'pre_selected'
  | 'auction_bid';

export interface SoldPlayerEntry {
  regNo: string;
  teamId: string;
  price: number;
  acquisitionType: AcquisitionType;
  label: string;
  isU19Override?: boolean;
  soldAt: string;
  round: number;
}

export interface FranchiseTeam {
  id: string;
  name: string;
  shortName: string;
  ownerName: string;
  color: string;
  logoUrl: string;
  totalPurse: number;
  maxSquadSize: number;
  minU19Quota: number;
}

export interface BidStepEntry {
  teamId: string;
  teamName: string;
  teamShortName: string;
  teamColor: string;
  amount: number;
  timestamp: string;
}

export interface IncrementSlab {
  /** Maximum current bid for this slab; null means any amount above previous slabs */
  upTo: number | null;
  increment: number;
}

export interface AuctionConfig {
  tournamentTitle: string;
  defaultTeamPurse: number;
  defaultSquadSize: number;
  defaultMinU19: number;
  basePriceAllRounder: number;
  basePriceOthers: number;
  minReserveBasePrice: number;
  round2DropBasePriceToMin: boolean;
  enforceMaxBidLock: boolean;
  enforceU19QuotaLock: boolean;
  soundEnabled: boolean;
  slabs: IncrementSlab[];
}

export type ActiveBlockStatus =
  | 'IDLE'
  | 'SPINNING'
  | 'BIDDING'
  | 'GOING_ONCE'
  | 'GOING_TWICE'
  | 'SOLD'
  | 'UNSOLD';

export interface AuctionActionBanner {
  type: 'SOLD' | 'UNSOLD' | 'INFO';
  text: string;
  teamId?: string;
  teamName?: string;
  teamColor?: string;
  price?: number;
  regNo?: string;
  playerName?: string;
  timestamp: number;
}

export interface AuctionStateSnapshot {
  version: number;
  updatedAt: string;
  round: number;
  config: AuctionConfig;
  teams: FranchiseTeam[];
  soldPlayers: Record<string, SoldPlayerEntry>;
  unsoldPlayers: Record<string, { regNo: string; markedAt: string; round: number }>;
  playerTraits: Record<string, PlayerTraitRecord>;
  activePlayerRegNo: string | null;
  activeBasePrice: number;
  currentBid: number;
  leadingTeamId: string | null;
  bidHistory: BidStepEntry[];
  blockStatus: ActiveBlockStatus;
  spinningCandidateRegNos: string[];
  lastActionBanner: AuctionActionBanner | null;
}

export interface AuctionState extends AuctionStateSnapshot {
  undoStack: Array<{
    label: string;
    snapshot: AuctionStateSnapshot;
  }>;
}

export interface TeamComputedMetrics {
  team: FranchiseTeam;
  roster: Array<{
    entry: SoldPlayerEntry;
    player?: AuctionPlayer;
    effectiveIsU19: boolean;
  }>;
  spentPurse: number;
  remainingPurse: number;
  filledSlots: number;
  remainingSlots: number;
  u19Count: number;
  missingU19Count: number;
  /** Minimum amount this team MUST keep in reserve for the remaining (empty - 1) slots */
  reservedForOtherSlots: number;
  /** Maximum legal bid this team can place on the current player right now */
  maxAllowedBid: number;
  /** True if remainingSlots <= missingU19Count (meaning EVERY remaining slot MUST be a U19 player!) */
  mustBuyU19Only: boolean;
  isSquadFull: boolean;
}

export interface TeamBidEligibility {
  canBid: boolean;
  nextBidAmount: number;
  reason?: string;
  warning?: string;
}
