import { useEffect, useRef, useState } from 'react';
import { Search, Sun, Moon, X, ArrowUpRight } from 'lucide-react';
import { rankResults, type SearchEntry } from '../../lib/search';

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
  const [primer, setPrimer] = useState<SearchEntry[]>([]);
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
        setTimeout(() => input.current?.focus(), 0);
      }
      if (open && event.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => {
    if (open && !index.length) {
      fetch('/primer.json')
        .then((r) => r.json())
        .then(setPrimer)
        .catch(() => setPrimer([]));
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
  const results = rankResults(index, query);
  const basics = rankResults(primer, query);
  const firstMatch = basics[0] ?? results[0];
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
    <div className="flex items-center gap-2 ml-auto shrink-0">
      <button
        disabled={!ready}
        className="button search-trigger"
        ref={trigger}
        aria-expanded={open}
        onClick={() => {
          returnFocus.current = trigger.current;
          setOpen(!open);
        }}
      >
        <Search size={15} />
        <span>Search</span>
        <kbd className="kbd hidden md:inline">Ctrl K</kbd>
      </button>
      <button
        disabled={!ready}
        className="icon-button"
        aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
        onClick={toggleTheme}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
      {open && (
        <div
          className="search-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeSearch();
          }}
        >
          <div className="search-results" role="search" aria-label="Search textbook">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--color-rule)]">
              <Search size={16} className="muted shrink-0 ml-1" />
              <input
                className="w-full bg-transparent outline-none text-[15px] py-1"
                ref={input}
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && firstMatch && !event.nativeEvent.isComposing)
                    location.assign(firstMatch.url);
                }}
                placeholder="Search lessons and basics…"
                aria-label="Search lessons"
              />
              <button
                className="icon-button shrink-0"
                aria-label="Close search"
                onClick={closeSearch}
              >
                <X size={15} />
              </button>
            </div>
            <div className="pt-2">
              {error && (
                <p role="alert" className="text-sm py-4 text-center">
                  {error}
                </p>
              )}
              {!error && !index.length && (
                <p role="status" className="muted text-sm py-6 text-center">
                  Loading lessons…
                </p>
              )}
              {index.length > 0 && terms.length === 0 && (
                <p className="muted text-xs py-5 text-center">
                  Type a keyword like <span className="mono">attention</span>,{' '}
                  <span className="mono">idempotency</span>, or <span className="mono">M06.01</span>
                  .
                </p>
              )}
              {index.length > 0 &&
                terms.length > 0 &&
                (results.length || basics.length ? (
                  <>
                    {basics.length > 0 && (
                      <>
                        <div className="search-count">Primer · Start with the basics</div>
                        {basics.map((item) => (
                          <a key={item.url} href={item.url}>
                            <div className="text-sm font-medium">{item.title}</div>
                            <ArrowUpRight size={15} className="muted shrink-0" />
                          </a>
                        ))}
                      </>
                    )}
                    {results.length > 0 && (
                      <div className="search-count">
                        {results.length} matching {results.length === 1 ? 'lesson' : 'lessons'}
                      </div>
                    )}
                    {results.map((item) => (
                      <a key={item.url} href={item.url}>
                        <div className="min-w-0">
                          <div className="font-medium text-sm truncate">{item.title}</div>
                          <div className="muted text-xs mt-0.5 truncate">
                            <span className="mono">{item.displayId}</span> {item.module}
                          </div>
                        </div>
                        <ArrowUpRight size={15} className="muted shrink-0" />
                      </a>
                    ))}
                  </>
                ) : (
                  <p className="muted text-sm py-6 text-center">No matching lessons or basics.</p>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
