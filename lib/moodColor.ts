export function scoreToHue(score: number): number {
  return ((score + 10) / 20) * 120;
}

export function scoreToTextColor(score: number): string {
  const hue = scoreToHue(score);
  return `hsl(${hue}, 72%, 38%)`;
}

export function scoreToBackgroundColor(score: number): string {
  const hue = scoreToHue(score);
  return `hsl(${hue}, 65%, 92%)`;
}
