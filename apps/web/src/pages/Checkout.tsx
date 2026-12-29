import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import AddressForm from '../components/AddressForm';
import { Errors, Page } from '../components/ui';
import { announce, focusNext } from '../lib/a11y';
import { cartItems, money, priceCart } from '../lib/pricing';
import { useStore } from '../lib/store';
import { Totals } from './Cart';

export default function Checkout() {
  const { user, cart, coupon, addresses, saveAddress, placeOrder } = useStore();
  const [picked, setPicked] = useState(addresses[0]?.id ?? '');
  const [adding, setAdding] = useState(false);
  const [pay, setPay] = useState<'ok' | 'fail'>('ok');
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const go = useNavigate();
  const items = cartItems(cart);
  if (done) return <Navigate to={`/orders/${done}?new=1`} replace />;
  if (!user) return <Navigate to="/login?next=/checkout" replace />;
  if (!items.length) return <Navigate to="/cart" replace />;
  const price = priceCart(items, coupon);
  const address = addresses.find((a) => a.id === picked);
  const option = 'flex cursor-pointer gap-3 rounded-2xl border border-line p-4 has-checked:border-ink has-checked:bg-shell';

  const submit = () => {
    if (busy) return;
    if (!address) return setErrors(['Add a delivery address to continue.']);
    setErrors([]);
    setBusy(true);
    announce('Processing demo payment');
    // Stands in for the payment provider. No card details exist anywhere in this app.
    setTimeout(() => {
      setBusy(false);
      if (pay === 'fail') return setErrors(['The demo payment was declined. Nothing was charged and your cart is safe. Choose the other option and try again.']);
      const r = placeOrder(address);
      if (r.ok) setDone(r.id);
      else setErrors(r.errors);
    }, 700);
  };

  return (
    <Page title="Checkout">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-8">
          <section>
            <h2 id="delivery" className="mb-3 text-xl">Delivery address</h2>
            <div className="grid gap-3">
              {addresses.length > 0 && <div role="radiogroup" aria-labelledby="delivery" className="grid gap-3">
              {addresses.map((a) => (
                <label key={a.id} className={option}><input id={`address-${a.id}`} type="radio" name="address" className="mt-1 size-4.5 accent-ink" checked={picked === a.id} onChange={() => setPicked(a.id)} /><span><strong className="font-semibold">{a.recipient}</strong><br />{a.line1}, {a.city}, {a.state} {a.pin}<br /><span className="text-mute">+91 {a.phone}</span></span></label>
              ))}
              </div>}
              {adding || !addresses.length ? (
                <div className="rounded-2xl border border-line p-5"><AddressForm name={user.name} focus={adding} onCancel={addresses.length ? () => { setAdding(false); focusNext('address-add'); } : undefined} onSave={(a) => { saveAddress(a); setPicked(a.id); setAdding(false); setErrors([]); announce('Address saved'); focusNext(`address-${a.id}`); }} /></div>
              ) : <button id="address-add" type="button" className="link justify-self-start" onClick={() => setAdding(true)}>Add a new address</button>}
            </div>
          </section>
          <fieldset>
            <legend className="mb-1 text-xl font-bold tracking-tight">Demo payment</legend>
            <p className="mb-3 text-mute">No real money moves. Pick what should happen.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={option}><input type="radio" name="pay" className="mt-1 size-4.5 accent-ink" checked={pay === 'ok'} onChange={() => setPay('ok')} /><span><strong className="font-semibold">Payment succeeds</strong><br />Places the order</span></label>
              <label className={option}><input type="radio" name="pay" className="mt-1 size-4.5 accent-ink" checked={pay === 'fail'} onChange={() => setPay('fail')} /><span><strong className="font-semibold">Payment is declined</strong><br />Shows the error path</span></label>
            </div>
          </fieldset>
        </div>
        <section aria-label="Order summary" className="grid gap-5 rounded-3xl bg-shell p-6">
          <h2 className="text-xl">Order summary</h2>
          <ul className="grid gap-2">{items.map((i) => <li key={i.productId} className="flex justify-between gap-4"><span>{i.name} × {i.qty}</span><span>{money(i.unitPrice * i.qty)}</span></li>)}</ul>
          <Totals price={price} coupon={coupon} />
          <Errors list={errors} />
          <button type="button" className="btn" aria-disabled={busy} onClick={submit}>{busy ? 'Processing demo payment…' : `Place demo order, ${money(price.total)}`}</button>
          <button type="button" className="link justify-self-center" onClick={() => go('/cart')}>Back to cart</button>
        </section>
      </div>
    </Page>
  );
}
