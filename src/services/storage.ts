import { TraceRootDatabase } from '@/types/domain';
import { createDemoDatabase } from '@/data/demoSeed';

const DB_KEY = 'traceroot_mvp_db_v1';
const SESSION_KEY = 'traceroot_mvp_session_v1';

export function loadDatabaseSync(): TraceRootDatabase | null {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TraceRootDatabase;
  } catch {
    return null;
  }
}

export function saveDatabase(db: TraceRootDatabase): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export async function ensureDatabaseInitialized(): Promise<TraceRootDatabase> {
  const existing = loadDatabaseSync();
  if (existing && existing.version === 1) {
    return existing;
  }
  const seeded = await createDemoDatabase();
  saveDatabase(seeded);
  return seeded;
}

export async function resetDemoDatabase(): Promise<TraceRootDatabase> {
  const seeded = await createDemoDatabase();
  saveDatabase(seeded);
  return seeded;
}

export function getSessionUserId(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

export function setSessionUserId(userId: string | null): void {
  if (userId) {
    localStorage.setItem(SESSION_KEY, userId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}
