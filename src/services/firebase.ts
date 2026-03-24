import { initializeApp } from 'firebase/app';
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { LeaderboardEntry, SessionResult } from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasFirebaseConfig = Object.values(firebaseConfig).every(Boolean);
const app = hasFirebaseConfig ? initializeApp(firebaseConfig) : null;
const db = app ? getFirestore(app) : null;
const LOCAL_KEY = 'cubix-local-leaderboard';

const getLocalEntries = (): LeaderboardEntry[] => {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as LeaderboardEntry[]) : [];
  } catch {
    return [];
  }
};

const setLocalEntries = (entries: LeaderboardEntry[]) => {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(entries));
};

const sortEntries = (entries: LeaderboardEntry[]) =>
  [...entries].sort(
    (a, b) =>
      b.finalScore - a.finalScore ||
      b.levelReached - a.levelReached ||
      b.survivedTimeMs - a.survivedTimeMs ||
      (b.createdAt ?? 0) - (a.createdAt ?? 0),
  );

const saveLocalSession = (session: SessionResult) => {
  const payload: LeaderboardEntry = {
    ...session,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
  };

  const current = getLocalEntries();
  setLocalEntries(sortEntries([...current, payload]));
};

export const leaderboardService = {
  isConfigured: hasFirebaseConfig,

  async saveSession(session: SessionResult): Promise<void> {
    if (!db) {
      saveLocalSession(session);
      return;
    }

    try {
      await addDoc(collection(db, 'cubixScores'), {
        ...session,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Failed to save to Firestore, using local leaderboard instead:', error);
      saveLocalSession(session);
    }
  },

  async fetchLeaderboard(maxEntries = 10): Promise<LeaderboardEntry[]> {
    const localEntries = sortEntries(getLocalEntries());

    if (!db) {
      return localEntries.slice(0, maxEntries);
    }

    try {
      const q = query(collection(db, 'cubixScores'), orderBy('finalScore', 'desc'), limit(maxEntries));
      const snapshot = await getDocs(q);
      const remoteEntries = snapshot.docs.map((doc) => {
        const data = doc.data() as Record<string, unknown>;
        const createdAt =
          typeof data.createdAt === 'object' &&
          data.createdAt &&
          'toMillis' in (data.createdAt as object)
            ? (data.createdAt as { toMillis: () => number }).toMillis()
            : undefined;

        return {
          id: doc.id,
          playerName: String(data.playerName ?? 'Unknown'),
          finalScore: Number(data.finalScore ?? 0),
          levelReached: Number(data.levelReached ?? 1),
          survivedTimeMs: Number(data.survivedTimeMs ?? 0),
          datePlayed: String(data.datePlayed ?? new Date().toISOString()),
          createdAt,
        } satisfies LeaderboardEntry;
      });

      const merged = sortEntries([...remoteEntries, ...localEntries]);
      return merged.slice(0, maxEntries);
    } catch (error) {
      console.error('Failed to fetch Firestore leaderboard, using local leaderboard instead:', error);
      return localEntries.slice(0, maxEntries);
    }
  },

  async getLeaderboardPosition(score: number): Promise<number | undefined> {
    const entries = await this.fetchLeaderboard(100);
    const index = entries.findIndex((entry) => score >= entry.finalScore);
    return index >= 0 ? index + 1 : entries.length + 1;
  },
};
