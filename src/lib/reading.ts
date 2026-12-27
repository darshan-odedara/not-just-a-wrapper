// Observe only this lesson. Header navigation and background time do not count.
export function observeReading(article: HTMLElement, onRead: () => void) {
  const controller = new AbortController();
  const { signal } = controller;
  let remaining = 60_000;
  let started: number | undefined;
  let timer: number;

  function stop() {
    controller.abort();
    clearTimeout(timer);
  }
  function finish() {
    stop();
    onRead();
  }
  function visibility() {
    if (document.hidden) {
      clearTimeout(timer);
      if (started !== undefined) remaining -= performance.now() - started;
      started = undefined;
    } else if (started === undefined) {
      started = performance.now();
      timer = window.setTimeout(finish, remaining);
    }
  }
  function scroll() {
    const { top, height } = article.getBoundingClientRect();
    if (!document.hidden && height > 0 && -top >= height * 0.3) finish();
  }
  function interact(event: Event) {
    const control =
      event.target instanceof Element &&
      event.target.closest('button, input, select, textarea, summary, [role="slider"]');
    if (
      control &&
      control.closest(
        '[data-reading] .study-check, [data-lab], .wt-controls, .wt-dots, #simulation, [data-study-tools]',
      )
    ) {
      finish();
    }
  }
  document.addEventListener('visibilitychange', visibility, { signal });
  window.addEventListener('scroll', scroll, { signal, passive: true });
  for (const event of ['input', 'change', 'click']) {
    document.addEventListener(event, interact, { signal, capture: true });
  }
  visibility();
  return stop;
}
