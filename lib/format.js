export function round1(n) {
  return Math.round(n * 10) / 10;
}

export function col(str, width) {
  return String(str).padEnd(width);
}

export function rcol(str, width) {
  return String(str).padStart(width);
}
