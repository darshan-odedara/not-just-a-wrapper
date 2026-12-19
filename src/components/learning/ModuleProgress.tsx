import { useEffect, useState } from 'react';
import { records, type LearningRecord } from '../../lib/storage/learning';
type Module = { id: string; title: string; lessons: { id: string }[] };
export default function ModuleProgress({ modules }: { modules: Module[] }) {
  const [data, setData] = useState<LearningRecord[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    const read = () =>
      records()
        .then(setData)
        .catch(() => setError('Progress storage unavailable.'));
    read();
    window.addEventListener('learning-change', read);
    return () => window.removeEventListener('learning-change', read);
  }, []);
  return (
    <>
      <div className="grid-cards">
        {modules.map((module) => {
          const ids = new Set(module.lessons.map((lesson) => lesson.id));
          const completed = data.filter(
            (record) => ids.has(record.lessonId) && record.status === 'completed',
          ).length;
          return (
            <a
              className="card block hover:border-[var(--accent)]"
              key={module.id}
              href={'/roadmap/#' + module.id}
            >
              <span className="eyebrow mono">{module.id}</span>
              <h3>{module.title}</h3>
              <p>
                {completed} / {ids.size} complete
              </p>
              <div
                className="progress-track mt-4"
                role="progressbar"
                aria-label={module.title}
                aria-valuenow={completed}
                aria-valuemin={0}
                aria-valuemax={ids.size}
              >
                <span style={{ width: (100 * completed) / ids.size + '%' }} />
              </div>
            </a>
          );
        })}
      </div>
      {error && <p role="status">{error}</p>}
    </>
  );
}
