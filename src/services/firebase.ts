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
  [...entries].sort((a, b) => b.finalScore - a.finalScore || b.levelReached - a.levelReached || b.survivedTimeMs - a.survivedTimeMs);

export const leaderboardService = {
  isConfigured: hasFirebaseConfig,

  async saveSession(session: SessionResult): Promise<void> {
    const payload = {
      ...session,
      createdAt: Date.now(),
    };

    if (!db) {
      const current = getLocalEntries();
      setLocalEntries(sortEntries([...current, payload]));
      return;
    }

    await addDoc(collection(db, 'cubixScores'), {
      ...session,
      createdAt: serverTimestamp(),
    });
  },

  async fetchLeaderboard(maxEntries = 10): Promise<LeaderboardEntry[]> {
    if (!db) {
      return sortEntries(getLocalEntries()).slice(0, maxEntries);
    }

    const q = query(collection(db, 'cubixScores'), orderBy('finalScore', 'desc'), limit(maxEntries));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc: import('firebase/firestore').QueryDocumentSnapshot) => {
      const data = doc.data() as Record<string, unknown>;
      const createdAt = typeof data.createdAt === 'object' && data.createdAt && 'toMillis' in (data.createdAt as object)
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
  },

  async getLeaderboardPosition(score: number): Promise<number | undefined> {
    const entries = await this.fetchLeaderboard(100);
    const sorted = sortEntries(entries);
    const index = sorted.findIndex((entry) => score >= entry.finalScore);
    return index >= 0 ? index + 1 : sorted.length + 1;
  },
};
