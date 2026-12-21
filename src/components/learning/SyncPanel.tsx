import { useSyncExternalStore } from 'react';
import { Cloud, RefreshCw } from 'lucide-react';
import { syncEnabled, syncStore, syncNow } from '../../lib/storage/sync';

export default function SyncPanel() {
  const state = useSyncExternalStore(syncStore.subscribe, syncStore.snapshot, syncStore.server);
  if (!syncEnabled || state === syncStore.server()) return null;
  return (
    <section className="card space-y-3">
      <div className="eyebrow">Private workspace</div>
      <h2 className="section-title flex items-center gap-2">
        <Cloud size={22} /> Device sync
      </h2>
      {state.email && (
        <p className="text-sm break-all">
          Signed in as <strong>{state.email}</strong>
        </p>
      )}
      <p className="muted text-sm">
        Your progress, notes, bookmarks and review schedule sync when you open a page, return to it
        or save a change. Signing out leaves your local copy on this device.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <span aria-live="polite" className="text-sm">
          {state.message}
        </span>
        {state.expired ? (
          <a className="button primary" href="/settings/">
            Sign in
          </a>
        ) : (
          <button className="button" disabled={state.busy} onClick={() => void syncNow()}>
            <RefreshCw size={15} /> Sync now
          </button>
        )}
        <a className="text-link text-sm" href="/cdn-cgi/access/logout">
          Sign out
        </a>
      </div>
    </section>
  );
}
