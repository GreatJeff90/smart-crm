const NOW = () => new Date().toISOString();

export const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);

export const toSlug = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'brand';

export const isTerminalStage = (stage: string) => stage === 'Won' || stage === 'Lost';

export const normalizeSource = (s?: string) =>
  s === 'X / Twitter' ? 'X' : s || 'Manual';

export function brandDay(timezone: string, value = NOW()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(value));
    const map = Object.fromEntries(
      parts.filter((p) => p.type !== 'literal').map((p) => [p.type, p.value]),
    );
    return `${map.year}-${map.month}-${map.day}`;
  } catch {
    return value.slice(0, 10);
  }
}

export function formatDate(value: string | undefined, timezone: string): string {
  if (!value) return '—';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  try {
    return new Date(value).toLocaleString('en', {
      timeZone: timezone,
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return value;
  }
}

export function formatMoney(
  value: string | number | null | undefined,
  currency: string,
): string {
  if (value === '' || value === null || value === undefined) return '—';
  const num = Number(value);
  if (!Number.isFinite(num)) return '—';
  try {
    return new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function initials(name?: string): string {
  const parts = String(name || '?')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || '').join('') || '?';
}

export function isTaskOverdue(
  task: { done?: boolean; due?: string },
  timezone: string,
): boolean {
  if (task.done || !task.due) return false;
  if (task.due.includes('T')) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(new Date());
    const d = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const nowLocal = `${d.year}-${d.month}-${d.day}T${d.hour}:${d.minute}`;
    return task.due < nowLocal;
  }
  return task.due < brandDay(timezone);
}
