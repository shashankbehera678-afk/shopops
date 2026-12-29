import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useStore } from '../lib/store';
import { Icon, Logo } from './ui';

function Search() {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const current = pathname === '/shop' ? (params.get('q') ?? '') : '';
  const [q, setQ] = useState(current);
  const go = useNavigate();
  useEffect(() => setQ(current), [current]);
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); go(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop'); }} className="order-2 flex min-w-0 basis-full items-center rounded-full border border-edge bg-shell pl-1.5 md:order-none md:flex-1 md:basis-0">
      <button type="submit" aria-label="Search" className="grid size-11 shrink-0 place-items-center"><Icon name="search" size={20} /></button>
      <input type="search" aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products" className="h-11 min-w-0 flex-1 rounded-full bg-transparent pr-4 text-base" />
    </form>
  );
}

const Count = ({ n }: { n: number }) => (n ? <span className="absolute right-0 top-0 min-w-5 rounded-full bg-orange px-1 text-center text-[13px] font-bold leading-5">{n}</span> : null);

export default function Layout() {
  const { cart, wishlist, user } = useStore();
  const { pathname, hash } = useLocation();
  const last = useRef(pathname);
  const items = Object.values(cart).reduce((a, b) => a + b, 0);
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a cleanup function.
    const section = hash ? document.getElementById(hash.slice(1)) : null;
    if (!section) scrollTo({ top: 0, behavior: 'instant' });
    if (last.current === pathname) return;
    last.current = pathname;
    // A new page: start keyboard and screen reader users at its heading.
    const start = section ?? document.querySelector<HTMLElement>('#main h1');
    if (!start) return;
    start.tabIndex = -1;
    start.focus({ preventScroll: true });
    // Only a change of page counts, not a change of hash on the same page.
  }, [pathname]);

  const nav = ({ isActive }: { isActive: boolean }) => `flex min-h-11 shrink-0 items-center hover:underline ${isActive ? 'font-bold' : 'font-medium'}`;
  const icon = 'relative grid size-11 place-items-center';
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <header className="wrap flex flex-wrap items-center gap-x-7 gap-y-2 py-3">
        <Link to="/" aria-label="ShopOps home"><Logo /></Link>
        <nav aria-label="Main" className="order-3 -m-1.5 flex w-full gap-6 overflow-x-auto p-1.5 md:order-none md:w-auto">
          <NavLink to="/" end className={nav}>Home</NavLink>
          <NavLink to="/shop" className={nav}>Shop</NavLink>
          <Link to="/#categories" className={nav({ isActive: false })}>Categories</Link>
          <NavLink to="/offers" className={nav}>Offers</NavLink>
        </nav>
        <Search />
        <div className="ml-auto flex items-center gap-1">
          <Link to="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved`} className={icon}><Icon name="heart" size={25} /><Count n={wishlist.length} /></Link>
          <Link to="/cart" aria-label={`Cart, ${items} items`} className={icon}><Icon name="cart" size={25} /><Count n={items} /></Link>
          <Link to={user ? '/account' : '/login'} aria-label={user ? 'Your account' : 'Sign in'} className={icon}>
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-ink text-sm font-bold text-white">{user ? user.name.slice(0, 1).toUpperCase() : <Icon name="user" size={20} />}</span>
          </Link>
        </div>
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="mt-10 bg-shell">
        <div className="wrap grid grid-cols-2 gap-6 pb-4 pt-9 md:grid-cols-3">
          <div><strong className="text-xl font-extrabold tracking-tighter">ShopOps</strong><p className="mt-1 text-[15px] text-mute">Tech, fashion and home in one place.</p></div>
          {([['Shop', [['All products', '/shop'], ['Offers', '/offers'], ['Wishlist', '/wishlist']]], ['Your account', [['Profile', '/account'], ['My orders', '/orders'], ['Cart', '/cart']]]] as const).map(([title, links]) => (
            <nav key={title} aria-label={title} className="flex flex-col">
              <strong className="font-semibold">{title}</strong>
              {links.map(([label, to]) => <Link key={to} to={to} className="py-1.5 text-[15px] text-mute hover:underline">{label}</Link>)}
            </nav>
          ))}
        </div>
        <p className="wrap pb-7 text-sm text-mute">Demo store with sample products, prices and ratings. Payments are simulated.</p>
      </footer>
    </div>
  );
}
