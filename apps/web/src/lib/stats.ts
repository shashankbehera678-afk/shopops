import { DAY, startOfDay } from './samples';
import type { Order } from './types';

export const placedAt = (o: Order) => o.history[0]?.at ?? 0;

const addDays = (t: number, n: number) => {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
};

const summarise = (orders: Order[]) => {
  const paid = orders.filter((o) => o.status !== 'Cancelled');
  return {
    sales: paid.reduce((s, o) => s + o.total, 0),
    orders: orders.length,
    customers: new Set(orders.map((o) => o.customer)).size,
  };
};

/** Figures for the last `days` days including today, and for the same length of time before that. */
export function periodStats(all: Order[], days: number, now: number) {
  const start = addDays(startOfDay(now), 1 - days);
  const prevStart = addDays(start, -days);
  const elapsed = now - start;
  const current = all.filter((o) => placedAt(o) >= start && placedAt(o) <= now);
  // Compare like with like: today is unfinished, so stop the earlier period at the same time of day.
  const previous = all.filter((o) => placedAt(o) >= prevStart && placedAt(o) <= prevStart + elapsed);
  const daily = Array.from({ length: days }, (_, i) => {
    const from = addDays(start, i);
    const to = addDays(start, i + 1);
    return { day: from, sales: summarise(current.filter((o) => placedAt(o) >= from && placedAt(o) < to)).sales };
  });
  const count = (...s: Order['status'][]) => current.filter((o) => s.includes(o.status)).length;
  return {
    now: summarise(current),
    before: summarise(previous),
    daily,
    status: { Delivered: count('Delivered'), Processing: count('Placed', 'Confirmed', 'Packed'), Shipped: count('Shipped'), Cancelled: count('Cancelled') },
  };
}

export const change = (now: number, before: number) => (before === 0 ? undefined : Math.round(((now - before) / before) * 1000) / 10);
export { DAY };
