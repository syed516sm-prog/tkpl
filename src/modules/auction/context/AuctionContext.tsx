import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  AcquisitionType,
  AuctionConfig,
  AuctionPlayer,
  AuctionState,
  FranchiseTeam,
  PlayerTraitRecord,
  TeamComputedMetrics,
} from '../types/auction';
import {
  assignPreSelectedPlayer,
  checkTeamBidEligibility,
  computeAllTeamsMetrics,
  createInitialAuctionState,
  formatRupees,
  getPlayerBasePrice,
  parseTrialGradesJson,
  withUndoSnapshot,
} from '../lib/auctionEngine';
import {
  playBidSound,
  playGoingCallSound,
  playSoldFanfareSound,
  playSpinTickSound,
  playUnsoldSound,
} from '../lib/auctionAudio';

const STORAGE_KEY = 'tkpl_auction_state_2026_v1';
const BROADCAST_CHANNEL_NAME = 'tkpl_auction_2026_channel';

export interface LanServerInfo {
  port: number;
  lanIps: string[];
  primaryIp: string;
  operatorUrl: string;
  projectorUrl: string;
  mobileUrl: string;
  obsUrl: string;
  squadsUrl: string;
  connectedClients: number;
}

interface AuctionContextValue {
  players: AuctionPlayer[];
  playerByRegNo: Map<string, AuctionPlayer>;
  loadingPlayers: boolean;
  state: AuctionState;
  activePlayer: AuctionPlayer | null;
  teamMetrics: TeamComputedMetrics[];
  lanInfo: LanServerInfo | null;
  lastSavedAt: string | null;
  serverConnected: boolean;
  putPlayerOnBlock: (regNo: string, customBasePrice?: number) => void;
  triggerRandomDraw: (candidates: AuctionPlayer[]) => void;
  placeTeamBid: (
    teamId: string,
    options?: { customAmount?: number; customIncrement?: number }
  ) => { ok: boolean; error?: string };
  setGoingStatus: (status: 'BIDDING' | 'GOING_ONCE' | 'GOING_TWICE') => void;
  markActivePlayerSold: (overrideTeamId?: string, overridePrice?: number) => {
    ok: boolean;
    error?: string;
  };
  markActivePlayerUnsold: () => void;
  undoLastAction: () => boolean;
  reopenPlayerToBlock: (regNo: string) => void;
  startUnsoldRound2: (dropBasePriceToMin: boolean) => number;
  assignPreSelected: (params: {
    regNo: string;
    teamId: string;
    price: number;
    acquisitionType: AcquisitionType;
    customLabel?: string;
    isU19Override?: boolean;
  }) => void;
  removeSoldOrPreSelected: (regNo: string) => void;
  updatePlayerTrait: (regNo: string, patch: Partial<PlayerTraitRecord>) => void;
  importTrialGrades: (rawJson: string) => { ok: boolean; count: number; error?: string };
  updateTeamsAndConfig: (teams: FranchiseTeam[], config: AuctionConfig) => void;
  toggleSound: () => void;
  clearActiveBlock: () => void;
  resetAuction: (keepTeamsAndPreSelected: boolean) => void;
  importFullStateJson: (rawJson: string) => boolean;
}

const AuctionContext = createContext<AuctionContextValue | null>(null);

function loadLocalBrowserGrades(initialState: AuctionState): AuctionState {
  if (typeof window === 'undefined') return initialState;
  try {
    const rawGrades = localStorage.getItem('tkpl_trial_grades_v1');
    const rawStarred = localStorage.getItem('tkpl_starred');
    if (!rawGrades && !rawStarred) return initialState;

    const combined = JSON.stringify({
      grades: rawGrades ? JSON.parse(rawGrades) : {},
      starred: rawStarred ? JSON.parse(rawStarred) : [],
    });
    const { traits, importedCount } = parseTrialGradesJson(combined, initialState.playerTraits);
    if (importedCount > 0) {
      return { ...initialState, playerTraits: traits };
    }
  } catch {
    // Ignore localStorage parse issue
  }
  return initialState;
}

