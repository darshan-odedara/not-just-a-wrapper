import { useEffect, useState } from 'react';
import {
  records,
  updateRecord,
  schedule,
  exportBackup,
  importBackup,
  resetLearning,
  getIntervals,
  setIntervals,
  defaultIntervals,
  type LearningRecord,
} from '../../lib/storage/learning';
import { boxel } from '../../lib/boxel';
import SyncPanel from './SyncPanel';
import { syncEnabled } from '../../lib/storage/sync';
type Item = { id: string; displayId: string; title: string; url: string; module?: string };
function EmptyReview({ archive, item }: { archive?: boolean; item?: Item }) {
  return (
    <div className="flex items-center gap-4">
      <span className="boxel shrink-0" dangerouslySetInnerHTML={{
        __html: boxel(56, 'sleep', 'Boxel sleeping', archive ? 'archive' : 'queue'),
      }} />
      <div className="text-sm">
        <p className="muted mb-1">{archive
          ? 'Save a bookmark or write a note in a lesson to find it here.'
          : 'No lessons due today. Complete a quiz to schedule a review.'}</p>
        <a className="underline" href={item ? item.url + (archive ? '' : '#practice') : '/roadmap/'}>
          {item ? (archive ? 'Open ' : 'Practice ') + item.title : 'Choose a lesson'}
        </a>
      </div>
    </div>
  );
}

