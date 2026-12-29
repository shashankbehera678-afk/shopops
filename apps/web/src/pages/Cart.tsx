import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Art, Empty, Errors, Icon, Page, Quantity } from '../components/ui';
import { announce, focusNext } from '../lib/a11y';
import { productById } from '../lib/catalog';
import { cartItems, checkCoupon, DELIVERY_FEE, FREE_DELIVERY_FROM, money, priceCart, stockProblems } from '../lib/pricing';
import { useStore } from '../lib/store';

export function Totals({ price, coupon }: { price: ReturnType<typeof priceCart>; coupon?: string }) {
  const row = 'flex justify-between gap-4';
  return (
    <dl className="grid gap-2.5">
      <div className={row}><dt>Subtotal</dt><dd>{money(price.subtotal)}</dd></div>
      {price.discount > 0 && <div className={`${row} text-good`}><dt>Discount{coupon && ` (${coupon})`}</dt><dd>-{money(price.discount)}</dd></div>}
      <div className={row}><dt>Delivery</dt><dd>{price.shipping ? money(price.shipping) : 'Free'}</dd></div>
      <div className={`${row} border-t border-line pt-3 text-xl font-bold`}><dt>Total</dt><dd>{money(price.total)}</dd></div>
    </dl>
  );
}

export default function Cart() {
  const { cart, stock, coupon, setQty, setCoupon } = useStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const items = cartItems(cart);
  const price = priceCart(items, coupon);
  const problems = stockProblems(items, stock);
  if (!items.length) return <Page title="Your cart"><Empty title="Your cart is empty" text="Add a product to see it here." /></Page>;

  const remove = (id: string, name: string, i: number) => {
    setQty(id, 0);
    announce(`Removed from cart: ${name}`);
    focusNext(() => { const links = list.current?.querySelectorAll<HTMLElement>('a'); return links?.[Math.min(i, links.length - 1)]; });
  };
  const applied = coupon ? checkCoupon(coupon, price.subtotal) : undefined;
  const short = FREE_DELIVERY_FROM - (price.subtotal - price.discount);
  return (
    <Page title="Your cart">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid min-w-0 gap-3">
          <Errors list={problems} />
          <ul ref={list} className="min-w-0 divide-y divide-line">
            {items.map((i, index) => {
              const p = productById.get(i.productId)!;
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                  <span className="overflow-hidden rounded-2xl bg-shell"><Art id={p.art} tint={p.tint} className="w-22 sm:w-26" /></span>
                  <div className="min-w-0 flex-1"><Link to={`/product/${p.id}`} className="font-semibold hover:underline">{p.name}</Link><p className="text-[15px] text-mute">{p.kind}</p><p className="font-semibold">{money(i.unitPrice)}</p></div>
                  <div className="ml-auto flex flex-wrap items-center justify-end gap-1 sm:gap-3">
                    <Quantity name={p.name} value={i.qty} max={stock[p.id] ?? 0} onChange={(n) => setQty(p.id, n)} />
                    <strong className="w-22 text-right">{money(i.unitPrice * i.qty)}</strong>
                    <button type="button" aria-label={`Remove ${p.name}`} onClick={() => remove(p.id, p.name, index)} className="grid size-11 place-items-center"><Icon name="bin" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <section aria-label="Order summary" className="grid min-w-0 gap-5 rounded-3xl bg-shell p-6">
          <h2 className="text-xl">Order summary</h2>
          {coupon ? (
            <div>
              <p className="flex items-center justify-between rounded-xl bg-white px-4 py-1.5"><span className="font-semibold">{coupon}</span><button type="button" id="coupon-remove" aria-label={`Remove coupon ${coupon}`} className="link" onClick={() => { setCoupon(undefined); announce('Coupon removed'); focusNext('coupon'); }}>Remove</button></p>
              {applied && 'error' in applied && <p role="alert" className="mt-1 text-sm font-medium text-bad">{applied.error}</p>}
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); const r = checkCoupon(code, price.subtotal); if ('error' in r) setError(r.error); else { setCoupon(r.offer.code); setCode(''); setError(''); announce(`Coupon ${r.offer.code} applied`); focusNext('coupon-remove'); } }}>
              <label htmlFor="coupon" className="mb-1 block text-sm font-semibold">Coupon code</label>
              <div className="flex gap-2"><input id="coupon" aria-invalid={!!error} aria-describedby={error ? 'coupon-error' : undefined} value={code} onChange={(e) => { setCode(e.target.value); setError(''); }} className="field min-w-0 uppercase" autoComplete="off" /><button type="submit" className="btn-line">Apply</button></div>
              {error && <p id="coupon-error" role="alert" className="mt-1 text-sm font-medium text-bad">{error}</p>}
            </form>
          )}
          <Totals price={price} coupon={coupon} />
          {price.shipping > 0 && <p className="text-sm text-mute">Delivery is {money(DELIVERY_FEE)}. Add {money(short)} more for free delivery.</p>}
          {problems.length ? <button type="button" disabled className="btn">Fix the items above to continue</button> : <Link to="/checkout" className="btn">Go to checkout <Icon name="arrow" size={20} /></Link>}
        </section>
      </div>
    </Page>
  );
}
