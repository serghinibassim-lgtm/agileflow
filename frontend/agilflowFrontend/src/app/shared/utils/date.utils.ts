/** Converts a Date (or ISO string) to a `yyyy-MM-dd` string without timezone shifts. */
export function toIsoDate(value: Date | string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses a `yyyy-MM-dd` string into a local Date (midnight). */
export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  if (!year || !month || !day) {
    return null;
  }
  return new Date(year, month - 1, day);
}

/** Formats a Date as a short French date, e.g. `22 nov. 2026`. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) {
    return '—';
  }
  const date = typeof value === 'string' ? parseIsoDate(value) : value;
  return date
    ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
    : '—';
}

/** Computes elapsed percentage (0–100) between a start and end ISO date relative to today. */
export function computeDateProgress(
  start: string | null | undefined,
  end: string | null | undefined,
): number | null {
  const startDate = parseIsoDate(start);
  const endDate = parseIsoDate(end);
  if (!startDate || !endDate || endDate.getTime() <= startDate.getTime()) {
    return null;
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const total = endDate.getTime() - startDate.getTime();
  const elapsed = today - startDate.getTime();
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
}

/** Returns true if the given ISO date is strictly before today. */
export function isPastDate(value: string | null | undefined): boolean {
  const date = parseIsoDate(value);
  if (!date) {
    return false;
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return date.getTime() < today;
}
