import { useState, useEffect, useCallback } from 'react';
import { Play } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { BetModal } from './components/BetModal';
import { WinModal } from './components/WinModal';
import { RulesModal } from './components/RulesModal';
import { HistoryModal } from './components/HistoryModal';
import { DepositModal } from './components/DepositModal';
import {
  DifficultyMode,
  GamePhase,
  RoundHistoryItem,
  RowData,
} from './types/game';
import { getRowMultipliers } from './utils/multipliers';
import { soundEngine } from './utils/sound';
import {
  clearNextRoundOverride,
  pushRoundHistoryToDb,
  subscribeNextRoundOverride,
  syncLiveRoundToDb,
  trackGameEvent,
  type RoundOverridePayload,
} from './firebase';

import canyonBgImg from './assets/images/western_canyon_bg_1796510267219.jpg';
import parchmentBgImg from './assets/images/western_parchment_bg_1796510268122.jpg';
import goldTileImg from './assets/images/western_gold_tile_1796510267924.jpg';
import dynamiteTileImg from './assets/images/western_dynamite_tile_1796510268863.jpg';
import goldSackImg from './assets/images/western_gold_sack_1796510268633.jpg';

const DEFAULT_BALANCE = 143217.98;
const STORAGE_BALANCE_KEY = 'wwg_balance_v1';
const STORAGE_HISTORY_KEY = 'wwg_history_v1';

function createBoard(
  mode: DifficultyMode,
  presetSafeCols?: number[]
): RowData[] {
  const cols = mode === '2x' ? 2 : 3;
  const multipliers = getRowMultipliers(mode);

  return multipliers.map((multiplier, rowIndex) => {
    const preset = presetSafeCols?.[rowIndex];
    const safeCol =
      typeof preset === 'number' && preset >= 0 && preset < cols
        ? preset
        : Math.floor(Math.random() * cols);
    const tiles = Array.from({ length: cols }, (_, colIndex) => ({
      colIndex,
      outcome: colIndex === safeCol ? ('GOLD' as const) : ('DYNAMITE' as const),
      picked: false,
      revealed: false,
    }));

    return {
      rowIndex,
      multiplier,
      tiles,
    };
  });
}

function extractSafeCols(board: RowData[]): number[] {
  return board.map((row) => {
    const idx = row.tiles.findIndex((t) => t.outcome === 'GOLD');
    return idx >= 0 ? idx : 0;
  });
}

function createEmptyBoard(mode: DifficultyMode): RowData[] {
  const cols = mode === '2x' ? 2 : 3;
  const multipliers = getRowMultipliers(mode);

  return multipliers.map((multiplier, rowIndex) => ({
    rowIndex,
    multiplier,
    tiles: Array.from({ length: cols }, (_, colIndex) => ({
      colIndex,
      outcome: 'GOLD' as const,
      picked: false,
      revealed: false,
    })),
  }));
}

function formatEgp(value: number): string {
  return value % 1 === 0 ? String(value) : value.toFixed(2);
}

function StackedCoinsIcon() {
  return (
    <svg
      width="30"
      height="28"
      viewBox="0 0 32 30"
      fill="none"
      aria-hidden="true"
    >
      <ellipse cx="11" cy="7.5" rx="6.5" ry="2.3" fill="white" />
      <path
        d="M4.5 10.2C4.5 11.5 7.4 12.5 11 12.5C14.6 12.5 17.5 11.5 17.5 10.2V12.6C17.5 13.9 14.6 14.9 11 14.9C7.4 14.9 4.5 13.9 4.5 12.6V10.2Z"
        fill="white"
      />
      <path
        d="M4.5 14.8C4.5 16.1 7.4 17.1 11 17.1C14.6 17.1 17.5 16.1 17.5 14.8V17.2C17.5 18.5 14.6 19.5 11 19.5C7.4 19.5 4.5 18.5 4.5 17.2V14.8Z"
        fill="white"
      />
      <path
        d="M4.5 19.4C4.5 20.7 7.4 21.7 11 21.7C14.6 21.7 17.5 20.7 17.5 19.4V21.8C17.5 23.1 14.6 24.1 11 24.1C7.4 24.1 4.5 23.1 4.5 21.8V19.4Z"
        fill="white"
      />
      <ellipse
        cx="21.5"
        cy="13.8"
        rx="6.2"
        ry="2.2"
        fill="white"
        stroke="#d95800"
        strokeWidth="0.9"
      />
      <path
        d="M15.3 16.3C15.3 17.5 18.1 18.5 21.5 18.5C24.9 18.5 27.7 17.5 27.7 16.3V18.7C27.7 19.9 24.9 20.9 21.5 20.9C18.1 20.9 15.3 19.9 15.3 18.7V16.3Z"
        fill="white"
      />
      <path
        d="M15.3 20.9C15.3 22.1 18.1 23.1 21.5 23.1C24.9 23.1 27.7 22.1 27.7 20.9V23.3C27.7 24.5 24.9 25.5 21.5 25.5C18.1 25.5 15.3 24.5 15.3 23.3V20.9Z"
        fill="white"
      />
    </svg>
  );
}

