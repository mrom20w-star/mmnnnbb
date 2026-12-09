import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAnalytics,
  isSupported,
  logEvent,
  type Analytics,
} from 'firebase/analytics';
import {
  getDatabase,
  onValue,
  ref,
  set,
  push,
  type Database,
  type Unsubscribe,
} from 'firebase/database';
import { DifficultyMode, GamePhase, RoundHistoryItem } from './types/game';

export const firebaseConfig = {
  apiKey: 'AIzaSyBYw7X0oQzIfzW3NeFjRX_kA1yjM1-ySF8',
  authDomain: 'ssss-de880.firebaseapp.com',
  databaseURL: 'https://ssss-de880-default-rtdb.firebaseio.com',
  projectId: 'ssss-de880',
  storageBucket: 'ssss-de880.firebasestorage.app',
  messagingSenderId: '435440127705',
  appId: '1:435440127705:web:0de52fbaf5a83cb62b78c8',
  measurementId: 'G-43959VXYMB',
};

export const firebaseApp: FirebaseApp = initializeApp(firebaseConfig);
export const realtimeDb: Database = getDatabase(firebaseApp);

let analyticsInstance: Analytics | null = null;

if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analyticsInstance = getAnalytics(firebaseApp);
      }
    })
    .catch(() => {
      // Analytics unavailable in restricted iframe/browser contexts
    });
}

export function trackGameEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (!analyticsInstance) return;
  try {
    logEvent(analyticsInstance, eventName, params);
  } catch {
    // Ignore analytics errors
  }
}

export interface LiveRoundPayload {
  roundId: string;
  difficulty: DifficultyMode;
  betAmount: number;
  phase: GamePhase;
  currentRow: number;
  clearedRows: number;
  currentWin: number;
  safeCols: number[]; // length 5, rowIndex 0 (bottom) -> 4 (top)
  balance: number;
  updatedAt: number;
}

export interface RoundOverridePayload {
  safeCols: number[];
  difficulty?: DifficultyMode;
  active?: boolean;
}

export function syncLiveRoundToDb(payload: LiveRoundPayload): void {
  try {
    set(ref(realtimeDb, 'west_gold/current_round'), payload).catch(() => {});
  } catch {
    // Ignore RTDB write errors when rules block access
  }
}

export function pushRoundHistoryToDb(item: RoundHistoryItem): void {
  try {
    push(ref(realtimeDb, 'west_gold/history'), item).catch(() => {});
  } catch {
    // Ignore RTDB write errors
  }
}

export function subscribeNextRoundOverride(
  onOverride: (override: RoundOverridePayload | null) => void
): Unsubscribe {
  try {
    const overrideRef = ref(realtimeDb, 'west_gold/next_round_override');
    return onValue(
      overrideRef,
      (snapshot) => {
        const val = snapshot.val() as RoundOverridePayload | null;
        onOverride(val);
      },
      () => {
        onOverride(null);
      }
    );
  } catch {
    return () => {};
  }
}

export function clearNextRoundOverride(): void {
  try {
    set(ref(realtimeDb, 'west_gold/next_round_override'), null).catch(() => {});
  } catch {
    // Ignore
  }
}
