import { describe, expect, it } from 'vitest';
import {
  assignPreSelectedPlayer,
  checkTeamBidEligibility,
  computeTeamMetrics,
  createInitialAuctionState,
  filterAuctionPool,
  findPlayerByChitInput,
  generateSquadsCsv,
  getIncrementForCurrentBid,
  getNextBidAmount,
  getPlayerBasePrice,
  parseTrialGradesJson,
} from '../lib/auctionEngine';
import type { AuctionPlayer } from '../types/auction';

const SAMPLE_PLAYERS: AuctionPlayer[] = [
  {
    id: 'p-101',
    reg_no: 'TKPL-2026-0101',
    short_no: '0101',
    numeric_no: 101,
    name: 'Syed Irfan Basha',
    phone: '9848011223',
    dob: '1999-04-14',
    age: 27,
    locality: 'Kadapa',
    role: 'all_rounder',
    role_label: 'All-Rounder',
    batting_hand: 'right_hand',
    batting_label: 'Right Hand (RHB)',
    bowling_style: 'right_arm_pace',
    bowling_label: 'Right-arm Pace',
    clean_exp: '6 years tournament experience',
    is_u19: false,
    is_u19_exp: false,
    is_u19_age: false,
    u19_tag: null,
    receipt_no: 'TKPL-RCPT-2026-0001',
    default_base_price: 2000,
    photo_b64: null,
  },
  {
    id: 'p-135',
    reg_no: 'TKPL-2026-0135',
    short_no: '0135',
    numeric_no: 135,
    name: 'K. Yuva Kiran Reddy',
    phone: '9440122334',
    dob: '2008-06-12',
    age: 18,
    locality: 'Proddatur',
    role: 'batter',
    role_label: 'Batter',
    batting_hand: 'left_hand',
    batting_label: 'Left Hand (LHB)',
    bowling_style: 'none',
    bowling_label: 'Pure Batter (No Bowl)',
    clean_exp: 'U19 District opener',
    is_u19: true,
    is_u19_exp: true,
    is_u19_age: true,
    u19_tag: 'U19 Exp & Age',
    receipt_no: 'TKPL-RCPT-2026-0035',
    default_base_price: 1000,
    photo_b64: null,
  },
];

