import { useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { Art, Empty, Icon, Page, Status, dateOf, when } from '../components/ui';
import { announce, focusNext } from '../lib/a11y';
import { productById } from '../lib/catalog';
import { FLOW, canCancel, money } from '../lib/pricing';
import { useStore } from '../lib/store';
import type { Order } from '../lib/types';
import { Totals } from './Cart';

const tabs: Record<string, (o: Order) => boolean> = {
  All: () => true,
  Processing: (o) => canCancel(o.status),
  Shipped: (o) => o.status === 'Shipped',
  Delivered: (o) => o.status === 'Delivered',
  Cancelled: (o) => o.status === 'Cancelled',
};

export function Orders() {
  const { orders, user } = useStore();
  const [tab, setTab] = useState('All');
  if (!user) return <Navigate to="/login?next=/orders" replace />;
  const mine = orders.filter((o) => o.email === user.email);
  const shown = mine.filter(tabs[tab]!);
  return (
    <Page title="My orders">
      {!mine.length ? <Empty title="No orders yet" text="Orders you place will appear here." /> : (
        <>
          <div role="group" aria-label="Filter orders" className="mb-3 flex gap-3 overflow-x-auto border-b border-line">
            {Object.keys(tabs).map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)} className={`min-h-11 shrink-0 border-b-3 px-2.5 focus-visible:-outline-offset-3 focus-visible:shadow-none ${tab === t ? 'border-orange font-bold' : 'border-transparent'}`}>{t}</button>)}
          </div>
          {shown.length ? (
            <ul className="divide-y divide-line">
              {shown.map((o) => {
                const p = productById.get(o.items[0]!.productId);
                return (
                  <li key={o.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
                    {p && <span className="overflow-hidden rounded-2xl bg-shell"><Art id={p.art} tint={p.tint} className="w-20" /></span>}
                    <div className="min-w-0 flex-1"><strong className="font-semibold">{o.id}</strong><p className="text-[15px] text-mute">Placed {dateOf(o.history[0]!.at)}</p></div>
                    <strong>{money(o.total)}</strong><Status status={o.status} /><Link to={`/orders/${o.id}`} className="link">Track order</Link>
                  </li>
                );
              })}
            </ul>
          ) : <p className="py-10 text-center text-mute">No {tab.toLowerCase()} orders.</p>}
        </>
      )}
    </Page>
  );
}

export function OrderPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { orders, user, setStatus } = useStore();
  const [asking, setAsking] = useState(false);
  if (!user) return <Navigate to={`/login?next=/orders/${id}`} replace />;
  const order = orders.find((o) => o.id === id && o.email === user.email);
  if (!order) return <Page title="Order not found"><Empty title="We can’t find that order" text="Check the number or look in My orders." to="/orders" action="My orders" /></Page>;
  const steps = order.status === 'Cancelled' ? order.history.map((h) => h.status) : FLOW;
  return (
    <Page title={params.get('new') ? 'Thank you, your order is placed' : `Order ${order.id}`}>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <section className="rounded-3xl border border-line p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 id="order-status" className="text-xl">Order {order.id}</h2><Status status={order.status} /></div>
            <ol className="flex flex-col sm:flex-row">
              {steps.map((s, i) => {
                const at = order.history.find((h) => h.status === s)?.at;
                const bad = s === 'Cancelled';
                return (
                  <li key={s} className="relative flex min-h-18 flex-1 gap-3 sm:min-h-0 sm:flex-col sm:items-center sm:text-center">
                    {i > 0 && <span aria-hidden="true" className={`absolute -top-10 left-4 h-10 w-0.5 sm:left-[-50%] sm:top-4 sm:h-0.5 sm:w-full ${at ? (bad ? 'bg-bad' : 'bg-good') : 'bg-line'}`} />}
                    <span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full ${at ? `${bad ? 'bg-bad' : 'bg-good'} text-white` : 'border-2 border-line bg-white'}`}>{at && (bad ? <span aria-hidden="true">×</span> : <Icon name="check" size={18} />)}</span>
                    <div><strong className={`font-semibold ${at ? '' : 'text-mute'}`}>{s}</strong><p className="text-sm text-mute">{at ? when(at) : 'Not yet'}</p></div>
                  </li>
                );
              })}
            </ol>
          </section>
          {order.address && <section><h2 className="mb-1 text-xl">Delivering to</h2><p>{order.address.recipient}, {order.address.line1}, {order.address.city}, {order.address.state} {order.address.pin}</p></section>}
          {canCancel(order.status) && (asking ? (
            <div role="group" aria-label="Cancel this order?" className="flex flex-wrap items-center gap-3 rounded-2xl bg-shell p-4"><p className="font-semibold">Cancel this order?</p><button type="button" className="btn bg-bad" onClick={() => { setStatus(order.id, 'Cancelled', order.customer); setAsking(false); announce('Order cancelled'); focusNext('order-status'); }}>Yes, cancel it</button><button type="button" id="order-keep" className="btn-line" onClick={() => { setAsking(false); focusNext('order-cancel'); }}>Keep order</button></div>
          ) : <button type="button" id="order-cancel" className="link justify-self-start text-bad" onClick={() => { setAsking(true); focusNext('order-keep'); }}>Cancel order</button>)}
        </div>
        <section aria-label="Order summary" className="grid gap-5 rounded-3xl bg-shell p-6">
          <ul className="grid gap-2">{order.items.map((i) => <li key={i.productId} className="flex justify-between gap-4"><span>{i.name} × {i.qty}</span><span>{money(i.unitPrice * i.qty)}</span></li>)}</ul>
          <Totals price={order} coupon={order.coupon} />
          <Link to="/orders" className="btn-line">My orders</Link>
        </section>
      </div>
    </Page>
  );
}
