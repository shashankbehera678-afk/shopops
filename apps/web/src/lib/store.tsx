import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { initialStock, productById } from './catalog';
import { canCancel, cartItems, moveStock, nextStatus, priceCart, stockProblems } from './pricing';
import { sampleOrders, startOfDay } from './samples';
import type { Address, Cart, Order, OrderStatus, Stock } from './types';

/**
 * Milestone 1 keeps everything in this browser. In Milestone 2 these actions
 * become API calls and the rules move to the server.
 */
interface State {
  day: number;
  cart: Cart;
  coupon?: string;
  wishlist: string[];
  user: { name: string; email: string } | null;
  addresses: Address[];
  stock: Stock;
  orders: Order[];
  activity: { text: string; at: number }[];
}

const KEY = 'shopops:v1';

function fresh(now: number): State {
  return { day: startOfDay(now), cart: {}, wishlist: [], user: null, addresses: [], stock: initialStock(), orders: sampleOrders(now), activity: [] };
}

function parse(raw: string | null): State {
  const now = Date.now();
  const base = fresh(now);
  try {
    const saved = JSON.parse(raw ?? 'null') as State | null;
    if (!saved) return base;
    // Demo orders are regenerated each day so the dashboard stays current. Real ones are kept.
    const orders = saved.day === base.day ? saved.orders : [...saved.orders.filter((o) => !o.sample), ...base.orders];
    return { ...base, ...saved, day: base.day, orders, stock: { ...base.stock, ...saved.stock } };
  } catch {
    return base;
  }
}

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

type Result = { ok: true; id: string } | { ok: false; errors: string[] };

function useStoreValue() {
  const [state, setState] = useState<State>(() => parse(read()));
  const ref = useRef(state);

  const update = (patch: Partial<State>) => {
    ref.current = { ...ref.current, ...patch };
    setState(ref.current);
    try {
      localStorage.setItem(KEY, JSON.stringify(ref.current));
    } catch {
      // Private browsing or full storage: the app still works until the tab closes.
    }
  };

  // Keep a storefront tab and an admin tab in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      ref.current = parse(e.newValue);
      setState(ref.current);
    };
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  const actions = useMemo(() => {
    const log = (text: string) => [{ text, at: Date.now() }, ...ref.current.activity].slice(0, 50);

    const setStatus = (id: string, status: OrderStatus, by: string) => {
      const s = ref.current;
      const order = s.orders.find((o) => o.id === id);
      if (!order) return;
      const allowed = status === 'Cancelled' ? canCancel(order.status) : nextStatus(order.status) === status;
      if (!allowed) return;
      const changed: Order = { ...order, status, history: [...order.history, { status, at: Date.now() }] };
      update({
        orders: s.orders.map((o) => (o.id === id ? changed : o)),
        // Demo orders never took stock, so only real ones give it back.
        stock: status === 'Cancelled' && !order.sample ? moveStock(order.items, s.stock, 1) : s.stock,
        activity: log(status === 'Cancelled' ? `${by} cancelled order ${id}` : `${by} moved order ${id} to ${status}`),
      });
    };

    return {
      setQty(id: string, qty: number) {
        const cart = { ...ref.current.cart };
        const max = ref.current.stock[id] ?? 0;
        if (qty <= 0) delete cart[id];
        else cart[id] = Math.min(qty, Math.max(max, 1));
        update({ cart });
      },
      /** Returns false when the cart already holds all remaining stock. */
      addToCart(id: string, qty = 1): boolean {
        const have = ref.current.cart[id] ?? 0;
        const left = ref.current.stock[id] ?? 0;
        if (have + qty > left) return false;
        update({ cart: { ...ref.current.cart, [id]: have + qty } });
        return true;
      },
      setCoupon: (coupon?: string) => update({ coupon }),
      toggleWish(id: string) {
        const w = ref.current.wishlist;
        update({ wishlist: w.includes(id) ? w.filter((x) => x !== id) : [...w, id] });
      },
      signIn: (name: string, email: string) => update({ user: { name, email: email.toLowerCase() } }),
      signOut: () => update({ user: null }),
      saveAddress(a: Address) {
        const list = ref.current.addresses;
        update({ addresses: list.some((x) => x.id === a.id) ? list.map((x) => (x.id === a.id ? a : x)) : [...list, a] });
      },
      removeAddress: (id: string) => update({ addresses: ref.current.addresses.filter((a) => a.id !== id) }),
      placeOrder(address: Address): Result {
        const s = ref.current;
        const items = cartItems(s.cart);
        if (!s.user) return { ok: false, errors: ['Sign in to place your order.'] };
        if (!items.length) return { ok: false, errors: ['Your cart is empty.'] };
        const errors = stockProblems(items, s.stock);
        if (errors.length) return { ok: false, errors };
        const price = priceCart(items, s.coupon);
        const highest = Math.max(...s.orders.map((o) => Number(o.id.slice(3))));
        const order: Order = {
          id: `SO-${highest + 1}`,
          email: s.user.email,
          customer: s.user.name,
          address,
          items,
          ...price,
          coupon: price.discount ? s.coupon : undefined,
          status: 'Placed',
          history: [{ status: 'Placed', at: Date.now() }],
        };
        update({ orders: [order, ...s.orders], stock: moveStock(items, s.stock, -1), cart: {}, coupon: undefined, activity: log(`${order.customer} placed order ${order.id}`) });
        return { ok: true, id: order.id };
      },
      setStatus,
      adjustStock(id: string, delta: number, reason: string): string | undefined {
        const left = ref.current.stock[id] ?? 0;
        const name = productById.get(id)?.name ?? id;
        if (!Number.isInteger(delta) || delta === 0) return 'Enter a whole number other than 0.';
        if (left + delta < 0) return `Stock can’t go below zero. There are ${left} now.`;
        update({
          stock: { ...ref.current.stock, [id]: left + delta },
          activity: log(`Admin ${delta > 0 ? 'added' : 'removed'} ${Math.abs(delta)} of ${name}. Reason: ${reason.toLowerCase()}`),
        });
        return undefined;
      },
    };
  }, []);

  return { ...state, ...actions };
}

const Context = createContext<ReturnType<typeof useStoreValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <Context value={useStoreValue()}>{children}</Context>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