describe('TKPL 2026 Auction Engine Rules', () => {
  it('initializes 8 default franchises with ₹80,000 purse, 15 squad size, and 2 U19 quota', () => {
    const state = createInitialAuctionState(8);
    expect(state.teams).toHaveLength(8);
    expect(state.teams[0].totalPurse).toBe(80000);
    expect(state.teams[0].maxSquadSize).toBe(15);
    expect(state.teams[0].minU19Quota).toBe(2);
  });

  it('calculates role-based base prices (₹2,000 for All-Rounder, ₹1,000 for Batter/Bowler/WK)', () => {
    const state = createInitialAuctionState(8);
    expect(getPlayerBasePrice(SAMPLE_PLAYERS[0], state)).toBe(2000);
    expect(getPlayerBasePrice(SAMPLE_PLAYERS[1], state)).toBe(1000);
  });

  it('applies Smart Increment Slabs (+200 up to 3000, +500 up to 6000, +1000 above 6000)', () => {
    const state = createInitialAuctionState(8);
    const slabs = state.config.slabs;

    expect(getIncrementForCurrentBid(1000, slabs)).toBe(200);
    expect(getIncrementForCurrentBid(2800, slabs)).toBe(200);
    expect(getIncrementForCurrentBid(3000, slabs)).toBe(500);
    expect(getIncrementForCurrentBid(5500, slabs)).toBe(500);
    expect(getIncrementForCurrentBid(6000, slabs)).toBe(1000);

    // First bid is always at base price
    state.activeBasePrice = 2000;
    state.currentBid = 0;
    state.leadingTeamId = null;
    expect(getNextBidAmount(state)).toBe(2000);

    // Subsequent bid uses slab
    state.currentBid = 2000;
    state.leadingTeamId = 'team-1';
    expect(getNextBidAmount(state)).toBe(2200);
  });

  it('tracks Pre-Selected Iconic (₹10K), Captain (₹10K), and U19 players and computes Max Legal Bid', () => {
    let state = createInitialAuctionState(8);
    const playerMap = new Map(SAMPLE_PLAYERS.map((p) => [p.reg_no, p]));

    // Pre-assign Iconic (₹10K) and Pre-Picked U19 (₹1,000) to team-1
    state = assignPreSelectedPlayer(state, {
      regNo: 'TKPL-2026-0101',
      teamId: 'team-1',
      price: 10000,
      acquisitionType: 'iconic',
    });
    state = assignPreSelectedPlayer(state, {
      regNo: 'TKPL-2026-0135',
      teamId: 'team-1',
      price: 1000,
      acquisitionType: 'pre_u19',
      isU19Override: true,
    });

    const metrics = computeTeamMetrics(state.teams[0], state, playerMap);
    expect(metrics.spentPurse).toBe(11000);
    expect(metrics.remainingPurse).toBe(69000);
    expect(metrics.filledSlots).toBe(2);
    expect(metrics.remainingSlots).toBe(13);
    expect(metrics.u19Count).toBe(1);
    expect(metrics.missingU19Count).toBe(1);
    // Needs to reserve 12 * 1000 = 12,000 for the other 12 slots -> Max legal bid on next player is 69000 - 12000 = 57000
    expect(metrics.reservedForOtherSlots).toBe(12000);
    expect(metrics.maxAllowedBid).toBe(57000);
  });

  it('enforces Mandatory 2-U19 Quota Lock when remaining slots equal missing U19 count', () => {
    let state = createInitialAuctionState(8);
    // Suppose team-1 has maxSquadSize = 3, minU19Quota = 2, and already bought 1 senior player
    state.teams[0].maxSquadSize = 3;
    state.teams[0].minU19Quota = 2;

    state = assignPreSelectedPlayer(state, {
      regNo: 'TKPL-2026-0101', // Senior player
      teamId: 'team-1',
      price: 10000,
      acquisitionType: 'iconic',
      isU19Override: false,
    });

    const playerMap = new Map(SAMPLE_PLAYERS.map((p) => [p.reg_no, p]));
    const metrics = computeTeamMetrics(state.teams[0], state, playerMap);

    // 2 slots remaining, and still needs 2 U19 players -> mustBuyU19Only is true!
    expect(metrics.remainingSlots).toBe(2);
    expect(metrics.missingU19Count).toBe(2);
    expect(metrics.mustBuyU19Only).toBe(true);

    state.activeBasePrice = 2000;
    state.blockStatus = 'BIDDING';

    // Attempt to bid on a senior player (SAMPLE_PLAYERS[0]) -> BLOCKED!
    const seniorAttempt = checkTeamBidEligibility(metrics, SAMPLE_PLAYERS[0], state);
    expect(seniorAttempt.canBid).toBe(false);
    expect(seniorAttempt.reason).toContain('U19 Quota Lock');

    // Attempt to bid on a U19 player (SAMPLE_PLAYERS[1]) -> ALLOWED!
    const u19Attempt = checkTeamBidEligibility(metrics, SAMPLE_PLAYERS[1], state);
    expect(u19Attempt.canBid).toBe(true);
  });

  it('finds players by short Chit number (135, 0135) or full registration number', () => {
    expect(findPlayerByChitInput(SAMPLE_PLAYERS, '135')?.reg_no).toBe('TKPL-2026-0135');
    expect(findPlayerByChitInput(SAMPLE_PLAYERS, '0101')?.reg_no).toBe('TKPL-2026-0101');
    expect(findPlayerByChitInput(SAMPLE_PLAYERS, 'TKPL-2026-0135')?.name).toBe(
      'K. Yuva Kiran Reddy'
    );
  });

  it('imports Trial Grades JSON and exports Team Squads CSV', () => {
    let state = createInitialAuctionState(8);
    const jsonSample = JSON.stringify({
      grades: {
        'TKPL-2026-0101': { grade: 'A', present: true, notes: 'Fast yorker' },
      },
      starred: ['TKPL-2026-0135'],
    });

    const { traits, importedCount } = parseTrialGradesJson(jsonSample, state.playerTraits);
    expect(importedCount).toBe(2);
    expect(traits['TKPL-2026-0101'].grade).toBe('A');
    expect(traits['TKPL-2026-0135'].isMarquee).toBe(true);

    state.playerTraits = traits;
    const filteredA = filterAuctionPool(SAMPLE_PLAYERS, state, {
      roleFilter: 'all',
      gradeFilter: 'A',
      statusTab: 'available',
      searchQuery: '',
    });
    expect(filteredA).toHaveLength(1);
    expect(filteredA[0].reg_no).toBe('TKPL-2026-0101');

    state = assignPreSelectedPlayer(state, {
      regNo: 'TKPL-2026-0135',
      teamId: 'team-1',
      price: 1000,
      acquisitionType: 'pre_u19',
    });
    const csv = generateSquadsCsv(state, SAMPLE_PLAYERS);
    expect(csv).toContain('Kadapa Royal Kings');
    expect(csv).toContain('K. Yuva Kiran Reddy');
  });
});
