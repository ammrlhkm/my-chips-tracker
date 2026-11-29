// src/lib/time.ts
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "3 hours ago" style label for an ISO timestamp. */
export function timeAgo(iso: string, now = Date.now()): string {
  const diffS = Math.round((new Date(iso).getTime() - now) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, secs] of units) {
    if (Math.abs(diffS) >= secs) return rtf.format(Math.round(diffS / secs), unit);
  }
  return 'just now';
}
