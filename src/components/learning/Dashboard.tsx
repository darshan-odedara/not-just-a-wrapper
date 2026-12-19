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
type Item = { id: string; title: string; url: string };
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
    getIntervals()
      .then((value) => {
        setIntervalText(value.join(', '));
        setLocalIntervals(value);
      })
      .catch(() => setMessage('Review settings are unavailable.'));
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
  const recent = [...data].sort((a, b) => b.lastVisitedAt.localeCompare(a.lastVisitedAt))[0];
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
      <div className="card space-y-4">
        <h2 className="section-title">Learning data</h2>
        <p>
          Back up your progress, notes and bookmarks as JSON. Import merges records by lesson ID.
        </p>
        <button className="button primary" onClick={download}>
          Export backup
        </button>
        <label className="block">
          Import backup
          <input
            className="field mt-2"
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              try {
                const file = e.target.files?.[0];
                if (file) {
                  await importBackup(await file.text());
                  const imported = await getIntervals();
                  setIntervalText(imported.join(', '));
                  setLocalIntervals(imported);
                  setMessage('Backup imported.');
                }
              } catch {
                setMessage('Invalid backup or storage error.');
              }
              e.target.value = '';
            }}
          />
        </label>
        <button
          className="button"
          onClick={async () => {
            if (confirm('Delete all local learning data?')) {
              try {
                await resetLearning();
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
        <label className="block">
          Review intervals in days (five increasing values)
          <input
            className="field mt-2"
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
        <p role="status">{message}</p>
      </div>
    );
  if (mode === 'review')
    return (
      <div className="space-y-5">
        <p role="status">{message}</p>
        <section className="card">
          <h2 className="section-title">Due for review ({due.length})</h2>
          {due.length ? (
            due.map((r) => {
              const item = items.find((i) => i.id === r.lessonId);
              return (
                item && (
                  <div className="lesson-row" key={r.lessonId}>
                    <a href={item.url}>{item.title}</a>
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
            <p className="mt-3">No lessons due today. Complete a quiz to schedule a review.</p>
          )}
        </section>
        <section className="card">
          <h2 className="section-title">Bookmarks and notes</h2>
          {data
            .filter((r) => r.bookmarks || r.notes)
            .map((r) => {
              const item = items.find((i) => i.id === r.lessonId);
              return (
                item && (
                  <div className="lesson-row" key={r.lessonId}>
                    <div>
                      <a className="font-semibold" href={item.url}>
                        {item.title}
                      </a>
                      <p className="whitespace-pre-wrap">{r.notes}</p>
                    </div>
                  </div>
                )
              );
            })}
        </section>
      </div>
    );
  return (
    <div className="card">
      <div className="eyebrow">Your learning path</div>
      <div className="flex justify-between items-end mt-3">
        <strong className="text-4xl tracking-tight">
          {completed}
          <span className="text-base muted"> / {items.length}</span>
        </strong>
        <span className="muted text-sm">lessons complete</span>
      </div>
      <div className="progress-track mt-3">
        <span style={{ width: (100 * completed) / items.length + '%' }} />
      </div>
      <div className="grid grid-cols-2 gap-3 my-5">
        <div>
          <strong className="text-xl">{mastered}</strong>
          <p>Mastered</p>
        </div>
        <div>
          <strong className="text-xl">{due.length}</strong>
          <p>Due for review</p>
        </div>
      </div>
      {upcoming !== undefined && (
        <a className="text-link block mb-4" href="/review/">
          Next review · {due.length ? 'Due now' : new Date(upcoming).toLocaleString()}
        </a>
      )}
      {next && (
        <a className="button primary w-full" href={next.url}>
          {recent ? 'Continue learning' : 'Start learning'} →
        </a>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
