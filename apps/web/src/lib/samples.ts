import { products } from './catalog';
import { FLOW, priceCart } from './pricing';
import type { Order, OrderItem, OrderStatus } from './types';

export const DAY = 86_400_000;
export const startOfDay = (t: number) => new Date(t).setHours(0, 0, 0, 0);

const names = ['Monalisa B.', 'Rajesh K.', 'Priya S.', 'Arjun D.', 'Farah K.', 'Meera N.', 'Vikram S.', 'Ananya R.', 'Kabir M.', 'Sneha P.', 'Rohan G.', 'Ishita T.', 'Dev A.', 'Lakshmi V.', 'Nikhil J.', 'Zoya H.'];

/** Small seeded generator, so the demo store looks the same on every machine for a given day. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sixty days of demo orders, newest first, so each period can be compared with the one before. */
export function sampleOrders(now: number): Order[] {
  const rnd = random(20261227);
  const pick = <T,>(list: T[]) => list[Math.floor(rnd() * list.length)]!;
  const today = startOfDay(now);
  const orders: Order[] = [];
  for (let ago = 59; ago >= 0; ago--) {
    const day = new Date(today);
    day.setDate(day.getDate() - ago);
    const count = 2 + Math.floor(rnd() * 3 + (59 - ago) / 25);
    const span = ago === 0 ? Math.max(now - today, 1) : DAY * 0.92;
    const times = Array.from({ length: count }, () => day.getTime() + Math.floor(rnd() * span)).sort((a, b) => a - b);
    for (const at of times) {
      const items: OrderItem[] = [];
      for (let n = rnd() < 0.3 ? 2 : 1; n > 0; n--) {
        let p = pick(products);
        if (p.price > 1_000_000 && rnd() < 0.7) p = products[0]!;
        if (!items.some((i) => i.productId === p.id)) items.push({ productId: p.id, name: p.name, unitPrice: p.price, qty: rnd() < 0.15 ? 2 : 1 });
      }
      const step = ago === 0 ? Math.floor(rnd() * 2) : ago === 1 ? 1 + Math.floor(rnd() * 2) : ago <= 4 ? 2 + Math.floor(rnd() * 3) : 4;
      const status: OrderStatus = rnd() < 0.05 ? 'Cancelled' : FLOW[step]!;
      const path: OrderStatus[] = status === 'Cancelled' ? ['Placed', 'Cancelled'] : FLOW.slice(0, step + 1);
      const gap = Math.min(DAY * 0.8, (now - at) / (path.length + 1));
      const customer = pick(names);
      orders.push({
        id: `SO-${78000 + orders.length}`,
        email: 'sample@shopops.test',
        customer,
        items,
        ...priceCart(items),
        status,
        history: path.map((s, i) => ({ status: s, at: Math.floor(at + i * gap) })),
        sample: true,
      });
    }
  }
  return orders.reverse();
}
