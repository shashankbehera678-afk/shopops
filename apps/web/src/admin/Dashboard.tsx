import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Field, Icon, Logo, Status, useTitle, when, type IconName } from '../components/ui';
import { announce, focusFirstError, focusNext } from '../lib/a11y';
import { products } from '../lib/catalog';
import { canCancel, money, nextStatus } from '../lib/pricing';
import { change, periodStats, placedAt } from '../lib/stats';
import { useStore } from '../lib/store';
import { Count, useSeen } from './motion';
import type { OrderStatus, Product } from '../lib/types';

const later: [string, IconName][] = [['Products', 'box'], ['Categories', 'grid'], ['Offers', 'tag'], ['Customers', 'users'], ['Reports', 'chart'], ['Settings', 'gear']];
const here: [string, IconName, string][] = [['Dashboard', 'home', 'top'], ['Orders', 'list', 'orders'], ['Inventory', 'stock', 'stock'], ['Activity log', 'clock', 'activity']];

const stepIcon: Record<OrderStatus, IconName> = { Placed: 'list', Confirmed: 'check', Packed: 'box', Shipped: 'truck', Delivered: 'home', Cancelled: 'cross' };
const action = 'btn-line min-h-11 px-4 text-sm';

const Panel = ({ title, id, children, note }: { title: string; id?: string; children: ReactNode; note?: ReactNode }) => (
  <section id={id} tabIndex={id ? -1 : undefined} aria-label={title} className="panel scroll-mt-4">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3"><h2 className="text-lg">{title}</h2>{note}</div>
    {children}
  </section>
);

