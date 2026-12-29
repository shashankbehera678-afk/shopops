import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import AddressForm from '../components/AddressForm';
import { Empty, Field, Page, ProductList } from '../components/ui';
import { announce, focusFirstError, focusNext } from '../lib/a11y';
import { products } from '../lib/catalog';
import { useStore } from '../lib/store';
import type { Address } from '../lib/types';

const Note = ({ children }: { children: string }) => <p className="rounded-2xl bg-[#ffe8cc] p-4 text-[15px]">{children}</p>;

export function Auth({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  const { user, signIn } = useStore();
  const [params] = useSearchParams();
  const [v, setV] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<Partial<typeof v>>({});
  const go = useNavigate();
  const wanted = params.get('next') ?? '';
  // Only follow paths inside this site.
  const next = /^\/(?![/\\])/.test(wanted) ? wanted : '/account';
  const keep = wanted ? `?next=${encodeURIComponent(next)}` : '';
  if (user) return <Navigate to={next} replace />;
  if (mode === 'forgot') return <Page title="Reset your password" className="max-w-120"><div className="grid gap-4"><Note>Password reset needs accounts and email, which arrive with the backend. For now you can sign in with any email.</Note><Link to={`/login${keep}`} className="btn">Back to sign in</Link></div></Page>;
  const register = mode === 'register';
  const bind = (k: keyof typeof v) => ({ value: v[k], error: errors[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }) });
  return (
    <Page title={register ? 'Create your account' : 'Sign in'} className="max-w-120">
      <form noValidate className="grid gap-4" onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = v.email.trim();
        const found: Partial<typeof v> = {};
        if (register && v.name.trim().length < 2) found.name = 'Enter your name.';
        if (!/^\S+@\S+\.\S+$/.test(email)) found.email = 'Enter an email like name@example.com.';
        if (v.password.length < 8) found.password = 'Use at least 8 characters.';
        setErrors(found);
        if (Object.keys(found).length) return focusFirstError(form);
        // The password is only checked for length, then dropped. It is never stored.
        signIn(register ? v.name.trim() : email.split('@')[0]!, email);
        go(next, { replace: true });
      }}>
        <Note>Demo sign-in: any email works, and your password is not checked or saved. Please don’t use a real password.</Note>
        {register && <Field required label="Name" autoComplete="name" {...bind('name')} />}
        <Field required label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field required label="Password" type="password" hint="At least 8 characters." autoComplete={register ? 'new-password' : 'current-password'} {...bind('password')} />
        <button type="submit" className="btn">{register ? 'Create account' : 'Sign in'}</button>
        <div className="flex flex-wrap justify-between gap-x-4">
          <Link to={(register ? '/login' : '/register') + keep} className="link">{register ? 'I already have an account' : 'Create an account'}</Link>
          {!register && <Link to={`/forgot${keep}`} className="link">Forgot password</Link>}
        </div>
      </form>
    </Page>
  );
}

export function Account() {
  const { user, addresses, saveAddress, removeAddress, signOut } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const saved = (x: Address) => { saveAddress(x); setEditing(null); announce('Address saved'); focusNext(`edit-${x.id}`); };
  if (!user) return <Navigate to="/login?next=/account" replace />;
  return (
    <Page title="Your account">
      <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
        <section className="grid min-w-0 gap-3 rounded-3xl bg-shell p-6"><h2 className="text-xl">{user.name}</h2><p className="break-words text-mute">{user.email}</p><Link to="/orders" className="btn">My orders</Link><button type="button" className="btn-line" onClick={signOut}>Sign out</button></section>
        <section className="grid min-w-0 gap-3">
          <h2 id="addresses" className="text-xl">Saved addresses</h2>
          {!addresses.length && editing === null && <p className="text-mute">No addresses saved yet.</p>}
          {addresses.map((a) => editing === a.id ? (
            <div key={a.id} className="panel"><AddressForm address={a} focus onCancel={() => { setEditing(null); focusNext(`edit-${a.id}`); }} onSave={saved} /></div>
          ) : (
            <div key={a.id} className="panel flex flex-wrap items-center justify-between gap-3"><p><strong className="font-semibold">{a.recipient}</strong><br />{a.line1}, {a.city}, {a.state} {a.pin}<br /><span className="text-mute">+91 {a.phone}</span></p>{removing === a.id ? (
              <div role="group" aria-label="Remove this address?" className="flex w-full flex-wrap items-center gap-3 rounded-2xl bg-shell p-4"><p className="font-semibold">Remove this address?</p><button type="button" className="btn bg-bad" onClick={() => { removeAddress(a.id); setRemoving(null); announce('Address removed'); focusNext('addresses'); }}>Yes, remove it</button><button id="address-keep" type="button" className="btn-line" onClick={() => { setRemoving(null); focusNext(`remove-${a.id}`); }}>Keep address</button></div>
            ) : <div className="flex gap-4"><button id={`edit-${a.id}`} type="button" className="link" aria-label={`Edit address: ${a.recipient}, ${a.line1}`} onClick={() => setEditing(a.id)}>Edit</button><button id={`remove-${a.id}`} type="button" className="link text-bad" aria-label={`Remove address: ${a.recipient}, ${a.line1}`} onClick={() => { setRemoving(a.id); focusNext('address-keep'); }}>Remove</button></div>}</div>
          ))}
          {editing === 'new' ? <div className="panel"><AddressForm name={user.name} focus onCancel={() => { setEditing(null); focusNext('address-add'); }} onSave={saved} /></div> : <button id="address-add" type="button" className="btn-line justify-self-start" onClick={() => setEditing('new')}>Add an address</button>}
        </section>
      </div>
    </Page>
  );
}

export function Wishlist() {
  const { wishlist } = useStore();
  const saved = products.filter((p) => wishlist.includes(p.id));
  return <Page title="Wishlist">{saved.length ? <ProductList products={saved} /> : <Empty title="Nothing saved yet" text="Tap the heart on a product to keep it here." />}</Page>;
}

export const NotFound = () => <Page title="Page not found"><Empty title="There’s nothing here" text="The link may be old or mistyped." to="/" action="Go to the home page" /></Page>;

export const Crash = () => (
  <main className="wrap grid min-h-dvh content-center justify-items-start gap-3">
    <h1 className="text-3xl">Something went wrong</h1>
    <p className="text-mute">Reload the page. Your cart is saved.</p>
    <button type="button" className="btn" onClick={() => location.reload()}>Reload</button>
  </main>
);
