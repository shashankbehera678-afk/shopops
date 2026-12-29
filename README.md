# ShopOps

A demo e-commerce store and admin dashboard, built to grow into a DevOps practice project.

Live demo: https://shashankbehera678-afk.github.io/shopops/

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173 for the store and http://localhost:5173/admin for the dashboard. The store does not link to it; the admin signs in there with a separate username and password.

| Command | What it does |
|---|---|
| `npm test` | Tests pricing, coupons, stock, order status and dashboard figures |
| `npm run typecheck` | Checks types |
| `npm run build` | Type checks, then builds to `apps/web/dist` |

## Where things are

- `apps/web/src/lib`: catalogue, pricing and stock rules, store state, sample orders
- `apps/web/src/pages`: customer screens
- `apps/web/src/admin`: dashboard

## Limits until the backend exists (Milestone 2)

- Data lives in one browser's local storage. Clear site data to reset the store.
- Sign-in is a demo: any email works and passwords are neither checked nor saved.
- `/admin` has its own sign-in, but the check runs in the browser and can be bypassed. It only guards sample data in the visitor's own browser; a real shop needs the backend to check it.
- Payments are simulated.

## Product photos

Save a square WebP as `apps/web/src/assets/products/<art>.webp`, where `<art>` is the product's `art` value in `lib/catalog.ts`. The store picks it up automatically. Until a photo exists, that product shows a drawing.

Category photos work the same way: `apps/web/src/assets/categories/<slug>.webp`, plus `all.webp` for the All tile.