export const AuctionProvider: React.FC<{
  children: React.ReactNode;
  initialPlayersOverride?: AuctionPlayer[];
}> = ({ children, initialPlayersOverride }) => {
  const senderIdRef = useRef<string>(
    `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  );
  const channelRef = useRef<BroadcastChannel | null>(null);
  const prevBannerTimestampRef = useRef<number>(0);
  const prevBidCountRef = useRef<number>(0);

  const [players, setPlayers] = useState<AuctionPlayer[]>(initialPlayersOverride ?? []);
  const [loadingPlayers, setLoadingPlayers] = useState<boolean>(!initialPlayersOverride);
  const [lanInfo, setLanInfo] = useState<LanServerInfo | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [serverConnected, setServerConnected] = useState<boolean>(false);

  const [state, setState] = useState<AuctionState>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as AuctionState;
          if (parsed && Array.isArray(parsed.teams) && parsed.config) {
            return loadLocalBrowserGrades(parsed);
          }
        }
      } catch {
        // Fallback to initial state
      }
    }
    return loadLocalBrowserGrades(createInitialAuctionState(8));
  });

  const playerByRegNo = useMemo(() => {
    const map = new Map<string, AuctionPlayer>();
    for (const p of players) {
      map.set(p.reg_no, p);
    }
    return map;
  }, [players]);

  const activePlayer = useMemo(() => {
    if (!state.activePlayerRegNo) return null;
    return playerByRegNo.get(state.activePlayerRegNo) ?? null;
  }, [state.activePlayerRegNo, playerByRegNo]);

  const teamMetrics = useMemo(() => {
    return computeAllTeamsMetrics(state, players);
  }, [state, players]);

  // Persist and broadcast helper
  const commitState = useCallback((nextState: AuctionState, reason = 'UPDATE') => {
    const stamped: AuctionState = {
      ...nextState,
      version: (nextState.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };
    setState(stamped);

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
      } catch {
        // Ignore quota limits
      }
    }

    if (channelRef.current) {
      try {
        channelRef.current.postMessage({
          type: 'STATE_UPDATE',
          senderId: senderIdRef.current,
          state: stamped,
        });
      } catch {
        // Ignore closed channel
      }
    }

    // Persist to local Node server disk (`reports/auction_state.json`) & SSE broadcast
    if (typeof fetch === 'function') {
      fetch('/api/auction/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: senderIdRef.current,
          reason,
          state: stamped,
        }),
      })
        .then((res) => {
          if (res.ok) {
            setServerConnected(true);
            setLastSavedAt(
              new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })
            );
          }
        })
        .catch(() => {
          // Offline browser-only mode still works via localStorage
        });
    }
  }, []);

  // Play audio cues when remote state updates arrive (e.g. on the Projector window)
  const handleIncomingRemoteState = useCallback((incoming: AuctionState) => {
    setState((prev) => {
      if (incoming.updatedAt === prev.updatedAt && incoming.version === prev.version) {
        return prev;
      }
      // Audio cues on remote screens
      if (incoming.config?.soundEnabled) {
        if (
          incoming.lastActionBanner &&
          incoming.lastActionBanner.timestamp !== prevBannerTimestampRef.current
        ) {
          prevBannerTimestampRef.current = incoming.lastActionBanner.timestamp;
          if (incoming.lastActionBanner.type === 'SOLD') {
            playSoldFanfareSound(true);
          } else if (incoming.lastActionBanner.type === 'UNSOLD') {
            playUnsoldSound(true);
          }
        } else if (incoming.bidHistory.length > prevBidCountRef.current) {
          playBidSound(true);
        } else if (
          (incoming.blockStatus === 'GOING_ONCE' || incoming.blockStatus === 'GOING_TWICE') &&
          incoming.blockStatus !== prev.blockStatus
        ) {
          playGoingCallSound(true);
        }
      }
      prevBidCountRef.current = incoming.bidHistory.length;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
      } catch {
        // Ignore
      }
      return incoming;
    });
  }, []);

  // Load 460 approved players + initial server state + LAN info + SSE stream
  useEffect(() => {
    let active = true;

    if (!initialPlayersOverride) {
      fetch('/api/auction/players')
        .then((r) => (r.ok ? r.json() : null))
        .then((payload) => {
          if (!active || !payload || !Array.isArray(payload.players)) return;
          setPlayers(payload.players);
          setLoadingPlayers(false);
          setServerConnected(true);
        })
        .catch(() => {
          if (active) setLoadingPlayers(false);
        });
    }

    fetch('/api/auction/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((serverData) => {
        if (!active || !serverData) return;
        const loadedState = (serverData.state ?? serverData) as AuctionState | null;
        if (loadedState && Array.isArray(loadedState.teams) && loadedState.config) {
          setServerConnected(true);
          handleIncomingRemoteState(loadLocalBrowserGrades(loadedState));
        }
      })
      .catch(() => {});

    fetch('/api/auction/lan-info')
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        if (active && info && info.mobileUrl) {
          setLanInfo(info as LanServerInfo);
          setServerConnected(true);
        }
      })
      .catch(() => {});

    // Connect BroadcastChannel for instant same-laptop multi-window sync
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      channelRef.current = bc;
      bc.onmessage = (ev) => {
        const msg = ev.data;
        if (msg?.type === 'STATE_UPDATE' && msg.senderId !== senderIdRef.current && msg.state) {
          handleIncomingRemoteState(msg.state as AuctionState);
        }
      };
    }

    // Also listen to storage events
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY && ev.newValue) {
        try {
          const parsed = JSON.parse(ev.newValue) as AuctionState;
          if (parsed && Array.isArray(parsed.teams)) {
            handleIncomingRemoteState(parsed);
          }
        } catch {
          // Ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);

    // Connect Server-Sent Events (SSE) for Hall Wi-Fi & multi-device real-time sync
    let es: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      try {
        es = new EventSource('/api/auction/stream');
        es.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data);
            if (msg?.type === 'CONNECTED') {
              setServerConnected(true);
            } else if (
              msg?.type === 'STATE_UPDATE' &&
              msg.senderId !== senderIdRef.current &&
              msg.state
            ) {
              setServerConnected(true);
              handleIncomingRemoteState(msg.state as AuctionState);
            }
          } catch {
            // Ignore malformed SSE packet
          }
        };
      } catch {
        // Ignore if EventSource unavailable
      }
    }

    return () => {
      active = false;
      window.removeEventListener('storage', onStorage);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
      if (es) {
        es.close();
      }
    };
  }, [initialPlayersOverride, handleIncomingRemoteState]);

  const putPlayerOnBlock = useCallback(
    (regNo: string, customBasePrice?: number) => {
      const player = playerByRegNo.get(regNo);
      if (!player) return;

      const basePrice =
        customBasePrice && customBasePrice > 0
          ? customBasePrice
          : getPlayerBasePrice(player, state);

      const baseState = withUndoSnapshot(state, `Spotlight ${player.name}`);
      prevBidCountRef.current = 0;

      commitState(
        {
          ...baseState,
          activePlayerRegNo: player.reg_no,
          activeBasePrice: basePrice,
          currentBid: 0,
          leadingTeamId: null,
          bidHistory: [],
          blockStatus: 'BIDDING',
          spinningCandidateRegNos: [],
          lastActionBanner: null,
        },
        'SPOTLIGHT'
      );
    },
    [playerByRegNo, state, commitState]
  );

  const triggerRandomDraw = useCallback(
    (candidates: AuctionPlayer[]) => {
      if (candidates.length === 0) return;
      if (candidates.length === 1) {
        putPlayerOnBlock(candidates[0].reg_no);
        return;
      }

      const winnerIndex = Math.floor(Math.random() * candidates.length);
      const winner = candidates[winnerIndex];

      // Pick up to 10 random preview faces for the shuffle animation
      const sampleRegNos: string[] = [];
      for (let i = 0; i < 8; i++) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        sampleRegNos.push(pick.reg_no);
      }
      sampleRegNos.push(winner.reg_no);

      let step = 0;
      const interval = setInterval(() => {
        const currentReg = sampleRegNos[step % sampleRegNos.length];
        playSpinTickSound(state.config.soundEnabled);

        if (step < sampleRegNos.length - 1) {
          commitState(
            {
              ...state,
              activePlayerRegNo: currentReg,
              blockStatus: 'SPINNING',
              spinningCandidateRegNos: sampleRegNos,
              lastActionBanner: null,
            },
            'SPINNING'
          );
          step += 1;
        } else {
          clearInterval(interval);
          const basePrice = getPlayerBasePrice(winner, state);
          const baseState = withUndoSnapshot(state, `Random Draw ${winner.name}`);
          playBidSound(state.config.soundEnabled);
          commitState(
            {
              ...baseState,
              activePlayerRegNo: winner.reg_no,
              activeBasePrice: basePrice,
              currentBid: 0,
              leadingTeamId: null,
              bidHistory: [],
              blockStatus: 'BIDDING',
              spinningCandidateRegNos: [],
              lastActionBanner: null,
            },
            'SPOTLIGHT'
          );
        }
      }, 145);
    },
    [state, putPlayerOnBlock, commitState]
  );

  const placeTeamBid = useCallback(
    (
      teamId: string,
      options?: { customAmount?: number; customIncrement?: number }
    ): { ok: boolean; error?: string } => {
      if (!activePlayer) {
        return { ok: false, error: 'Select a player onto the auction block first.' };
      }

      const metrics = teamMetrics.find((m) => m.team.id === teamId);
      if (!metrics) {
        return { ok: false, error: 'Franchise team not found.' };
      }

      let targetAmount: number | undefined = options?.customAmount;
      if (!targetAmount && options?.customIncrement) {
        targetAmount =
          !state.leadingTeamId || state.currentBid <= 0
            ? state.activeBasePrice + options.customIncrement
            : state.currentBid + options.customIncrement;
      }

      const eligibility = checkTeamBidEligibility(metrics, activePlayer, state, targetAmount);
      if (!eligibility.canBid) {
        return { ok: false, error: eligibility.reason || 'Team cannot place this bid.' };
      }

      const nextAmount = eligibility.nextBidAmount;
      const newBidEntry = {
        teamId: metrics.team.id,
        teamName: metrics.team.name,
        teamShortName: metrics.team.shortName,
        teamColor: metrics.team.color,
        amount: nextAmount,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };

      const baseState = withUndoSnapshot(
        state,
        `Bid ${formatRupees(nextAmount)} by ${metrics.team.shortName}`
      );
      const nextHistory = [newBidEntry, ...baseState.bidHistory];
      prevBidCountRef.current = nextHistory.length;
      playBidSound(state.config.soundEnabled);

      commitState(
        {
          ...baseState,
          currentBid: nextAmount,
          leadingTeamId: metrics.team.id,
          bidHistory: nextHistory,
          blockStatus: 'BIDDING',
          lastActionBanner: null,
        },
        'BID'
      );

      return { ok: true };
    },
    [activePlayer, teamMetrics, state, commitState]
  );

  const setGoingStatus = useCallback(
    (status: 'BIDDING' | 'GOING_ONCE' | 'GOING_TWICE') => {
      if (!activePlayer) return;
      if (status === 'GOING_ONCE' || status === 'GOING_TWICE') {
        playGoingCallSound(state.config.soundEnabled);
      }
      commitState(
        {
          ...state,
          blockStatus: status,
        },
        status
      );
    },
    [activePlayer, state, commitState]
  );

  const markActivePlayerSold = useCallback(
    (overrideTeamId?: string, overridePrice?: number): { ok: boolean; error?: string } => {
      if (!activePlayer) {
        return { ok: false, error: 'No active player on the block.' };
      }

      const winningTeamId = overrideTeamId || state.leadingTeamId;
      const winningPrice =
        overridePrice && overridePrice > 0
          ? overridePrice
          : state.currentBid > 0
            ? state.currentBid
            : state.activeBasePrice;

      if (!winningTeamId) {
        return {
          ok: false,
          error: 'No team holds a bid yet. Click a team paddle first (or mark UNSOLD).',
        };
      }

      const metrics = teamMetrics.find((m) => m.team.id === winningTeamId);
      if (!metrics) {
        return { ok: false, error: 'Winning team not found.' };
      }

      if (metrics.isSquadFull) {
        return { ok: false, error: `${metrics.team.name} squad is already full!` };
      }

      if (winningPrice > metrics.remainingPurse) {
        return {
          ok: false,
          error: `${metrics.team.name} only has ${formatRupees(metrics.remainingPurse)} left!`,
        };
      }

      const baseState = withUndoSnapshot(
        state,
        `SOLD ${activePlayer.name} to ${metrics.team.shortName}`
      );
      const nextUnsold = { ...baseState.unsoldPlayers };
      delete nextUnsold[activePlayer.reg_no];

      const bannerTimestamp = Date.now();
      prevBannerTimestampRef.current = bannerTimestamp;
      playSoldFanfareSound(state.config.soundEnabled);

      commitState(
        {
          ...baseState,
          currentBid: winningPrice,
          leadingTeamId: winningTeamId,
          blockStatus: 'SOLD',
          soldPlayers: {
            ...baseState.soldPlayers,
            [activePlayer.reg_no]: {
              regNo: activePlayer.reg_no,
              teamId: winningTeamId,
              price: winningPrice,
              acquisitionType: 'auction_bid',
              label: `Round ${baseState.round} Auction`,
              soldAt: new Date().toISOString(),
              round: baseState.round,
            },
          },
          unsoldPlayers: nextUnsold,
          lastActionBanner: {
            type: 'SOLD',
            text: `SOLD TO ${metrics.team.name.toUpperCase()} FOR ${formatRupees(winningPrice)}!`,
            teamId: metrics.team.id,
            teamName: metrics.team.name,
            teamColor: metrics.team.color,
            price: winningPrice,
            regNo: activePlayer.reg_no,
            playerName: activePlayer.name,
            timestamp: bannerTimestamp,
          },
        },
        'SOLD'
      );

      return { ok: true };
    },
    [activePlayer, state, teamMetrics, commitState]
  );

  const markActivePlayerUnsold = useCallback(() => {
    if (!activePlayer) return;

    const baseState = withUndoSnapshot(state, `UNSOLD ${activePlayer.name}`);
    const nextSold = { ...baseState.soldPlayers };
    delete nextSold[activePlayer.reg_no];

    const bannerTimestamp = Date.now();
    prevBannerTimestampRef.current = bannerTimestamp;
    playUnsoldSound(state.config.soundEnabled);

    commitState(
      {
        ...baseState,
        blockStatus: 'UNSOLD',
        soldPlayers: nextSold,
        unsoldPlayers: {
          ...baseState.unsoldPlayers,
          [activePlayer.reg_no]: {
            regNo: activePlayer.reg_no,
            markedAt: new Date().toISOString(),
            round: baseState.round,
          },
        },
        lastActionBanner: {
          type: 'UNSOLD',
          text: `${activePlayer.name.toUpperCase()} (#${activePlayer.short_no}) — UNSOLD IN ROUND ${baseState.round}`,
          regNo: activePlayer.reg_no,
          playerName: activePlayer.name,
          timestamp: bannerTimestamp,
        },
      },
      'UNSOLD'
    );
  }, [activePlayer, state, commitState]);

  const undoLastAction = useCallback((): boolean => {
    if (!state.undoStack || state.undoStack.length === 0) return false;
    const [latest, ...restUndo] = state.undoStack;
    commitState(
      {
        ...latest.snapshot,
        undoStack: restUndo,
      },
      'UNDO'
    );
    return true;
  }, [state.undoStack, commitState]);

  const reopenPlayerToBlock = useCallback(
    (regNo: string) => {
      const player = playerByRegNo.get(regNo);
      if (!player) return;

      const baseState = withUndoSnapshot(state, `Re-open ${player.name}`);
      const nextSold = { ...baseState.soldPlayers };
      const nextUnsold = { ...baseState.unsoldPlayers };
      delete nextSold[regNo];
      delete nextUnsold[regNo];

      const basePrice = getPlayerBasePrice(player, baseState);
      commitState(
        {
          ...baseState,
          soldPlayers: nextSold,
          unsoldPlayers: nextUnsold,
          activePlayerRegNo: regNo,
          activeBasePrice: basePrice,
          currentBid: 0,
          leadingTeamId: null,
          bidHistory: [],
          blockStatus: 'BIDDING',
          lastActionBanner: null,
        },
        'REOPEN'
      );
    },
    [playerByRegNo, state, commitState]
  );

  const startUnsoldRound2 = useCallback(
    (dropBasePriceToMin: boolean): number => {
      const unsoldCount = Object.keys(state.unsoldPlayers).length;
      if (unsoldCount === 0) return 0;

      const baseState = withUndoSnapshot(state, `Start Round 2 (${unsoldCount} Unsold Players)`);
      commitState(
        {
          ...baseState,
          round: baseState.round + 1,
          unsoldPlayers: {},
          config: {
            ...baseState.config,
            round2DropBasePriceToMin: dropBasePriceToMin,
          },
          activePlayerRegNo: null,
          currentBid: 0,
          leadingTeamId: null,
          bidHistory: [],
          blockStatus: 'IDLE',
          lastActionBanner: {
            type: 'INFO',
            text: `ROUND ${baseState.round + 1} STARTED — ${unsoldCount} UNSOLD PLAYERS RE-ENTERED INTO POOL!`,
            timestamp: Date.now(),
          },
        },
        'START_ROUND_2'
      );
      return unsoldCount;
    },
    [state, commitState]
  );

  const assignPreSelected = useCallback(
    (params: {
      regNo: string;
      teamId: string;
      price: number;
      acquisitionType: AcquisitionType;
      customLabel?: string;
      isU19Override?: boolean;
    }) => {
      const next = assignPreSelectedPlayer(state, params);
      commitState(next, 'PRE_ASSIGN');
    },
    [state, commitState]
  );

  const removeSoldOrPreSelected = useCallback(
    (regNo: string) => {
      if (!state.soldPlayers[regNo] && !state.unsoldPlayers[regNo]) return;
      const baseState = withUndoSnapshot(state, `Remove ${regNo} from squad`);
      const nextSold = { ...baseState.soldPlayers };
      const nextUnsold = { ...baseState.unsoldPlayers };
      delete nextSold[regNo];
      delete nextUnsold[regNo];

      commitState(
        {
          ...baseState,
          soldPlayers: nextSold,
          unsoldPlayers: nextUnsold,
        },
        'REMOVE_PLAYER'
      );
    },
    [state, commitState]
  );

  const updatePlayerTrait = useCallback(
    (regNo: string, patch: Partial<PlayerTraitRecord>) => {
      const prev = state.playerTraits[regNo] || {
        grade: '',
        present: false,
        isMarquee: false,
        notes: '',
      };
      const updatedTrait: PlayerTraitRecord = { ...prev, ...patch };
      commitState(
        {
          ...state,
          playerTraits: {
            ...state.playerTraits,
            [regNo]: updatedTrait,
          },
        },
        'TRAIT_UPDATE'
      );
    },
    [state, commitState]
  );

  const importTrialGrades = useCallback(
    (rawJson: string): { ok: boolean; count: number; error?: string } => {
      try {
        const { traits, importedCount } = parseTrialGradesJson(rawJson, state.playerTraits);
        commitState(
          {
            ...state,
            playerTraits: traits,
          },
          'IMPORT_GRADES'
        );
        return { ok: true, count: importedCount };
      } catch (err) {
        return { ok: false, count: 0, error: err instanceof Error ? err.message : String(err) };
      }
    },
    [state, commitState]
  );

  const updateTeamsAndConfig = useCallback(
    (teams: FranchiseTeam[], config: AuctionConfig) => {
      const baseState = withUndoSnapshot(state, 'Update Teams & Settings');
      commitState(
        {
          ...baseState,
          teams,
          config,
        },
        'SETTINGS_UPDATE'
      );
    },
    [state, commitState]
  );

  const toggleSound = useCallback(() => {
    commitState(
      {
        ...state,
        config: {
          ...state.config,
          soundEnabled: !state.config.soundEnabled,
        },
      },
      'TOGGLE_SOUND'
    );
  }, [state, commitState]);

  const clearActiveBlock = useCallback(() => {
    commitState(
      {
        ...state,
        activePlayerRegNo: null,
        currentBid: 0,
        leadingTeamId: null,
        bidHistory: [],
        blockStatus: 'IDLE',
        lastActionBanner: null,
      },
      'CLEAR_BLOCK'
    );
  }, [state, commitState]);

  const resetAuction = useCallback(
    (keepTeamsAndPreSelected: boolean) => {
      const baseState = withUndoSnapshot(state, 'Reset Auction');
      if (keepTeamsAndPreSelected) {
        const keptSold: Record<string, (typeof state.soldPlayers)[string]> = {};
        for (const [regNo, entry] of Object.entries(baseState.soldPlayers)) {
          if (entry.acquisitionType !== 'auction_bid') {
            keptSold[regNo] = entry;
          }
        }
        commitState(
          {
            ...baseState,
            round: 1,
            soldPlayers: keptSold,
            unsoldPlayers: {},
            activePlayerRegNo: null,
            currentBid: 0,
            leadingTeamId: null,
            bidHistory: [],
            blockStatus: 'IDLE',
            lastActionBanner: null,
          },
          'RESET_BIDS_ONLY'
        );
      } else {
        const fresh = loadLocalBrowserGrades(createInitialAuctionState(state.teams.length || 8));
        commitState(
          {
            ...fresh,
            undoStack: baseState.undoStack,
          },
          'FACTORY_RESET'
        );
      }
    },
    [state, commitState]
  );

  const importFullStateJson = useCallback(
    (rawJson: string): boolean => {
      try {
        const parsed = JSON.parse(rawJson) as AuctionState;
        if (parsed && Array.isArray(parsed.teams) && parsed.config) {
          commitState(parsed, 'BACKUP');
          return true;
        }
      } catch {
        // Ignore
      }
      return false;
    },
    [commitState]
  );

  const value = useMemo<AuctionContextValue>(
    () => ({
      players,
      playerByRegNo,
      loadingPlayers,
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
      assignPreSelected,
      removeSoldOrPreSelected,
      updatePlayerTrait,
      importTrialGrades,
      updateTeamsAndConfig,
      toggleSound,
      clearActiveBlock,
      resetAuction,
      importFullStateJson,
    }),
    [
      players,
      playerByRegNo,
      loadingPlayers,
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
      assignPreSelected,
      removeSoldOrPreSelected,
      updatePlayerTrait,
      importTrialGrades,
      updateTeamsAndConfig,
      toggleSound,
      clearActiveBlock,
      resetAuction,
      importFullStateJson,
    ]
  );

  return <AuctionContext.Provider value={value}>{children}</AuctionContext.Provider>;
};

export function useAuction(): AuctionContextValue {
  const ctx = useContext(AuctionContext);
  if (!ctx) {
    throw new Error('useAuction must be used inside an <AuctionProvider>');
  }
  return ctx;
}
