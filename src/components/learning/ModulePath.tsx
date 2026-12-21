import { useEffect, useState } from 'react';
import { records, type LearningRecord } from '../../lib/storage/learning';
import { hasUpdate } from '../../lib/storage/schema';
import { boxel } from '../../lib/boxel';

type Lesson = { id: string; displayId: string; version: number; title: string; url: string; minutes: number; level: string };
type Part = { name: string; lessons: Lesson[] };

// The winding path of a module: one pedestal per lesson, Boxel on the one to do next.
export default function ModulePath({
  parts,
  pedestals,
}: {
  parts: Part[];
  pedestals: { done: string; now: string; todo: string };
}) {
  const [data, setData] = useState<LearningRecord[]>([]);
  useEffect(() => {
    const read = () => records().then(setData).catch(() => setData([]));
    read();
    window.addEventListener('learning-change', read);
    return () => window.removeEventListener('learning-change', read);
  }, []);
  const status = (id: string) => data.find((r) => r.lessonId === id)?.status ?? 'not_started';
  const all = parts.flatMap((p) => p.lessons);
  const nowId = all.find((l) => status(l.id) !== 'completed')?.id;
  const done = all.filter((l) => status(l.id) === 'completed').length;
  const sway = [8, 30, 46, 22];
  let n = 0;
  return (
    <div className="path">
      <p className="muted text-sm" role="status" style={{ marginBottom: 'var(--space-md)' }}>
        {done} of {all.length} lessons complete
      </p>
      {parts.map((part, pi) => (
        <section key={part.name} aria-label={part.name}>
          <div className={'card path-part'} style={pi ? undefined : {}}>
            <small>Part {pi + 1}</small>
            {part.name}
          </div>
          {part.lessons.map((lesson) => {
            const x = sway[n++ % sway.length];
            const s = status(lesson.id);
            const kind = s === 'completed' ? 'done' : lesson.id === nowId ? 'now' : 'todo';
            return (
              <div key={lesson.id}>
                {kind === 'now' && (
                  <span
                    className="boxel path-boxel"
                    style={{ '--x': x } as React.CSSProperties}
                    dangerouslySetInnerHTML={{ __html: boxel(56, 'idle', 'Boxel marks your next lesson', 'path') }}
                  />
                )}
                <a className="path-node" href={lesson.url} data-status={s} style={{ '--x': x } as React.CSSProperties}>
                  <span dangerouslySetInnerHTML={{ __html: pedestals[kind] }} />
                  <span>
                    <span className="id">
                      {lesson.displayId}
                      {kind === 'done' ? ', done' : ''}
                    </span>
                    <strong>{lesson.title}</strong>
                    {hasUpdate(data.find((r) => r.lessonId === lesson.id), lesson.version) && (
                      <span className="pill pill-accent update-chip mt-1">Updated since you finished</span>
                    )}
                  </span>
                </a>
                {kind === 'now' && (
                  <div className="card path-now" style={{ '--x': x } as React.CSSProperties}>
                    <p>
                      {lesson.title}, {lesson.minutes} min
                    </p>
                    <a className="button primary w-full" href={lesson.url}>
                      {s === 'in_progress' ? 'Continue lesson' : 'Start lesson'}
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
