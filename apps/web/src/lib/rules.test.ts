import { describe, expect, it } from 'vitest';
import { products } from './catalog';
import { canCancel, cartItems, checkCoupon, money, moveStock, nextStatus, priceCart, stockProblems } from './pricing';
import { sampleOrders } from './samples';
import { change, periodStats } from './stats';

const now = new Date(2026, 11, 27, 15).getTime();
const items = cartItems({ 'noise-max-pro': 1, 'fitwatch-pro': 1 });

describe('cart pricing', () => {
  it('adds up the two items from the design reference', () => {
    expect(priceCart(items).subtotal).toBe(749800);
  });
  it('takes 10% off, rounded down to a whole rupee', () => {
    expect(priceCart(items, 'shop10', now)).toEqual({ subtotal: 749800, discount: 74900, shipping: 0, total: 674900 });
  });
  it('charges delivery only under ₹499', () => {
    const line = (unitPrice: number) => [{ productId: 'x', name: 'x', unitPrice, qty: 1 }];
    expect(priceCart(line(49899)).shipping).toBe(4900);
    expect(priceCart(line(49900)).shipping).toBe(0);
    expect(priceCart([]).total).toBe(0);
  });
  it('ignores unknown products and zero quantities', () => {
    expect(cartItems({ nope: 2, 'noise-max-pro': 0 })).toEqual([]);
  });
  it('formats rupees the Indian way', () => {
    expect(money(12485600)).toBe('₹1,24,856');
  });
});

describe('coupons', () => {
  it('rejects unknown, expired and below-minimum codes', () => {
    expect(checkCoupon('NOPE', 999900, now)).toHaveProperty('error');
    expect(checkCoupon('SHOP10', 999900, new Date(2028, 0, 1).getTime())).toHaveProperty('error');
    expect(checkCoupon('SHOP10', 99899, now)).toHaveProperty('error');
    expect(checkCoupon('SHOP10', 99900, now)).toHaveProperty('offer');
  });
});

describe('stock', () => {
  it('reports shortages', () => {
    expect(stockProblems(items, { 'noise-max-pro': 0, 'fitwatch-pro': 1 })).toHaveLength(1);
    expect(stockProblems(items, { 'noise-max-pro': 1, 'fitwatch-pro': 1 })).toEqual([]);
  });
  it('never goes below zero and leaves the original untouched', () => {
    const stock = { 'noise-max-pro': 1, 'fitwatch-pro': 0 };
    expect(() => moveStock(items, stock, -1)).toThrow();
    expect(stock['noise-max-pro']).toBe(1);
  });
  it('gives stock back on cancellation', () => {
    const before = { 'noise-max-pro': 5, 'fitwatch-pro': 5 };
    expect(moveStock(items, moveStock(items, before, -1), 1)).toEqual(before);
  });
});

describe('order status', () => {
  it('moves one step at a time and stops at the end', () => {
    expect(nextStatus('Placed')).toBe('Confirmed');
    expect(nextStatus('Delivered')).toBeUndefined();
    expect(nextStatus('Cancelled')).toBeUndefined();
  });
  it('can only be cancelled before shipping', () => {
    expect(canCancel('Packed')).toBe(true);
    expect(canCancel('Shipped')).toBe(false);
  });
});

describe('dashboard figures', () => {
  const orders = sampleOrders(now);
  it('daily sales and statuses add up to the totals', () => {
    for (const days of [7, 30]) {
      const s = periodStats(orders, days, now);
      expect(s.daily.reduce((t, d) => t + d.sales, 0)).toBe(s.now.sales);
      expect(Object.values(s.status).reduce((a, b) => a + b, 0)).toBe(s.now.orders);
      expect(s.before.orders).toBeGreaterThan(0);
    }
  });
  it('has no orders in the future and unique order numbers', () => {
    expect(orders.every((o) => o.history.every((h) => h.at <= now))).toBe(true);
    expect(new Set(orders.map((o) => o.id)).size).toBe(orders.length);
  });
  it('works out percentage change', () => {
    expect(change(118.4, 100)).toBe(18.4);
    expect(change(5, 0)).toBeUndefined();
  });
});

it('catalogue has unique ids and SKUs', () => {
  expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  expect(new Set(products.map((p) => p.sku)).size).toBe(products.length);
});
