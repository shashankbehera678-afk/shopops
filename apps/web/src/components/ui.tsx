import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router';
import sprite from '../assets/sprite.svg?raw';
import { announce, focusNext } from '../lib/a11y';
import { money } from '../lib/pricing';
import { useStore } from '../lib/store';
import type { OrderStatus, Product } from '../lib/types';

const paths = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
  heart: 'M12 20S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.500 2.300C20.5 15 12 20 12 20z',
  cart: 'M2 3h3l2.500 12h10L20 7H6M9 19.500v.1M16 19.500v.1',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4 3.500-6 8-6s8 2 8 6',
  truck: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 17v2M17.500 17v2',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
  returns: 'M4 9h13l-3-3M20 15H7l3 3',
  pin: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12zM12 7v4l2 1',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  box: 'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  list: 'M5 4h14v17H5zM9 9h6M9 13h6',
  tag: 'M4 4h8l8 8-8 8-8-8zM8 8v.1',
  stock: 'M4 9h16v11H4zM3 4h18v5H3zM10 13h4',
  users: 'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2.500 20c0-3.500 3-5 6.500-5s6.500 1.500 6.500 5M16 5.500a3.500 3.500 0 0 1 0 6M18 15.500c2 .5 3.500 2 3.500 4.500',
  chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100',
  trend: 'M3 17l6-6 4 3 8-8M15 6h6v6',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  cross: 'M6 6l12 12M18 6L6 18',
  bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
};
export type IconName = keyof typeof paths;

export function Icon({ name, size = 22, fill = 'none' }: { name: IconName; size?: number; fill?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={paths[name]} />
    </svg>
  );
}

/** Product drawings, defined once and reused everywhere by id. */
export const Sprite = () => <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: sprite }} />;

const photos = import.meta.glob<string>('../assets/products/*.webp', { eager: true, import: 'default' });

/** Shows assets/products/<id>.webp. Until that photo exists, falls back to the drawing named before the dash. */
export function Art({ id, label, tint, className = '' }: { id: string; label?: string; tint?: string; className?: string }) {
  const photo = photos[`../assets/products/${id}.webp`];
  if (photo) return <img src={photo} alt={label ?? ''} width={800} height={800} loading="lazy" decoding="async" className={`aspect-square object-cover ${className}`} />;
  return (
    <svg role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={`aspect-square p-[9%] ${className}`} style={tint ? { filter: tint } : undefined}>
      <use href={`#p-${id.split('-')[0]}`} />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-2.5 text-[23px] font-extrabold tracking-tighter ${light ? 'text-white' : 'text-ink'}`}>
      <svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 10h22l1 14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" stroke="#ff8a1f" strokeWidth="3" />
        <path d="M10 14V8a5 5 0 0 1 10 0v6" stroke="currentColor" strokeWidth="2.600" />
      </svg>
      ShopOps
    </span>
  );
}

export function Page({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  useTitle(title);
  return (
    <div className={`wrap py-8 sm:py-10 ${className}`}>
      <h1 className="mb-6 text-3xl sm:text-4xl">{title}</h1>
      {children}
    </div>
  );
}

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | ShopOps`;
  }, [title]);
}

export function Empty({ title, text, to = '/shop', action = 'Browse products' }: { title: string; text: string; to?: string; action?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-3xl bg-shell px-6 py-14 text-center">
      <h2 className="text-xl">{title}</h2>
      <p className="mb-3 text-mute">{text}</p>
      <Link to={to} className="btn">{action}</Link>
    </div>
  );
}

