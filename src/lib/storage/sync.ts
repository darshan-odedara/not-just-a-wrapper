import { reconcile, acknowledge } from './learning';
import { snapshotSchema } from './schema';

export const syncEnabled =
  typeof location !== 'undefined' &&
  location.origin === 'https://notjustawrapper.darshanodedara.workers.dev';
type Status = { message: string; email?: string; busy?: boolean; expired?: boolean };
const initial: Status = { message: 'Saved on this device' };
let status = initial;
const listeners = new Set<() => void>();
export const syncStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  snapshot: () => status,
  server: () => initial,
};

function show(next: Status) {
  status = { email: status.email, ...next };
  listeners.forEach((fn) => fn());
}
let timer: number;
let running = false;
let queued = false;
let delay = 5000;
const endpoint = '/api/progress';
async function request(snapshot?: string) {
  return fetch(endpoint, {
    cache: 'no-store',
    redirect: 'manual',
    credentials: 'same-origin',
    signal: AbortSignal.timeout(15000),
    ...(snapshot
      ? { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: snapshot }
      : {}),
  });
}
function valid(response: Response) {
  if (response.type === 'opaqueredirect' || [401, 403].includes(response.status)) {
    show({ message: 'Sign in again to resume sync.', expired: true });
    return false;
  }
  if (response.status === 413) {
    show({ message: 'Backup exceeds 1 MB. Export a copy and shorten your notes to resume sync.' });
    return false;
  }
  if (!response.ok) throw new Error('Sync unavailable');
  return true;
}

async function exchange() {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await request();
    if (!valid(response)) return;
    const data = await response.json();
    if (typeof data.email !== 'string') throw new Error('Missing identity');
    const remote = snapshotSchema.parse(data);
    show({ message: 'Syncing…', email: data.email, busy: true });
    const { pending, backup } = await reconcile(remote);
    if (pending) {
      const saved = await request(JSON.stringify({ revision: remote.revision, backup }));
      if (saved.status === 409) continue;
      if (!valid(saved)) return;
      const { revision } = await saved.json();
      if (revision !== remote.revision + 1) throw new Error('Unexpected revision');
      if (await acknowledge({ revision, backup })) continue;
    }
    delay = 5000;
    show({ message: 'Synced at ' + new Date().toLocaleTimeString() });
    return;
  }
  throw new Error('Changes pending');
}

export async function syncNow() {
  if (!syncEnabled) return;
  clearTimeout(timer);
  if (running) {
    queued = true;
    return;
  }
  if (!navigator.onLine) {
    show({ message: 'Waiting for connection' });
    return;
  }
  running = true;
  show({ message: 'Syncing…', busy: true });
  try {
    if (navigator.locks) await navigator.locks.request('njaw-progress', exchange);
    else await exchange();
  } catch {
    show({
      message: navigator.onLine ? 'Sync failed. Retrying automatically.' : 'Waiting for connection',
    });
    timer = window.setTimeout(syncNow, delay);
    delay = Math.min(delay * 2, 120000);
  } finally {
    running = false;
    if (queued) {
      queued = false;
      timer = window.setTimeout(syncNow, 500);
    }
  }
}

export function startSync() {
  if (!syncEnabled) return;
  window.addEventListener('learning-local', () => {
    show({
      message: navigator.onLine ? 'Changes saved locally. Sync pending.' : 'Waiting for connection',
    });
    clearTimeout(timer);
    timer = window.setTimeout(syncNow, 1500);
  });
  window.addEventListener('online', syncNow);
  window.addEventListener('offline', () => show({ message: 'Waiting for connection' }));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow();
  });
  void syncNow();
}