export default function LearningDashboard({
  items,
  mode = 'overview',
}: {
  items: Item[];
  mode?: 'overview' | 'review' | 'settings';
}) {
  const [data, setData] = useState<LearningRecord[]>([]);
  const [message, setMessage] = useState('');
  const [intervalText, setIntervalText] = useState(defaultIntervals.join(', '));
  const [intervals, setLocalIntervals] = useState(defaultIntervals);
  useEffect(() => {
    const load = () =>
      getIntervals()
        .then((value) => {
          setLocalIntervals(value);
          setIntervalText((text) =>
            document.activeElement?.id === 'review-intervals' ? text : value.join(', '),
          );
        })
        .catch(() => setMessage('Review settings are unavailable.'));
    void load();
    window.addEventListener('learning-change', load);
    return () => window.removeEventListener('learning-change', load);
  }, []);
  useEffect(() => {
    const load = () =>
      records()
        .then(setData)
        .catch(() => setMessage('Local storage is unavailable.'));
    load();
    window.addEventListener('learning-change', load);
    return () => window.removeEventListener('learning-change', load);
  }, []);
  const completed = data.filter((r) => r.status === 'completed').length;
  const mastered = data.filter((r) => r.bestScore >= 80 && r.labStatus === 'passed').length;
  const recent = data
    .filter((row) => row.status !== 'not_started')
    .sort((a, b) =>
      (b.lastStudiedAt ?? b.lastVisitedAt).localeCompare(a.lastStudiedAt ?? a.lastVisitedAt),
    )[0];
  const lastIndex = items.findIndex((item) => item.id === recent?.lessonId);
  const remaining = [...items.slice(lastIndex + 1), ...items.slice(0, lastIndex + 1)];
  const next =
    recent?.status === 'in_progress'
      ? items[lastIndex]
      : remaining.find(
          (item) => !data.some((r) => r.lessonId === item.id && r.status === 'completed'),
        );
  const upcoming = data
    .flatMap((r) => (r.nextReviewAt ? [Date.parse(r.nextReviewAt)] : []))
    .sort((a, b) => a - b)[0];
  const due = data.filter((r) => r.nextReviewAt && new Date(r.nextReviewAt) <= new Date());
  async function review(record: LearningRecord, recalled: boolean) {
    try {
      await updateRecord(record.lessonId, (current) =>
        current.nextReviewAt === record.nextReviewAt
          ? schedule(current, recalled, intervals)
          : current,
      );
    } catch {
      setMessage('Could not save this review. Please retry.');
    }
  }
  async function download() {
    try {
      const blob = new Blob([await exportBackup()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'njaw-learning.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('Backup exported.');
    } catch {
      setMessage('Export failed.');
    }
  }
  if (mode === 'settings')
    return (
      <div className="space-y-4">
        <SyncPanel />
        <div className="card space-y-5">
          <div>
            <div className="eyebrow">Backup & portability</div>
            <h2 className="section-title mt-1.5">Learning data</h2>
            <p className="muted text-sm mt-1">
              Back up your progress, notes and bookmarks as JSON. Import merges records by lesson
              ID.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="button primary" onClick={download}>
              Export backup
            </button>
            <label className="button file-button">
              <input
                className="sr-only"
                type="file"
                accept=".json,application/json"
                aria-label="Import backup"
                onChange={async (e) => {
                  try {
                    const file = e.target.files?.[0];
                    if (file) {
                      await importBackup(await file.text());
                      const imported = await getIntervals();
                      setIntervalText(imported.join(', '));
                      setLocalIntervals(imported);
                      setMessage('Backup imported from ' + file.name + '.');
                    }
                  } catch {
                    setMessage('Invalid backup or storage error.');
                  }
                  e.target.value = '';
                }}
              />
              Import backup
            </label>
          </div>
          <div className="danger-zone">
            <p className="text-sm muted">
              Delete all progress, notes and review settings. This also clears synced data on
              connected devices.
            </p>
            <button
              className="button danger"
              onClick={async () => {
                if (
                  confirm(
                    syncEnabled
                      ? 'Delete all progress and notes on every synced device? Export a backup first if needed.'
                      : 'Delete all local learning data?',
                  )
                ) {
                  try {
                    await resetLearning(syncEnabled);
                    setIntervalText(defaultIntervals.join(', '));
                    setLocalIntervals(defaultIntervals);
                    setMessage('Learning data reset.');
                  } catch {
                    setMessage('Reset failed.');
                  }
                }
              }}
            >
              Reset learning data
            </button>
          </div>
        </div>
        <div className="card space-y-4">
          <div>
            <div className="eyebrow">Spaced repetition</div>
            <h2 className="section-title mt-1.5">Review schedule</h2>
          </div>
          <label className="block text-sm font-medium">
            Review intervals in days (five increasing values)
            <input
              className="field mt-2 mono"
              id="review-intervals"
              value={intervalText}
              onChange={(e) => setIntervalText(e.target.value)}
            />
          </label>
          <button
            className="button"
            onClick={async () => {
              try {
                const values = intervalText.split(',').map((v) => Number(v.trim()));
                await setIntervals(values);
                setLocalIntervals(values);
                setMessage('Review intervals saved.');
              } catch {
                setMessage('Enter five increasing whole days from 1 to 365.');
              }
            }}
          >
            Save review intervals
          </button>
        </div>
        {message && (
          <p role="status" className="pill pill-accent">
            {message}
          </p>
        )}
      </div>
    );
  if (mode === 'review')
    return (
      <div className="space-y-5">
        {message && (
          <p role="status" className="pill pill-accent">
            {message}
          </p>
        )}
        <section className="card">
          <div className="eyebrow">Active recall queue</div>
          <h2 className="section-title mt-1.5 mb-4">Due for review ({due.length})</h2>
          {due.length ? (
            due.map((r) => {
              const item = items.find((i) => i.id === r.lessonId);
              return (
                item && (
                  <div className="lesson-row" key={r.lessonId}>
                    <a className="font-medium" href={item.url}>
                      {item.title}
                    </a>
                    <div className="flex gap-2">
                      <button className="button" onClick={() => void review(r, false)}>
                        Again
                      </button>
                      <button className="button primary" onClick={() => void review(r, true)}>
                        Recalled
                      </button>
                    </div>
                  </div>
                )
              );
            })
          ) : (
            <EmptyReview item={next ?? items[lastIndex]} />
          )}
        </section>
        <section className="card">
          <div className="eyebrow">Study archive</div>
          <h2 className="section-title mt-1.5 mb-4">Bookmarks and notes</h2>
          {data.filter((r) => r.bookmarks || r.notes).length ? (
            data
              .filter((r) => r.bookmarks || r.notes)
              .map((r) => {
                const item = items.find((i) => i.id === r.lessonId);
                return (
                  item && (
                    <div className="lesson-row" key={r.lessonId}>
                      <div className="min-w-0">
                        <a className="font-semibold" href={item.url}>
                          {item.title}
                        </a>
                        {r.notes && <p className="whitespace-pre-wrap text-sm mt-1">{r.notes}</p>}
                      </div>
                    </div>
                  )
                );
              })
          ) : (
            <EmptyReview archive item={items[lastIndex] ?? next} />
          )}
        </section>
      </div>
    );
  return (
    <div className="card today">
      <div className="today-head">
        <span
          className="boxel"
          dangerouslySetInnerHTML={{
            __html: boxel(64, recent ? 'idle' : 'happy', 'Boxel', 'today'),
          }}
        />
        <div>
          <div className="eyebrow">Today</div>
          <h2
            className="section-title"
            style={{ fontSize: 'var(--text-xl)', marginTop: 'var(--space-2xs)' }}
          >
            {recent ? 'Pick up where you left off.' : 'Your first lesson is ready.'}
          </h2>
        </div>
      </div>
      {next && (
        <div className="well">
          <span className="id">{next.displayId}</span>
          <strong className="block" style={{ fontSize: 'var(--text-lg)', lineHeight: 1.3 }}>
            {next.title}
          </strong>
        </div>
      )}
      <div>
        <div className="flex items-baseline justify-between">
          <strong className="tabular" style={{ font: '800 var(--text-2xl)/1 var(--font-display)' }}>
            {completed}
            <span className="muted" style={{ fontSize: 'var(--text-md)', fontWeight: 500 }}>
              {' '}
              / {items.length}
            </span>
          </strong>
          <span className="muted text-sm">lessons complete</span>
        </div>
        <div className="progress-track mt-2">
          <span style={{ width: (100 * completed) / items.length + '%' }} />
        </div>
      </div>
      <div className="stat-grid">
        <div className="well">
          <strong>{mastered}</strong>
          <span>Mastered</span>
        </div>
        <div className="well">
          <strong style={due.length ? { color: 'var(--color-signal-deep)' } : undefined}>
            {due.length}
          </strong>
          <span>Due for review</span>
        </div>
      </div>
      {upcoming !== undefined && (
        <a className="text-link text-sm" href="/review/">
          Next review: {due.length ? 'Due now' : new Date(upcoming).toLocaleString()}
        </a>
      )}
      {next && (
        <a className="button primary w-full" href={next.url}>
          {recent ? 'Continue learning' : 'Start learning'}
        </a>
      )}
      {message && (
        <p role="status" className="text-sm muted">
          {message}
        </p>
      )}
    </div>
  );
}
