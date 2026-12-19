import { useEffect, useState } from 'react';
import { Search, Sun, Moon, X } from 'lucide-react';

type SearchEntry = { title: string; url: string; domain: string; body: string };
export default function HeaderTools() {
  const [theme, setTheme] = useState('light');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<SearchEntry[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme ?? 'light');
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (open && !index.length)
      fetch('/search.json')
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then(setIndex)
        .catch(() => setError('The search index could not load.'));
  }, [open, index.length]);
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = index
    .filter((item) =>
      terms.every((term) => (item.title + ' ' + item.body).toLowerCase().includes(term)),
    )
    .slice(0, 12);
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
  }
  return (
    <div className="flex items-center gap-2 ml-auto">
      <button className="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Search size={16} /> <span>Search</span>
        <kbd className="muted text-xs hidden md:inline">Ctrl K</kbd>
      </button>
      <button
        className="icon-button"
        aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
        onClick={toggleTheme}
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      {open && (
        <div className="search-results" role="search">
          <div className="flex gap-2">
            <input
              className="field"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the textbook…"
              aria-label="Search lessons"
            />
            <button
              className="icon-button"
              aria-label="Close search"
              onClick={() => setOpen(false)}
            >
              <X size={17} />
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          {terms.length > 0 &&
            (results.length ? (
              results.map((item) => (
                <a key={item.url} href={item.url}>
                  <strong>{item.title}</strong>
                  <br />
                  <span className="muted text-xs">{item.domain}</span>
                </a>
              ))
            ) : (
              <p className="muted">No matching published lessons.</p>
            ))}
        </div>
      )}
    </div>
  );
}
