import { useSearchParams } from 'react-router';
import { Empty, Grid, Page } from '../components/ui';
import { categories, products } from '../lib/catalog';
import { money } from '../lib/pricing';
import { useStore } from '../lib/store';
import { OfferBanner } from './Home';

const sorts = { popular: 'Popular', 'price-low': 'Price, low to high', 'price-high': 'Price, high to low', rating: 'Highest rated' };
const caps = [1000, 2500, 5000, 10000];

export default function Shop({ onlyOffers = false }: { onlyOffers?: boolean }) {
  const [params, setParams] = useSearchParams();
  const { stock } = useStore();
  const q = params.get('q')?.trim() ?? '';
  const category = params.get('category') ?? '';
  const cap = Number(params.get('max')) || 0;
  const rating = Number(params.get('rating')) || 0;
  const inStock = params.get('stock') === '1';
  const sort = params.get('sort') ?? 'popular';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = products.filter((p) => {
    const text = `${p.name} ${p.kind} ${p.category} ${p.description}`.toLowerCase();
    return (!onlyOffers || p.compareAt) && words.every((w) => text.includes(w));
  });
  const shown = matches.filter((p) => (!category || p.category === category) && (!cap || p.price <= cap * 100) && p.rating >= rating && (!inStock || (stock[p.id] ?? 0) > 0));
  shown.sort((a, b) => (sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'rating' ? b.rating - a.rating : b.reviews - a.reviews));

  const name = categories.find((c) => c.slug === category)?.name;
  const title = q ? `Results for “${q}”` : onlyOffers ? 'Offers' : (name ?? 'All products');
  const filtered = category || cap || rating || inStock;
  const radio = 'flex min-h-9 cursor-pointer items-center gap-2.5';
  const box = 'size-4.5 accent-ink';

  return (
    <Page title={title}>
      {onlyOffers && <div className="mb-8"><OfferBanner /></div>}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <details className="group rounded-2xl border border-line p-4 lg:w-60 lg:shrink-0" open={matchMedia('(min-width: 1024px)').matches}>
          <summary className="min-h-8 text-lg font-bold">Filters</summary>
          <div className="mt-3 grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
            <fieldset>
              <legend className="mb-1 font-semibold">Category</legend>
              {[{ slug: '', name: 'All' }, ...categories].map((c) => (
                <label key={c.slug} className={radio}>
                  <input type="radio" name="category" className={box} checked={category === c.slug} onChange={() => set('category', c.slug)} />
                  <span>{c.name}</span>
                  <span className="ml-auto text-sm text-mute">{c.slug ? matches.filter((p) => p.category === c.slug).length : matches.length}</span>
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend className="mb-1 font-semibold">Price</legend>
              {[0, ...caps].map((c) => <label key={c} className={radio}><input type="radio" name="price" className={box} checked={cap === c} onChange={() => set('max', c ? String(c) : '')} />{c ? `Up to ${money(c * 100)}` : 'Any price'}</label>)}
            </fieldset>
            <div className="grid content-start gap-5">
              <fieldset>
                <legend className="mb-1 font-semibold">Rating</legend>
                {[0, 4.5, 4.7].map((r) => <label key={r} className={radio}><input type="radio" name="rating" className={box} checked={rating === r} onChange={() => set('rating', r ? String(r) : '')} />{r ? `★ ${r} and up` : 'Any rating'}</label>)}
              </fieldset>
              <label className={`${radio} font-semibold`}><input type="checkbox" className={box} checked={inStock} onChange={(e) => set('stock', e.target.checked ? '1' : '')} />In stock only</label>
            </div>
          </div>
        </details>
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-mute">{shown.length} {shown.length === 1 ? 'product' : 'products'}</p>
            <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-sm">Sort by
              <select value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)} className="h-11 min-w-0 max-w-full rounded-xl border border-edge bg-white px-3 text-base">
                {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
          {shown.length ? <Grid products={shown} heading="h2" /> : (
            <div className="grid gap-4">
              <Empty title="No products found" text={filtered ? 'Try removing a filter or two.' : 'Check the spelling or try a simpler word.'} to={onlyOffers ? '/offers' : '/shop'} action="Clear search and filters" />
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
