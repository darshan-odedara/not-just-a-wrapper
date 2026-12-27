import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { completedVersionOf, hasUpdate } from '../../lib/storage/schema';
import { observeReading } from '../../lib/reading';
import { mergeNotes } from '../../lib/storage/merge';
import { Bookmark, CheckCircle2, ArrowRight } from 'lucide-react';
import { boxel } from '../../lib/boxel';
import {
  emptyRecord,
  records,
  updateRecord,
  schedule,
  getIntervals,
  type LearningRecord,
} from '../../lib/storage/learning';

type Question = { question: string; options: string[]; answer: number; explanation: string };
type Lab = { task: string; acceptance: string[]; solution: string };
export default function LessonTools({
  id,
  version,
  quiz,
  lab,
}: {
  id: string;
  version: number;
  quiz: Question[];
  lab: Lab;
}) {
  const [record, setRecord] = useState<LearningRecord>(emptyRecord(id, version));
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);
  const [notes, setNotes] = useState('');
  const draftBase = useRef<string | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const refresh = async () => {
      const row = (await records()).find((r) => r.lessonId === id) ?? emptyRecord(id, version);
      setRecord(row);
      if (draftBase.current === null) setNotes(row.notes);
    };
    window.addEventListener('learning-change', refresh);
    return () => window.removeEventListener('learning-change', refresh);
  }, [id, version]);
  useEffect(() => {
    updateRecord(
      id,
      (current) => ({
        ...current,
        // Keep the last real study time for existing progress when recording a visit.
        lastStudiedAt:
          current.lastStudiedAt ??
          (current.status === 'not_started' ? undefined : current.lastVisitedAt),
        lastVisitedAt: new Date().toISOString(),
        completedVersion: completedVersionOf(current),
        contentVersion: Math.max(current.contentVersion, version),
      }),
      version,
    )
      .then((value) => {
        setRecord(value);
        setNotes(value.notes);
        setReady(true);
      })
      .catch(() => {
        setOffline(true);
        setError(
          'Local storage is unavailable. Quiz feedback still works, but progress cannot be saved.',
        );
      });
  }, [id, version]);
  useEffect(() => {
    const article = document.querySelector<HTMLElement>('.lesson-main [data-reading]');
    if (!ready || !article) return;
    return observeReading(article, () => {
      void updateRecord(
        id,
        (current) => ({
          ...current,
          status: current.status === 'not_started' ? 'in_progress' : current.status,
          lastStudiedAt: new Date().toISOString(),
        }),
        version,
      ).catch(() => setError('Reading progress could not be saved.'));
    });
  }, [id, version, ready]);
  async function save(change: (current: LearningRecord) => LearningRecord, savingNotes = false) {
    setError('');
    setSaving(true);
    try {
      const saved = await updateRecord(id, change, version);
      setRecord(saved);
      if (savingNotes) {
        draftBase.current = null;
        setNotes(saved.notes);
      }
    } catch {
      setError('Changes could not be saved.');
    } finally {
      setSaving(false);
    }
  }
  async function submit() {
    setSaving(true);
    const result = Math.round(
      (100 * quiz.filter((question, i) => answers[i] === question.answer).length) / quiz.length,
    );
    try {
      setScore(result);
      if (offline) {
        setSaving(false);
        return;
      }
      const intervals = await getIntervals();
      await save((current) =>
        schedule(
          {
            ...current,
            quizAttempts: current.quizAttempts + 1,
            bestScore: Math.max(current.bestScore, result),
          },
          result >= 80,
          intervals,
        ),
      );
    } catch {
      setSaving(false);
      setError('Review settings could not be read.');
    }
  }
  const updateSlot =
    ready && hasUpdate(record, version) && document.getElementById('lesson-update');
  return (
    <div className="mt-12 space-y-6" data-study-tools>
      {updateSlot &&
        createPortal(
          <div className="lesson-update">
            <span className="pill pill-accent update-chip">Updated since you finished</span>
            <button
              className="text-link text-sm"
              disabled={saving}
              onClick={() => void save((current) => ({ ...current, dismissedVersion: version }))}
            >
              Dismiss
            </button>
          </div>,
          updateSlot,
        )}
      {error && <p role="alert">{error}</p>}
      <section className="practice" aria-labelledby="practice">
        <div className="eyebrow">Retrieval practice</div>
        <h2 id="practice" tabIndex={-1} className="section-title mt-1.5">
          Check your understanding
        </h2>
        {quiz.map((q, i) => (
          <fieldset key={i}>
            <legend>
              {i + 1}. {q.question}
            </legend>
            {q.options.map((option, j) => (
              <label key={j} className="quiz-option">
                <input
                  type="radio"
                  disabled={(!ready && !offline) || saving}
                  name={id + i}
                  checked={answers[i] === j}
                  onChange={() => {
                    setAnswers({ ...answers, [i]: j });
                    setScore(null);
                  }}
                />
                <span>{option}</span>
              </label>
            ))}
            {score !== null && (
              <p className="quiz-explain" data-correct={answers[i] === q.answer}>
                <strong>{answers[i] === q.answer ? 'Correct.' : 'Review this concept.'}</strong>{' '}
                {q.explanation}
              </p>
            )}
          </fieldset>
        ))}
        <button
          className="button primary mt-5"
          disabled={
            (!ready && !offline) ||
            saving ||
            Object.keys(answers).length !== quiz.length ||
            score !== null
          }
          onClick={submit}
        >
          Check answers <ArrowRight size={15} />
        </button>
        {score !== null && (
          <p role="status" className="mt-4 flex flex-wrap items-center gap-3 font-semibold text-sm">
            <span
              className="boxel"
              dangerouslySetInnerHTML={{
                __html: boxel(
                  52,
                  score >= 80 ? 'happy' : 'oops',
                  score >= 80 ? 'Boxel cheering' : 'Boxel wincing',
                  'quiz',
                ),
              }}
            />
            <span className="pill pill-accent">Score: {score}%</span>
            <button
              className="button"
              disabled={saving}
              onClick={() => {
                setAnswers({});
                setScore(null);
                document.getElementById('practice')?.focus();
              }}
            >
              Retry quiz
            </button>
          </p>
        )}
      </section>
      <section className="figure" id="engineering-lab">
        <div className="eyebrow">Engineering lab</div>
        <h2 className="section-title mt-1.5">Put it into practice</h2>
        <p className="my-3 text-[15px] leading-relaxed">{lab.task}</p>
        <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--color-ink-2)]">
          {lab.acceptance.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <details className="mt-5 rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4">
          <summary className="cursor-pointer font-semibold text-sm py-3">
            Reveal solution approach
          </summary>
          <p className="whitespace-pre-wrap mb-3 pt-3 border-t border-[var(--color-rule)] text-sm leading-relaxed text-[var(--color-ink-2)]">
            {lab.solution}
          </p>
        </details>
        <label className="flex items-center gap-2.5 mt-4 cursor-pointer">
          <input
            type="checkbox"
            disabled={!ready || saving}
            checked={record.labStatus === 'passed'}
            onChange={(e) => {
              const passed = e.currentTarget.checked;
              void save((current) => ({
                ...current,
                labStatus: passed ? 'passed' : 'pending',
              }));
            }}
          />
          <span>I have met the acceptance criteria</span>
        </label>
      </section>
      <section className="figure">
        <div className="eyebrow">Study workspace</div>
        <h2 className="section-title mt-1.5">Personal learning log</h2>
        <label className="block mt-4" htmlFor={'notes-' + id}>
          Your notes
        </label>
        <textarea
          className="field mt-2"
          id={'notes-' + id}
          rows={5}
          disabled={!ready || saving}
          value={notes}
          onChange={(e) => {
            if (e.target.value === record.notes) draftBase.current = null;
            else draftBase.current ??= record.notes;
            setNotes(e.target.value);
          }}
          placeholder="Write down what you learned or want to revisit…"
        />
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            className="button"
            disabled={!ready || saving || notes === record.notes}
            onClick={() =>
              void save(
                (current) => ({
                  ...current,
                  notes: mergeNotes(draftBase.current ?? record.notes, notes, current.notes),
                }),
                true,
              )
            }
          >
            Save notes
          </button>
          <button
            className="button"
            disabled={!ready || saving}
            aria-pressed={record.bookmarks}
            onClick={() => void save((current) => ({ ...current, bookmarks: !current.bookmarks }))}
          >
            <Bookmark size={16} fill={record.bookmarks ? 'currentColor' : 'none'} />
            {record.bookmarks ? 'Bookmarked' : 'Bookmark'}
          </button>
        </div>
        <label className="block mt-4">
          Confidence{' '}
          <select
            className="field mt-1"
            value={record.confidence}
            disabled={!ready || saving}
            onChange={(e) => {
              const confidence = Number(e.currentTarget.value);
              void save((current) => ({ ...current, confidence }));
            }}
          >
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>
        <p className="muted mt-3">
          Mastery:{' '}
          {record.bestScore >= 80 && record.labStatus === 'passed'
            ? 'Achieved'
            : 'Quiz ≥ 80% and lab passed required.'}
        </p>
        <button
          className="button primary mt-3"
          disabled={!ready || saving}
          onClick={() =>
            void save((current) => {
              const undo = record.status === 'completed' && !hasUpdate(record, version);
              return {
                ...current,
                status: undo ? 'in_progress' : 'completed',
                completedVersion: undo ? undefined : version,
                dismissedVersion: undefined,
              };
            })
          }
        >
          <CheckCircle2 size={17} />
          {hasUpdate(record, version)
            ? 'Mark version ' + version + ' complete'
            : record.status === 'completed'
              ? 'Completed, undo'
              : 'Mark lesson complete'}
        </button>
      </section>
    </div>
  );
}
