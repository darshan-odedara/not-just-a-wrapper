// Helpers shared by the attention and sampling labs.
export function softmax(scores: number[]) {
  const peak = Math.max(...scores),
    values = scores.map((x) => Math.exp(x - peak)),
    total = values.reduce((a, b) => a + b, 0);
  return values.map((x) => x / total);
}