export function Field({ label, error, hint, ...input }: { label: string; error?: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <input id={id} className={`field ${error ? 'border-bad' : ''}`} aria-invalid={!!error} aria-describedby={[hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined} {...input} />
      {hint && <p id={`${id}-h`} className="mt-1 text-sm text-mute">{hint}</p>}
      {error && <p id={`${id}-e`} className="mt-1 text-sm font-medium text-bad">{error}</p>}
    </div>
  );
}

export function Errors({ list }: { list: string[] }) {
  if (!list.length) return null;
  return (
    <div role="alert" className="rounded-2xl bg-[#fadcd8] p-4 font-medium text-[#7a1c14]">
      {list.map((e) => <p key={e}>{e}</p>)}
    </div>
  );
}

const tones: Record<OrderStatus, string> = {
  Placed: 'bg-[#ece7e3] text-[#4d443e]',
  Confirmed: 'bg-[#ffe8cc] text-[#844000]',
  Packed: 'bg-[#fff1bd] text-[#6b4b00]',
  Shipped: 'bg-[#d6ebfa] text-[#0f4f7d]',
  Delivered: 'bg-[#d7f0d5] text-[#1d5c22]',
  Cancelled: 'bg-[#fadcd8] text-[#94241b]',
};
export const Status = ({ status }: { status: OrderStatus }) => <span className={`inline-block rounded-full px-3 py-0.5 text-[13px] font-semibold ${tones[status]}`}>{status}</span>;

export function Price({ product, big = false }: { product: Product; big?: boolean }) {
  const off = product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
      <strong className={big ? 'text-3xl tracking-tight' : 'text-xl'}>{money(product.price)}</strong>
      {product.compareAt && (
        <>
          <s className={`text-mute ${big ? 'text-lg' : 'text-sm'}`}><span className="sr-only">Was </span>{money(product.compareAt)}</s>
          <span className="rounded-full bg-orange px-2 text-[13px] font-bold leading-5">-{off}%</span>
        </>
      )}
    </p>
  );
}

export const compact = (n: number) => (n >= 1000 ? `${(Math.floor(n / 100) / 10).toFixed(1).replace('.0', '')}k` : String(n));

export function StockNote({ left }: { left: number }) {
  if (left === 0) return <span className="font-medium text-bad">Out of stock</span>;
  if (left < 5) return <span className="font-medium text-burnt">Only {left} left</span>;
  return <span className="font-medium text-good">In stock</span>;
}

export function WishButton({ product, onToggle }: { product: Product; onToggle?: () => void }) {
  const { wishlist, toggleWish } = useStore();
  const saved = wishlist.includes(product.id);
  return (
    <button type="button" onClick={() => { toggleWish(product.id); onToggle?.(); }} aria-pressed={saved} aria-label={`Wishlist: ${product.name}`} className="grid size-11 place-items-center rounded-full bg-white/90 hover:bg-white">
      <Icon name="heart" size={24} fill={saved ? '#ff8a1f' : 'none'} />
    </button>
  );
}

export function Quantity({ value, max, onChange, name }: { value: number; max: number; onChange: (n: number) => void; name: string }) {
  // aria-disabled, not disabled, so focus stays on the button at the lowest or highest amount.
  const b = 'grid size-11 place-items-center rounded-full text-xl aria-disabled:cursor-not-allowed aria-disabled:text-edge';
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center rounded-full border border-edge">
      <button type="button" className={b} aria-label="One less" aria-disabled={value <= 1} onClick={() => value > 1 && onChange(value - 1)}>−</button>
      <span aria-live="polite" className="min-w-7 text-center font-semibold">{value}</span>
      <button type="button" className={b} aria-label="One more" aria-disabled={value >= max} onClick={() => value < max && onChange(value + 1)}>+</button>
    </div>
  );
}

function Rating({ product: p }: { product: Product }) {
  return <span><span aria-hidden="true">★ </span><span className="sr-only">Rated </span>{p.rating} ({compact(p.reviews)})</span>;
}

