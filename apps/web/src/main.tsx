import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import Layout from './components/Layout';
import { Sprite } from './components/ui';
import './index.css';
import { StoreProvider } from './lib/store';
import { Account, Auth, Crash, NotFound, Wishlist } from './pages/Account';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import { OrderPage, Orders } from './pages/Orders';
import Product from './pages/Product';
import Shop from './pages/Shop';

const Admin = lazy(() => import('./admin/AdminGate'));

const router = createBrowserRouter([
  { path: '/admin', errorElement: <Crash />, element: <Suspense fallback={<p className="p-8">Loading…</p>}><Admin /></Suspense> },
  {
    element: <Layout />,
    errorElement: <Crash />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/shop', element: <Shop /> },
      { path: '/offers', element: <Shop onlyOffers /> },
      { path: '/product/:id', element: <Product /> },
      { path: '/cart', element: <Cart /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/orders', element: <Orders /> },
      { path: '/orders/:id', element: <OrderPage /> },
      { path: '/wishlist', element: <Wishlist /> },
      { path: '/account', element: <Account /> },
      { path: '/login', element: <Auth key="login" mode="login" /> },
      { path: '/register', element: <Auth key="register" mode="register" /> },
      { path: '/forgot', element: <Auth key="forgot" mode="forgot" /> },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <Sprite />
      <div id="announcer" role="status" className="sr-only" />
      <RouterProvider router={router} />
    </StoreProvider>
  </StrictMode>,
);
