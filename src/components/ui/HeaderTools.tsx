import { useEffect, useRef, useState } from 'react';
import { Search, Sun, Moon, X } from 'lucide-react';

type SearchEntry = { title: string; url: string; domain: string; body: string };
export default function HeaderTools() {
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  function closeSearch() {
    setOpen(false);
    (returnFocus.current ?? trigger.current)?.focus();
  }
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState('light');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<SearchEntry[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    setReady(true);
    setTheme(document.documentElement.dataset.theme ?? 'light');
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!open)
          returnFocus.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setOpen(true);
        input.current?.focus();
      }
      if (open && event.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => {
    if (open && !index.length) {
      setError('');
      fetch('/search.json')
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then(setIndex)
        .catch(() => setError('The search index could not load.'));
    }
  }, [open, index.length]);
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = index
    .filter((item) =>
      terms.every((term) =>
        (item.domain + ' ' + item.title + ' ' + item.body).toLowerCase().includes(term),
      ),
    )
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().includes(terms.join(' '))) -
        Number(a.title.toLowerCase().includes(terms.join(' '))),
    );
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* Apply for this page only. */
    }
  }
  return (
    <div className="flex items-center gap-2 ml-auto">
      <button
        disabled={!ready}
        className="button"
        ref={trigger}
        aria-expanded={open}
        onClick={() => {
          returnFocus.current = trigger.current;
          setOpen(!open);
        }}
      >
        <Search size={16} /> <span>Search</span>
        <kbd className="muted text-xs hidden md:inline">Ctrl K</kbd>
      </button>
      <button
        disabled={!ready}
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
              ref={input}
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the textbook…"
              aria-label="Search lessons"
            />
            <button className="icon-button" aria-label="Close search" onClick={closeSearch}>
              <X size={17} />
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          {!error && !index.length && <p role="status">Loading lessons…</p>}
          {index.length > 0 &&
            terms.length > 0 &&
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
