import { productById } from './catalog';
import type { Cart, OrderItem, OrderStatus, Paise, Stock } from './types';

export const FREE_DELIVERY_FROM: Paise = 499_00;
export const DELIVERY_FEE: Paise = 49_00;

export interface Offer {
  code: string;
  percent: number;
  minimum: Paise;
  /** Last moment the code works, as local time. */
  endsAt: number;
}

export const offers: Offer[] = [
  { code: 'SHOP10', percent: 10, minimum: 999_00, endsAt: new Date(2027, 11, 31, 23, 59, 59).getTime() },
];

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const money = (p: Paise) => inr.format(p / 100);

export function cartItems(cart: Cart): OrderItem[] {
  return Object.entries(cart).flatMap(([id, qty]) => {
    const p = productById.get(id);
    return p && qty > 0 ? [{ productId: id, name: p.name, unitPrice: p.price, qty }] : [];
  });
}

export function checkCoupon(code: string, subtotal: Paise, now = Date.now()): { offer: Offer } | { error: string } {
  const offer = offers.find((o) => o.code === code.trim().toUpperCase());
  if (!offer) return { error: 'We don’t recognise that code.' };
  if (now > offer.endsAt) return { error: 'This code has expired.' };
  if (subtotal < offer.minimum) return { error: `Spend ${money(offer.minimum)} or more to use this code.` };
  return { offer };
}

export function priceCart(items: OrderItem[], coupon?: string, now = Date.now()) {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const result = coupon ? checkCoupon(coupon, subtotal, now) : undefined;
  // Round discounts down to the whole rupee.
  const discount = result && 'offer' in result ? Math.floor((subtotal * result.offer.percent) / 100 / 100) * 100 : 0;
  const shipping = subtotal === 0 || subtotal - discount >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

/** Returns one message for each item that cannot be fulfilled. */
export function stockProblems(items: OrderItem[], stock: Stock): string[] {
  return items.flatMap((i) => {
    const left = stock[i.productId] ?? 0;
    if (left === 0) return [`${i.name} is out of stock. Remove it to continue.`];
    return i.qty > left ? [`Only ${left} of ${i.name} left. Lower the quantity to continue.`] : [];
  });
}

export function moveStock(items: OrderItem[], stock: Stock, direction: 1 | -1): Stock {
  const next = { ...stock };
  for (const i of items) {
    const value = (next[i.productId] ?? 0) + direction * i.qty;
    if (value < 0) throw new Error(`Stock for ${i.name} cannot go below zero`);
    next[i.productId] = value;
  }
  return next;
}

export const FLOW: OrderStatus[] = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];
export const nextStatus = (s: OrderStatus): OrderStatus | undefined => (s === 'Cancelled' ? undefined : FLOW[FLOW.indexOf(s) + 1]);
export const canCancel = (s: OrderStatus) => s === 'Placed' || s === 'Confirmed' || s === 'Packed';
