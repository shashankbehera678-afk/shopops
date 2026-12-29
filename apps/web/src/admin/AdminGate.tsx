import { lazy, Suspense, useState, type FormEvent } from 'react';
import { Errors, Field, Logo, useTitle } from '../components/ui';
import { checkAdmin, isAdmin, setAdmin } from '../lib/adminAuth';

const Dashboard = lazy(() => import('./Dashboard'));

function SignIn({ onDone }: { onDone: () => void }) {
  useTitle('Admin sign in');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!username.trim() || !password) return setError('Enter your username and password.');
    setBusy(true);
    try {
      if (await checkAdmin(username, password)) return onDone();
      setError('That username or password is wrong.');
      setPassword('');
    } catch {
      setError('Sign-in needs https or localhost in this browser.');
    }
    setBusy(false);
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-105">
        <div className="mb-6 flex items-center justify-center gap-2"><Logo light /><span className="text-[#d8cdc6]">Admin</span></div>
        <form noValidate onSubmit={submit} className="grid gap-4 rounded-3xl bg-white p-6 sm:p-8">
          <h1 className="text-2xl">Admin sign in</h1>
          <Errors list={error ? [error] : []} />
          <Field required label="Username" autoComplete="username" autoCapitalize="none" autoFocus value={username} onChange={(e) => { setUsername(e.target.value); setError(''); }} />
          <Field required label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
          <button type="submit" className="btn mt-1" aria-disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </main>
  );
}

export default function AdminGate() {
  const [open, setOpen] = useState(isAdmin);
  const change = (on: boolean) => { setAdmin(on); setOpen(on); };
  if (!open) return <SignIn onDone={() => change(true)} />;
  return <Suspense fallback={<p className="p-8">Loading dashboard…</p>}><Dashboard onSignOut={() => change(false)} /></Suspense>;
}
