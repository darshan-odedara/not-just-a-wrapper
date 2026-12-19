import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
            <a className="card module-card" key={module.id} href={'/roadmap/#' + module.id}>
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow mono">{module.id}</span>
                <ArrowRight size={15} className="module-arrow" aria-hidden="true" />
              </div>
              <h3>{module.title}</h3>
              <div className="mt-auto pt-4">
                <div className="flex items-center justify-between text-xs muted tabular mb-2">
                  <span>
                    {completed} / {ids.size} complete
                  </span>
                  <span className="mono">{ids.size} lessons</span>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label={module.title}
                  aria-valuenow={completed}
                  aria-valuemin={0}
                  aria-valuemax={ids.size}
                >
                  <span style={{ width: (100 * completed) / ids.size + '%' }} />
                </div>
              </div>
            </a>
          );
        })}
      </div>
      {error && (
        <p role="status" className="text-sm muted mt-4">
          {error}
        </p>
      )}
    </>
  );
}