function SalesChart({ daily }: { daily: { day: number; sales: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [ref, seen] = useSeen<HTMLDivElement>();
  const max = Math.max(...daily.map((d) => d.sales), 1);
  const step = 10 ** Math.floor(Math.log10(max));
  const top = [1, 2, 2.5, 5, 10].map((m) => m * step).find((v) => v >= max)!;
  const label = (t: number) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const best = daily.reduce((a, b, i) => (b.sales > daily[a]!.sales ? i : a), 0);
  const shown = daily[hover ?? best]!;
  const every = daily.length > 10 ? 7 : 1;
  const short = (p: number) => (p >= 1_00_000_00 ? `₹${+(p / 1_00_000_00).toFixed(2)}L` : p >= 1000_00 ? `₹${+(p / 1000_00).toFixed(1)}k` : `₹${p / 100}`);
  return (
    <div>
      <p className="mb-3 text-[15px]" aria-live="polite"><strong>{money(shown.sales)}</strong> <span className="text-mute">on {label(shown.day)}{hover === null && ', the best day'}</span></p>
      <div className="flex gap-2">
        <div aria-hidden="true" className="flex h-66 flex-col justify-between text-right text-sm text-mute">{[top, top / 2, 0].map((v) => <span key={v} className="-my-2.5">{short(v)}</span>)}</div>
        <div className="min-w-0 flex-1">
          <div ref={ref} data-seen={seen} role="img" aria-label={`Daily sales. Best day ${label(daily[best]!.day)} with ${money(daily[best]!.sales)}.`} onMouseLeave={() => setHover(null)} className={`flex h-66 items-end border-b border-edge bg-[linear-gradient(var(--color-line)_1px,transparent_1px)] bg-size-[100%_50%] ${every > 1 ? 'gap-px sm:gap-1' : 'gap-2 sm:gap-5'}`}>
            {daily.map((d, i) => <div key={d.day} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} className="flex h-full flex-1 items-end"><div className={`chart-bar w-full rounded-t ${i === (hover ?? best) ? 'bg-ink' : 'bg-[#d9731a]'}`} style={{ height: `${(d.sales / top) * 100}%`, animationDelay: `${(i / daily.length) * 300}ms` }} /></div>)}
          </div>
          <div aria-hidden="true" className="flex overflow-hidden pt-2 text-sm text-mute">{daily.filter((_, i) => i % every === 0).map((d, i, all) => <span key={d.day} className="whitespace-nowrap text-center" style={{ flex: every > 1 ? (i === all.length - 1 ? daily.length % every || every : every) : 1, textAlign: every > 1 ? 'left' : 'center' }}>{every > 1 ? label(d.day) : new Date(d.day).toLocaleDateString('en-IN', { weekday: 'short' })}</span>)}</div>
        </div>
      </div>
      <details className="mt-4 border-t border-line pt-2">
        <summary className="min-h-8 py-1 font-semibold text-burnt">Daily figures as a table</summary>
        <div tabIndex={0} role="region" aria-label="Daily sales table" className="mt-2 max-h-72 overflow-y-auto px-1">
          <table className="w-full text-left text-[15px]">
            <thead><tr className="bg-shell text-sm"><th scope="col" className="px-3 py-2 font-semibold">Day</th><th scope="col" className="px-3 py-2 text-right font-semibold">Sales</th></tr></thead>
            <tbody>{[...daily].reverse().map((d) => <tr key={d.day} className="border-b border-line last:border-0"><th scope="row" className="px-3 py-1.5 font-normal">{label(d.day)}</th><td className="px-3 py-1.5 text-right font-semibold">{money(d.sales)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const ringColours = { Delivered: '#2f8f36', Processing: '#ff8a1f', Shipped: '#1c6ea8', Cancelled: '#b5aaa3' };

function StatusRing({ status }: { status: Record<keyof typeof ringColours, number> }) {
  const rows = Object.entries(status) as [keyof typeof ringColours, number][];
  const total = rows.reduce((s, [, n]) => s + n, 0);
  let offset = 0;
  const [ref, seen] = useSeen<SVGSVGElement>();
  const sweep = useId();
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <svg ref={ref} data-seen={seen} role="img" aria-label={`${total} orders by status`} viewBox="0 0 160 160" className="size-42 shrink-0">
        {total === 0 && <circle cx="80" cy="80" r="60" fill="none" stroke="#e9e2dd" strokeWidth="26" />}
        <mask id={sweep} maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160"><circle className="chart-ring" cx="80" cy="80" r="60" fill="none" stroke="#fff" strokeWidth="30" pathLength={100} strokeDasharray="101 101" transform="rotate(-90 80 80)" /></mask>
        <g mask={`url(#${sweep})`}>
        {rows.map(([name, n]) => {
          if (!n) return null;
          const share = (n / total) * 100;
          const gap = share > 3 && share < 100 ? 1 : 0;
          const arc = <circle key={name} cx="80" cy="80" r="60" fill="none" stroke={ringColours[name]} strokeWidth="26" pathLength={100} strokeDasharray={`${share - gap} ${100 - share + gap}`} strokeDashoffset={-offset} transform="rotate(-90 80 80)" />;
          offset += share;
          return arc;
        })}
        </g>
        <text x="80" y="83" textAnchor="middle" fontSize="26" fontWeight="700" fill="#1c1512">{total}</text>
        <text x="80" y="100" textAnchor="middle" fontSize="13" fill="#655b55">orders</text>
      </svg>
      <ul className="grid flex-[1_1_170px] gap-2.5">
        {rows.map(([name, n]) => <li key={name} className="flex items-center gap-2.5"><span className="size-3 rounded-full" style={{ background: ringColours[name] }} />{name}<span className="ml-auto text-mute">{n}</span><strong className="w-11 text-right">{total ? Math.round((n / total) * 100) : 0}%</strong></li>)}
      </ul>
    </div>
  );
}

const reasons = ['Supplier delivery', 'Stock count correction', 'Damaged', 'Customer return'];

function AdjustStock({ product, onClose }: { product: Product; onClose: () => void }) {
  const { stock, adjustStock } = useStore();
  const ref = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState('');
  const [reason, setReason] = useState(reasons[0]!);
  const [error, setError] = useState<string>();
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="adjust" className="m-auto w-[min(440px,calc(100%-32px))] rounded-3xl p-6 text-ink backdrop:bg-ink/50">
      <form noValidate className="grid gap-4" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const problem = value.trim() === '' ? 'Enter a number.' : adjustStock(product.id, Number(value), reason); if (problem) { setError(problem); focusFirstError(form); } else { ref.current?.close(); announce(`Stock updated: ${product.name}`); } }}>
        <div><h2 id="adjust" className="text-xl">Adjust stock</h2><p className="text-mute">{product.name}, {stock[product.id]} in stock now</p></div>
        <Field label="Add or remove (use a minus sign to remove)" type="number" step={1} value={value} error={error} autoFocus onChange={(e) => { setValue(e.target.value); setError(undefined); }} />
        <label className="text-sm font-semibold">Reason<select value={reason} onChange={(e) => setReason(e.target.value)} className="field mt-1 font-normal">{reasons.map((r) => <option key={r}>{r}</option>)}</select></label>
        <div className="flex gap-3"><button type="submit" className="btn">Save</button><button type="button" className="btn-line" onClick={() => ref.current?.close()}>Cancel</button></div>
      </form>
    </dialog>
  );
}

export default function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  useTitle('Admin dashboard');
  const { orders, stock, activity, setStatus } = useStore();
  const [days, setDays] = useState(30);
  const [limit, setLimit] = useState(6);
  const [query, setQuery] = useState('');
  const [adjusting, setAdjusting] = useState<Product | null>(null);
  const stats = periodStats(orders, days, Date.now());
  const waiting = orders.filter((o) => o.status === 'Placed').length;
  const low = products.filter((p) => (stock[p.id] ?? 0) <= p.lowStockAt).sort((a, b) => stock[a.id]! - stock[b.id]!);
  const word = query.trim().toLowerCase();
  const found = [...orders].sort((a, b) => placedAt(b) - placedAt(a)).filter((o) => `${o.id} ${o.customer} ${o.status}`.toLowerCase().includes(word));

  const count = (n: number) => n.toLocaleString('en-IN');
  const kpis: [string, number, (n: number) => string, IconName, number | undefined][] = [
    ['Total sales', stats.now.sales, (n) => money(Math.round(n / 100) * 100), 'trend', change(stats.now.sales, stats.before.sales)],
    ['Total orders', stats.now.orders, count, 'box', change(stats.now.orders, stats.before.orders)],
    ['Active customers', stats.now.customers, count, 'users', change(stats.now.customers, stats.before.customers)],
  ];
  const [current, setCurrent] = useState('top');
  const picked = useRef('');
  useEffect(() => focusNext(), []);
  // Highlights the section in view. A section chosen in the menu wins while it is on screen,
  // because the last ones may never reach the top of the page.
  useEffect(() => {
    let wait = 0;
    const look = () => {
      const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
      const chosen = picked.current && top(picked.current);
      if (chosen !== '' && chosen > -40 && chosen < innerHeight) return setCurrent(picked.current);
      picked.current = '';
      setCurrent(here.map(([, , id]) => id).filter((id) => top(id) < innerHeight / 3).at(-1) ?? 'top');
    };
    const onScroll = () => { clearTimeout(wait); wait = window.setTimeout(look, 120); };
    addEventListener('scroll', onScroll, { passive: true });
    return () => { clearTimeout(wait); removeEventListener('scroll', onScroll); };
  }, []);
  const move = (id: string, status: OrderStatus) => {
    setStatus(id, status, 'Admin');
    announce(`Order ${id} is now ${status.toLowerCase()}`);
    // The button may be gone once an order is finished.
    if (status === 'Cancelled' || !nextStatus(status)) focusNext(`row-${id}`, 'orders');
  };
  const nav = 'relative flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3.5 text-[15px]';

  return (
    <div id="top" tabIndex={-1} className="flex min-h-dvh flex-col bg-shell lg:flex-row">
      <aside className="on-dark shrink-0 bg-ink px-3 py-5 lg:w-60">
        <div className="mb-4 flex items-center gap-2 px-3"><Link to="/" aria-label="ShopOps store"><Logo light /></Link><span className="text-sm text-[#d8cdc6]">Admin</span></div>
        <nav aria-label="Admin" className="-m-1.5 flex gap-1 overflow-x-auto p-1.5 lg:flex-col">
          {here.map(([name, icon, id]) => (
            <a key={name} href={`#${id}`} aria-current={current === id ? 'true' : undefined} onClick={() => { picked.current = id; setCurrent(id); }} className={`${nav} ${current === id ? 'bg-[#4a3f39] font-semibold text-white' : 'font-medium text-[#e6dcd5] hover:bg-[#2f2621]'}`}><Icon name={icon} size={20} />{name}
              {name === 'Orders' && waiting > 0 && <span className="ml-auto rounded-full bg-orange px-2 text-[13px] font-bold text-ink">{waiting}<span className="sr-only"> waiting</span></span>}
              {name === 'Inventory' && low.length > 0 && <span className="ml-auto rounded-full bg-orange px-2 text-[13px] font-bold text-ink">{low.length}<span className="sr-only"> low</span></span>}
            </a>
          ))}
          {later.map(([name, icon]) => <span key={name} className={`${nav} text-[#a89b93]`}><Icon name={icon} size={20} />{name}<span className="ml-auto text-[13px]">Soon</span></span>)}
        </nav>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col gap-4 px-4 py-6 lg:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-3xl">Dashboard</h1><p className="text-mute">Welcome back, Admin</p></div>
          <div className="flex flex-wrap gap-2.5">
            <select aria-label="Period" value={days} onChange={(e) => setDays(Number(e.target.value))} className="h-12 rounded-xl border border-edge bg-white px-3.5 font-medium"><option value={30}>Last 30 days</option><option value={7}>Last 7 days</option></select>
            <Link to="/" className="btn-line rounded-xl">View store</Link>
            <button type="button" className="btn rounded-xl" onClick={onSignOut}>Sign out</button>
          </div>
        </div>
        <p className="rounded-xl bg-[#ffe8cc] px-4 py-2.5 text-[15px]">Preview with sample data, saved only in this browser.</p>
        <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
          {kpis.map(([name, value, format, icon, diff]) => (
            <div key={name} className="panel flex flex-wrap items-center gap-x-3.5 gap-y-2.5 p-4">
              <span className="grid size-11.5 place-items-center rounded-xl bg-[#fff0e0] text-burnt"><Icon name={icon} size={24} /></span>
              <div className="flex-[1_1_104px]"><strong className="block text-[clamp(21px,2vw,26px)] font-bold leading-tight tracking-tight"><Count value={value} format={format} /></strong><span className="block text-sm text-mute">{name}</span>{diff !== undefined && <span className={`block text-sm font-semibold ${diff < 0 ? 'text-bad' : 'text-good'}`}>{diff === 0 ? 'No change' : `${diff > 0 ? 'Up' : 'Down'} ${Math.abs(diff)}%`}</span>}</div>
            </div>
          ))}
          <div className="panel flex flex-wrap items-center gap-x-3.5 gap-y-2.5 p-4">
            <span className="grid size-11.5 place-items-center rounded-xl bg-[#fff0e0] text-burnt"><Icon name="tag" size={24} /></span>
            <div className="flex-[1_1_104px]"><strong className="block text-[clamp(21px,2vw,26px)] font-bold leading-tight tracking-tight"><Count value={products.length} format={count} /></strong><span className="block text-sm text-mute">Products</span><span className="block text-sm font-semibold text-burnt">{low.length} low on stock</span></div>
          </div>
        </div>
        <div className="grid items-stretch gap-3.5 xl:grid-cols-[1.7fr_1fr]">
          <Panel title="Sales by day"><SalesChart key={days} daily={stats.daily} /></Panel>
          <Panel title="Orders by status"><StatusRing key={days} status={stats.status} /><p className="mt-4 text-sm text-mute">Processing covers placed, confirmed and packed.</p></Panel>
        </div>
          <Panel title="Orders" id="orders" note={<input type="search" aria-label="Search orders" placeholder="Search number, name, status" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(6); }} className="h-11 w-full rounded-xl border border-edge px-3.5 text-base sm:w-70" />}>
            {found.length ? (
              <div tabIndex={0} role="region" aria-label="Orders table" className="overflow-x-auto">
                <table className="w-full min-w-170 text-left text-[15px]">
                  <thead><tr className="bg-shell text-sm">{['Order', 'Customer', 'Amount', 'Status', 'Placed', 'Next step'].map((h) => <th key={h} scope="col" className={`px-3 py-2.5 font-semibold ${h === 'Amount' ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
                  <tbody>
                    {found.slice(0, limit).map((o) => {
                      const next = nextStatus(o.status);
                      return (
                        <tr key={o.id} className="border-b border-line last:border-0">
                          <th id={`row-${o.id}`} scope="row" className="whitespace-nowrap px-3 py-2 font-semibold">{o.id}</th>
                          <td className="whitespace-nowrap px-3 py-2">{o.customer}</td>
                          <td className="whitespace-nowrap px-3 py-2 text-right font-semibold">{money(o.total)}</td>
                          <td className="px-3 py-2"><Status status={o.status} /></td>
                          <td className="whitespace-nowrap px-3 py-2">{when(placedAt(o))}</td>
                          <td className="whitespace-nowrap px-3 py-2">
                            <div className="flex gap-2">
                            {next ? <button type="button" className={`${action} min-w-42 border-burnt text-burnt`} aria-label={`Mark ${next.toLowerCase()}: ${o.id}`} onClick={() => move(o.id, next)}><Icon name={stepIcon[next]} size={18} />Mark {next.toLowerCase()}</button> : <span className="inline-flex min-h-11 items-center text-mute">Done</span>}
                            {canCancel(o.status) && <button type="button" className={`${action} border-bad text-bad`} aria-label={`Cancel ${o.id}`} onClick={() => confirm(`Cancel order ${o.id}? This can’t be undone.`) && move(o.id, 'Cancelled')}><Icon name={stepIcon.Cancelled} size={18} />Cancel</button>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : <p className="py-8 text-center text-mute">No orders match “{query}”.</p>}
            {found.length > limit && <button type="button" className="link mt-1" onClick={() => setLimit(limit + 10)}>Show more ({found.length - limit} left)</button>}
          </Panel>
        <div className="grid items-start gap-3.5 xl:grid-cols-2">
          <Panel title="Low stock" id="stock">
            {low.length ? <ul className="divide-y divide-line">{low.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-2"><div><p className="font-semibold">{p.name}</p><p className={`text-sm ${stock[p.id] === 0 ? 'font-medium text-bad' : 'text-mute'}`}>{stock[p.id] === 0 ? 'Out of stock' : `${stock[p.id]} left`}, alert at {p.lowStockAt}</p></div><button type="button" className="btn-line min-h-11 px-4 text-sm" aria-label={`Adjust stock: ${p.name}`} onClick={() => setAdjusting(p)}>Adjust</button></li>)}</ul> : <p className="text-mute">Every product is above its alert level.</p>}
          </Panel>
        <Panel title="Recent activity" id="activity">
          {activity.length ? <ul className="divide-y divide-line">{activity.slice(0, 8).map((a) => <li key={`${a.at}${a.text}`} className="flex flex-wrap justify-between gap-x-4 py-2.5"><span>{a.text}</span><span className="text-sm text-mute">{when(a.at)}</span></li>)}</ul> : <p className="text-mute">Changes to orders and stock will be listed here.</p>}
        </Panel>
        </div>
      </main>
      {adjusting && <AdjustStock key={adjusting.id} product={adjusting} onClose={() => { setAdjusting(null); requestAnimationFrame(() => { if (document.activeElement === document.body) focusNext('stock'); }); }} />}
    </div>
  );
}