function AddButton({ product: p }: { product: Product }) {
  const { stock, cart, addToCart } = useStore();
  const left = stock[p.id] ?? 0;
  const inCart = cart[p.id] ?? 0;
  const full = left === 0 || inCart >= left;
  return (
    <button type="button" disabled={left === 0} aria-disabled={full} onClick={() => { if (!full && addToCart(p.id)) announce(`Added to cart: ${p.name}. ${inCart + 1} in your cart.`); }} aria-label={`${left === 0 ? 'Out of stock' : full ? 'All remaining stock is in your cart' : 'Add to cart'}: ${p.name}${inCart ? `, ${inCart} in cart` : ''}`} className="relative z-10 grid size-11.5 shrink-0 place-items-center rounded-full bg-ink text-white hover:bg-[#3a2e28] aria-disabled:cursor-not-allowed aria-disabled:bg-[#b5aaa3]">
      <Icon name="cart" size={21} />
      {inCart > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-orange px-1 text-center text-[13px] font-bold leading-5 text-ink">{inCart}</span>}
    </button>
  );
}

export function ProductCard({ product: p, heading: H = 'h3' }: { product: Product; heading?: 'h2' | 'h3' }) {
  const { stock } = useStore();
  const left = stock[p.id] ?? 0;
  return (
    <article className="relative flex min-w-0 flex-col gap-1 rounded-[18px] bg-shell p-4">
      <Art id={p.art} label={p.name} tint={p.tint} className={`-mx-4 -mt-4 w-[calc(100%+2rem)] max-w-none rounded-t-[18px] ${left === 0 ? 'opacity-45' : ''}`} />
      <H className="mt-2 text-[17px] font-semibold leading-snug tracking-normal">
        <Link to={`/product/${p.id}`} className="after:absolute after:inset-0 after:rounded-[18px] hover:underline">{p.name}</Link>
      </H>
      <p className="text-[15px] text-mute">{p.kind}</p>
      <div className="mt-1"><Price product={p} /></div>
      <div className="mt-auto flex min-h-12 flex-wrap items-center justify-between gap-1 text-sm">
        {left < 5 ? <StockNote left={left} /> : <Rating product={p} />}
        <AddButton product={p} />
      </div>
      <div className="absolute right-1.5 top-1.5 z-10"><WishButton product={p} /></div>
    </article>
  );
}

export const Grid = ({ products, heading }: { products: Product[]; heading?: 'h2' | 'h3' }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(8.5rem,calc(50%-0.6rem))),1fr))] gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} heading={heading} />)}</div>
);

/** The same details and actions as ProductCard, laid out as one full-width row. */
function ProductRow({ product: p, onToggle }: { product: Product; onToggle: () => void }) {
  const { stock } = useStore();
  const left = stock[p.id] ?? 0;
  return (
    <li className="relative flex min-w-0 flex-wrap items-center gap-3 rounded-[18px] bg-shell p-3 sm:gap-5 sm:pr-5">
      <Art id={p.art} label={p.name} tint={p.tint} className={`w-24 shrink-0 rounded-xl sm:w-32 ${left === 0 ? 'opacity-45' : ''}`} />
      <div className="grid min-w-0 flex-1 basis-24 gap-1 md:grid-cols-[1fr_15rem] md:items-center md:gap-5">
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold leading-snug tracking-normal">
            <Link to={`/product/${p.id}`} className="after:absolute after:inset-0 after:rounded-[18px] hover:underline">{p.name}</Link>
          </h2>
          <p className="text-[15px] text-mute">{p.kind}</p>
          <p className="mt-1 text-sm">{left < 5 ? <StockNote left={left} /> : <Rating product={p} />}</p>
        </div>
        <Price product={p} />
      </div>
      <div className="relative z-10 ml-auto flex shrink-0 flex-col items-center gap-2 sm:flex-row sm:gap-3">
        <WishButton product={p} onToggle={onToggle} />
        <AddButton product={p} />
      </div>
    </li>
  );
}

/** The wishlist. Removing a row moves focus to the product that takes its place. */
export function ProductList({ products }: { products: Product[] }) {
  const list = useRef<HTMLUListElement>(null);
  const removed = (p: Product, i: number) => {
    announce(`Removed from wishlist: ${p.name}`);
    focusNext(() => { const links = list.current?.querySelectorAll<HTMLElement>('h2 a'); return links?.[Math.min(i, links.length - 1)]; });
  };
  return <ul ref={list} className="grid gap-3">{products.map((p, i) => <ProductRow key={p.id} product={p} onToggle={() => removed(p, i)} />)}</ul>;
}

export const when = (t: number) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const dateOf = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