export default function App() {
  const [balance, setBalance] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BALANCE_KEY);
      if (saved !== null) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_BALANCE;
  });

  const [history, setHistory] = useState<RoundHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (saved) return JSON.parse(saved) as RoundHistoryItem[];
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [difficulty, setDifficulty] = useState<DifficultyMode>('2x');
  const [betAmount, setBetAmount] = useState<number>(20);
  const [phase, setPhase] = useState<GamePhase>('IDLE');
  const [board, setBoard] = useState<RowData[]>(() => createEmptyBoard('2x'));
  const [currentRow, setCurrentRow] = useState<number>(0);
  const [clearedRows, setClearedRows] = useState<number>(0);
  const [currentWin, setCurrentWin] = useState<number>(0);
  const [lastWinAmount, setLastWinAmount] = useState<number>(0);
  const [showWinModal, setShowWinModal] = useState<boolean>(false);
  const [shakeBoard, setShakeBoard] = useState<boolean>(false);

  const [isBetModalOpen, setIsBetModalOpen] = useState<boolean>(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState<boolean>(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [roundId, setRoundId] = useState<string>('');
  const [pendingOverride, setPendingOverride] =
    useState<RoundOverridePayload | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeNextRoundOverride((override) => {
      if (override && override.active && Array.isArray(override.safeCols)) {
        setPendingOverride(override);
      } else {
        setPendingOverride(null);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BALANCE_KEY, String(balance));
    } catch {
      // Ignore
    }
  }, [balance]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore
    }
  }, [history]);

  const recordRound = useCallback(
    (
      result: 'WON' | 'LOST',
      payout: number,
      rows: number,
      multReached: number
    ) => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const entry: RoundHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: timeStr,
        difficulty,
        bet: betAmount,
        payout,
        multiplierReached: multReached,
        rowsCleared: rows,
        result,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 40));
      pushRoundHistoryToDb(entry);
    },
    [difficulty, betAmount]
  );

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  const handleSwitchDifficulty = (nextMode: DifficultyMode) => {
    if (phase === 'PLAYING') return;
    soundEngine.playClick();
    setDifficulty(nextMode);
    setPhase('IDLE');
    setBoard(createEmptyBoard(nextMode));
    setCurrentRow(0);
    setClearedRows(0);
    setCurrentWin(0);
    setShowWinModal(false);
  };

  const handleArrowCycleDifficulty = () => {
    const nextMode: DifficultyMode = difficulty === '2x' ? '3x' : '2x';
    handleSwitchDifficulty(nextMode);
  };

  const handleStartRound = () => {
    if (phase === 'PLAYING') return;
    if (betAmount <= 0 || betAmount > balance) {
      setIsDepositModalOpen(true);
      return;
    }

    soundEngine.playClick();
    trackGameEvent('round_start', { difficulty, bet: betAmount });
    const nextBalance = Number((balance - betAmount).toFixed(2));
    const useOverride =
      pendingOverride &&
      pendingOverride.active &&
      (!pendingOverride.difficulty || pendingOverride.difficulty === difficulty);
    const nextBoard = createBoard(
      difficulty,
      useOverride ? pendingOverride.safeCols : undefined
    );
    if (useOverride) {
      clearNextRoundOverride();
      setPendingOverride(null);
    }
    const newRoundId = `r-${Date.now()}`;
    setRoundId(newRoundId);
    setBalance(nextBalance);
    setBoard(nextBoard);
    setCurrentRow(0);
    setClearedRows(0);
    setCurrentWin(0);
    setShowWinModal(false);
    setShakeBoard(false);
    setPhase('PLAYING');

    syncLiveRoundToDb({
      roundId: newRoundId,
      difficulty,
      betAmount,
      phase: 'PLAYING',
      currentRow: 0,
      clearedRows: 0,
      currentWin: 0,
      safeCols: extractSafeCols(nextBoard),
      balance: nextBalance,
      updatedAt: Date.now(),
    });
  };

  const revealAllBoard = (targetBoard: RowData[]): RowData[] =>
    targetBoard.map((row) => ({
      ...row,
      tiles: row.tiles.map((tile) => ({
        ...tile,
        revealed: true,
      })),
    }));

  const handleCashOut = () => {
    if (phase !== 'PLAYING' || clearedRows === 0) return;

    const payout = currentWin;
    const multReached = getRowMultipliers(difficulty)[clearedRows - 1];
    const nextBalance = Number((balance + payout).toFixed(2));
    soundEngine.playVictory();
    trackGameEvent('round_cashout', {
      difficulty,
      payout,
      rows_cleared: clearedRows,
    });
    setBalance(nextBalance);
    setLastWinAmount(payout);
    setBoard((prev) => revealAllBoard(prev));
    setPhase('WON');
    setShowWinModal(true);
    recordRound('WON', payout, clearedRows, multReached);
    syncLiveRoundToDb({
      roundId: roundId || `r-${Date.now()}`,
      difficulty,
      betAmount,
      phase: 'WON',
      currentRow,
      clearedRows,
      currentWin: payout,
      safeCols: extractSafeCols(board),
      balance: nextBalance,
      updatedAt: Date.now(),
    });
  };

  const handlePickTile = (rowIndex: number, colIndex: number) => {
    if (phase !== 'PLAYING' || rowIndex !== currentRow) return;

    const targetRow = board[rowIndex];
    const pickedTile = targetRow.tiles[colIndex];

    if (pickedTile.outcome === 'GOLD') {
      const nextCleared = rowIndex + 1;
      const winSoFar = Number((betAmount * targetRow.multiplier).toFixed(2));

      const updatedBoard = board.map((r) =>
        r.rowIndex !== rowIndex
          ? r
          : {
              ...r,
              tiles: r.tiles.map((t) =>
                t.colIndex === colIndex
                  ? { ...t, picked: true, revealed: true }
                  : t
              ),
            }
      );

      if (nextCleared >= 5) {
        const nextBalance = Number((balance + winSoFar).toFixed(2));
        soundEngine.playVictory();
        setBoard(revealAllBoard(updatedBoard));
        setClearedRows(5);
        setCurrentWin(winSoFar);
        setLastWinAmount(winSoFar);
        setBalance(nextBalance);
        setPhase('WON');
        setShowWinModal(true);
        recordRound('WON', winSoFar, 5, targetRow.multiplier);
        syncLiveRoundToDb({
          roundId: roundId || `r-${Date.now()}`,
          difficulty,
          betAmount,
          phase: 'WON',
          currentRow: 4,
          clearedRows: 5,
          currentWin: winSoFar,
          safeCols: extractSafeCols(updatedBoard),
          balance: nextBalance,
          updatedAt: Date.now(),
        });
      } else {
        soundEngine.playGoldFound(rowIndex);
        setBoard(updatedBoard);
        setClearedRows(nextCleared);
        setCurrentWin(winSoFar);
        setCurrentRow(rowIndex + 1);
        syncLiveRoundToDb({
          roundId: roundId || `r-${Date.now()}`,
          difficulty,
          betAmount,
          phase: 'PLAYING',
          currentRow: rowIndex + 1,
          clearedRows: nextCleared,
          currentWin: winSoFar,
          safeCols: extractSafeCols(updatedBoard),
          balance,
          updatedAt: Date.now(),
        });
      }
    } else {
      soundEngine.playDynamite();
      setShakeBoard(true);
      setTimeout(() => setShakeBoard(false), 450);

      const updatedBoard = board.map((r) => ({
        ...r,
        tiles: r.tiles.map((t) => ({
          ...t,
          picked:
            r.rowIndex === rowIndex && t.colIndex === colIndex
              ? true
              : t.picked,
          revealed: true,
        })),
      }));

      setBoard(updatedBoard);
      setPhase('LOST');
      trackGameEvent('round_lost', { difficulty, rows_cleared: clearedRows });
      recordRound('LOST', 0, clearedRows, 0);
      syncLiveRoundToDb({
        roundId: roundId || `r-${Date.now()}`,
        difficulty,
        betAmount,
        phase: 'LOST',
        currentRow,
        clearedRows,
        currentWin: 0,
        safeCols: extractSafeCols(updatedBoard),
        balance,
        updatedAt: Date.now(),
      });
    }
  };

  const handleResetGame = () => {
    soundEngine.playClick();
    if (phase === 'PLAYING' && clearedRows === 0) {
      setBalance((prev) => Number((prev + betAmount).toFixed(2)));
    }
    setPhase('IDLE');
    setBoard(createEmptyBoard(difficulty));
    setCurrentRow(0);
    setClearedRows(0);
    setCurrentWin(0);
    setShowWinModal(false);
  };

  const getStatusBanner = () => {
    if (phase === 'PLAYING') {
      if (clearedRows === 0) {
        return {
          bg: 'bg-[#5c5324]',
          text: 'احزر أين الذهب!',
        };
      }
      return {
        bg: 'bg-[#63471a]',
        text: `الأرباح الحالية EGP ${formatEgp(currentWin)}`,
      };
    }
    if (phase === 'WON') {
      return {
        bg: 'bg-[#467d22]',
        text: `أرباحك EGP ${formatEgp(lastWinAmount)}`,
      };
    }
    if (phase === 'LOST') {
      return {
        bg: 'bg-[#8d1d1d]',
        text: 'كنت سيئ الحظ، تريد محاولة أخرى؟',
      };
    }
    return {
      bg: 'bg-[#4f3319]',
      text: 'حدد مستوى الصعوبة وضع رهانك!',
    };
  };

  const statusBanner = getStatusBanner();
  const displayRows = [...board].reverse();
  const isRoundActive = phase === 'PLAYING';
  const canCashOut = isRoundActive && clearedRows > 0;

  return (
    <div className="min-h-dvh flex flex-col relative overflow-x-hidden bg-[#c9a775]">
      {/* Top White App Bar */}
      <TopBar
        balance={balance}
        onOpenDeposit={() => setIsDepositModalOpen(true)}
        onOpenBonus={() => setIsHistoryModalOpen(true)}
        onResetGame={handleResetGame}
      />

      {/* Full Wild West Desert Canyon Stage (covers entire screen below TopBar) */}
      <div className="relative flex-1 flex flex-col justify-between overflow-hidden">
        {/* Continuous Monument Valley Desert Canyon Background */}
        <img
          src={canyonBgImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
        />
        {/* Subtle warm desert atmosphere on upper half while keeping sky & canyon clearly visible */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#e3d7be]/45 via-[#e3d7be]/20 via-55% to-transparent"
        />

        {/* Centered Game Board Column */}
        <div className="relative z-10 w-full max-w-[400px] mx-auto px-3 pt-4 sm:pt-6 pb-3 flex flex-col items-center">
          {/* [?] Button + Status Banner */}
          <div dir="ltr" className="w-full flex items-stretch gap-2 mb-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsRulesModalOpen(true);
              }}
              aria-label="طريقة اللعب"
              className="w-[46px] h-[46px] rounded-[6px] bg-[#0e96a6] hover:bg-[#12a7b8] active:scale-95 text-white font-bold text-[26px] leading-none shadow-[0_2px_6px_rgba(0,0,0,0.28)] flex items-center justify-center transition-all cursor-pointer shrink-0"
            >
              ?
            </button>

            <div
              dir="rtl"
              className={`flex-1 min-h-[46px] rounded-[6px] px-3 py-2 flex items-center justify-center text-white font-bold text-[15px] shadow-[0_2px_6px_rgba(0,0,0,0.28)] transition-colors duration-200 text-center ${statusBanner.bg}`}
            >
              {statusBanner.text}
            </div>
          </div>

          {/* Difficulty Selector Tabs + Arrows */}
          <div
            dir="ltr"
            className="w-full flex items-end justify-center gap-1.5 px-3 relative z-10"
          >
            <button
              type="button"
              onClick={handleArrowCycleDifficulty}
              disabled={isRoundActive}
              aria-label="المستوى السابق"
              className={`pb-2 px-1.5 text-[#9a5c22] hover:text-[#734112] transition-opacity cursor-pointer ${
                isRoundActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <svg
                width="24"
                height="16"
                viewBox="0 0 24 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M23 5.5H9.5V1.5L1 8l8.5 6.5v-4H23V5.5z" />
              </svg>
            </button>

            {(difficulty === '2x' || !isRoundActive) && (
              <button
                type="button"
                onClick={() => handleSwitchDifficulty('2x')}
                disabled={isRoundActive}
                className={`w-[100px] h-9 rounded-t-[8px] font-bold text-[19px] transition-colors flex items-center justify-center cursor-pointer ${
                  difficulty === '2x'
                    ? 'bg-[#e9dac0] text-[#2b1d11] shadow-[0_-2px_6px_rgba(62,38,12,0.16)] relative z-10'
                    : 'bg-[#ceb892] text-[#4b351e] hover:bg-[#d8c39f]'
                }`}
              >
                2x
              </button>
            )}

            {(difficulty === '3x' || !isRoundActive) && (
              <button
                type="button"
                onClick={() => handleSwitchDifficulty('3x')}
                disabled={isRoundActive}
                className={`w-[100px] h-9 rounded-t-[8px] font-bold text-[19px] transition-colors flex items-center justify-center cursor-pointer ${
                  difficulty === '3x'
                    ? 'bg-[#e9dac0] text-[#2b1d11] shadow-[0_-2px_6px_rgba(62,38,12,0.16)] relative z-10'
                    : 'bg-[#ceb892] text-[#4b351e] hover:bg-[#d8c39f]'
                }`}
              >
                3x
              </button>
            )}

            <button
              type="button"
              onClick={handleArrowCycleDifficulty}
              disabled={isRoundActive}
              aria-label="المستوى التالي"
              className={`pb-2 px-1.5 text-[#9a5c22] hover:text-[#734112] transition-opacity cursor-pointer ${
                isRoundActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <svg
                width="24"
                height="16"
                viewBox="0 0 24 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M1 5.5h13.5V1.5L23 8l-8.5 6.5v-4H1V5.5z" />
              </svg>
            </button>
          </div>

          {/* Parchment Tower Board with Vintage Cowboy Watermark */}
          <div
            dir="ltr"
            className={`relative w-full rounded-[6px] overflow-hidden parchment-sheet bg-[#e6d3ad] p-3 sm:p-3.5 ${
              shakeBoard ? 'animate-shake-boom' : ''
            }`}
          >
            {/* Parchment Paper + Cowboy Town Illustration Texture */}
            <img
              src={parchmentBgImg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-70 pointer-events-none select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#e8d6b2]/45 pointer-events-none"
            />

            {/* 5-Row Grid */}
            <div className="relative z-10 flex flex-col gap-2">
              {displayRows.map((row) => {
                const isRowActive =
                  isRoundActive && row.rowIndex === currentRow;

                return (
                  <div
                    key={row.rowIndex}
                    className={`grid gap-2.5 ${
                      difficulty === '2x' ? 'grid-cols-2' : 'grid-cols-3'
                    }`}
                  >
                    {row.tiles.map((tile) => {
                      const showGold =
                        tile.revealed && tile.outcome === 'GOLD';
                      const showPickedDynamite =
                        tile.revealed &&
                        tile.picked &&
                        tile.outcome === 'DYNAMITE';

                      return (
                        <button
                          key={tile.colIndex}
                          type="button"
                          disabled={!isRowActive}
                          onClick={() =>
                            handlePickTile(row.rowIndex, tile.colIndex)
                          }
                          aria-label={`صف ${row.rowIndex + 1} خانة ${
                            tile.colIndex + 1
                          }`}
                          className={`relative h-[50px] sm:h-[54px] rounded-[7px] overflow-hidden transition-all duration-150 ${
                            isRowActive
                              ? 'parchment-slot-active animate-active-tile cursor-pointer'
                              : showPickedDynamite
                              ? 'bg-[#22110d] border border-[#8e2222] shadow-inner cursor-default'
                              : showGold
                              ? 'bg-[#261a0e] border border-[#8f7141] shadow-inner cursor-default'
                              : 'parchment-slot-idle cursor-default'
                          }`}
                        >
                          {showGold && (
                            <img
                              src={goldTileImg}
                              alt="ذهب"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-bottom scale-125"
                            />
                          )}

                          {showPickedDynamite && (
                            <img
                              src={dynamiteTileImg}
                              alt="ديناميت"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-center scale-110"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Victory Overlay Modal inside Parchment Sheet */}
            <WinModal
              isOpen={showWinModal}
              winAmount={lastWinAmount}
              goldSackImage={goldSackImg}
              onClose={() => setShowWinModal(false)}
            />
          </div>
        </div>

        {/* Bottom Wooden Plank Control Bar sitting over the Monument Valley Desert Floor */}
        <div className="relative z-10 w-full mt-auto">
          <div className="wood-plank-bar w-full py-2.5 px-3 border-t border-b border-[#5b3514]">
            <div
              dir="ltr"
              className="w-full max-w-[400px] mx-auto flex items-center gap-2"
            >
              <button
                type="button"
                onClick={() => {
                  if (!isRoundActive) {
                    soundEngine.playClick();
                    setIsBetModalOpen(true);
                  }
                }}
                disabled={isRoundActive}
                aria-label="تعديل قيمة الرهان"
                className={`h-[52px] min-w-[112px] px-3 rounded-[7px] bg-[#eee3cf] border border-[#8d6b3b] shadow-inner flex items-center justify-center font-bold text-[#2b2016] text-[17px] tabular-nums transition-opacity ${
                  isRoundActive
                    ? 'opacity-85 cursor-not-allowed'
                    : 'hover:bg-[#f6ede0] cursor-pointer'
                }`}
              >
                EGP {formatEgp(betAmount)}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isRoundActive) {
                    soundEngine.playClick();
                    setIsBetModalOpen(true);
                  }
                }}
                disabled={isRoundActive}
                aria-label="اختيار الرهان"
                className={`w-[72px] h-[52px] rounded-[7px] flex items-center justify-center shadow-md transition-all shrink-0 ${
                  isRoundActive
                    ? 'bg-[#6e6e6e] text-neutral-300 cursor-not-allowed'
                    : 'bg-gradient-to-b from-[#f07100] to-[#d95700] hover:from-[#ff7e0d] hover:to-[#e35f00] active:scale-95 text-white cursor-pointer'
                }`}
              >
                <StackedCoinsIcon />
              </button>

              {!isRoundActive ? (
                <button
                  type="button"
                  onClick={handleStartRound}
                  aria-label="بدء الجولة"
                  className="flex-1 h-[52px] rounded-[7px] bg-gradient-to-b from-[#559e24] to-[#418218] hover:from-[#60ad2a] hover:to-[#4a911d] active:scale-[0.99] text-white flex items-center justify-center shadow-md transition-all cursor-pointer"
                >
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCashOut}
                  disabled={!canCashOut}
                  className={`flex-1 h-[52px] rounded-[7px] font-bold text-base flex items-center justify-center shadow-md transition-all whitespace-nowrap px-3 ${
                    canCashOut
                      ? 'bg-gradient-to-b from-[#559e24] to-[#418218] hover:from-[#60ad2a] hover:to-[#4a911d] active:scale-[0.99] text-white cursor-pointer'
                      : 'bg-[#6e6e6e] text-neutral-200 cursor-not-allowed'
                  }`}
                >
                  تحصيل الأرباح
                </button>
              )}
            </div>
          </div>

          {/* Open Desert Canyon foreground visible below the wooden plank */}
          <div className="h-32 sm:h-40 w-full pointer-events-none" />
        </div>
      </div>

      {/* Modals */}
      <BetModal
        isOpen={isBetModalOpen}
        currentBet={betAmount}
        maxBalance={balance}
        parchmentBg={parchmentBgImg}
        onConfirm={(nextBet) => {
          setBetAmount(nextBet);
          setIsBetModalOpen(false);
        }}
        onClose={() => setIsBetModalOpen(false)}
      />

      <RulesModal
        isOpen={isRulesModalOpen}
        onClose={() => setIsRulesModalOpen(false)}
      />

      <HistoryModal
        isOpen={isHistoryModalOpen}
        history={history}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onClaimBonus={(amount) => {
          setBalance((prev) => Number((prev + amount).toFixed(2)));
          trackGameEvent('bonus_claimed', { amount });
        }}
        onClearHistory={() => setHistory([])}
        onClose={() => setIsHistoryModalOpen(false)}
      />

      <DepositModal
        isOpen={isDepositModalOpen}
        currentBalance={balance}
        onAddFunds={(amount) =>
          setBalance((prev) => Number((prev + amount).toFixed(2)))
        }
        onResetDefault={() => setBalance(DEFAULT_BALANCE)}
        onClose={() => setIsDepositModalOpen(false)}
      />
    </div>
  );
}
