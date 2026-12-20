import { useEffect, useState } from 'react';
import { records, type LearningRecord } from '../../lib/storage/learning';
type Module = { id: string; title: string; group: string; art: string; lessons: { id: string }[] };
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
              className={'card module-card g-' + module.group}
              key={module.id}
              href={'/learn/' + module.id.toLowerCase() + '/'}
            >
              <div className="art" dangerouslySetInnerHTML={{ __html: module.art }} />
              <div className="meta">
                <span className="id">{module.id}</span>
                <span className="id">
                  {completed}/{ids.size}
                </span>
              </div>
              <h3>{module.title}</h3>
              <div
                className="progress-track mt-auto"
                role="progressbar"
                aria-label={module.title + ' progress'}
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
      {error && (
        <p role="status" className="text-sm muted mt-4">
          {error}
        </p>
      )}
    </>
  );
}
