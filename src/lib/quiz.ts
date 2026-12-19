// Stable at build time and on reload. Preserve the authored key by original index.
export function orderOptions<T extends { question: string; options: string[]; answer: number }>(
  item: T,
) {
  let seed = 0;
  for (const char of item.question) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  const order = item.options.map((_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...item,
    options: order.map((i) => item.options[i]),
    answer: order.indexOf(item.answer),
  };
}
