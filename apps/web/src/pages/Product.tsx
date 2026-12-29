import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Art, Empty, Grid, Icon, Page, Price, Quantity, StockNote, WishButton, useTitle } from '../components/ui';
import { focusNext } from '../lib/a11y';
import { categories, productById, products } from '../lib/catalog';
import { useStore } from '../lib/store';

export default function ProductPage() {
  const { id = '' } = useParams();
  return <Details key={id} id={id} />;
}

function Details({ id }: { id: string }) {
  const product = productById.get(id);
  const { stock, cart, addToCart } = useStore();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const go = useNavigate();
  useTitle(product?.name ?? 'Product not found');
  if (!product) return <Page title="Product not found"><Empty title="This product isn’t here" text="It may have been removed from the store." /></Page>;

  const left = stock[id] ?? 0;
  const inCart = cart[id] ?? 0;
  const room = left - inCart;
  const chosen = Math.min(qty, Math.max(room, 1));
  const category = categories.find((c) => c.slug === product.category)!;
  const related = [...products.filter((p) => p.id !== id && p.category === product.category), ...products.filter((p) => p.category !== product.category)].slice(0, 4);

  return (
    <div className="wrap py-6">
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-2 text-sm text-mute">
        <Link to="/" className="py-2 hover:underline">Home</Link>/<Link to={`/shop?category=${category.slug}`} className="py-2 hover:underline">{category.name}</Link>/<span aria-current="page" className="text-ink">{product.name}</span>
      </nav>
      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <div className="relative grid place-items-center self-start overflow-hidden rounded-3xl bg-shell">
          <Art id={product.art} label={product.name} tint={product.tint} className={`w-full ${left === 0 ? 'opacity-45' : ''}`} />
          <div className="absolute right-3 top-3"><WishButton product={product} /></div>
        </div>
        <div className="flex flex-col items-start gap-4 md:py-6">
          <div><h1 className="text-3xl sm:text-[40px] sm:leading-tight">{product.name}</h1><p className="mt-1 text-lg text-mute">{product.kind}</p></div>
          <p className="text-[15px]"><span aria-hidden="true">★ </span>{product.rating} from {product.reviews.toLocaleString('en-IN')} sample ratings</p>
          <Price product={product} big />
          <p className="max-w-[58ch] text-[17px] leading-relaxed">{product.description}</p>
          <ul className="grid gap-1.5">{product.highlights.map((h) => <li key={h} className="flex items-center gap-2"><Icon name="check" size={19} />{h}</li>)}</ul>
          <p className="text-[15px]"><StockNote left={left} /><span className="text-mute"> SKU {product.sku}</span></p>
          {room > 0 ? (
            <div className="flex w-full flex-wrap items-center gap-3">
              <Quantity name={product.name} value={chosen} max={room} onChange={setQty} />
              <button type="button" className="btn flex-1 sm:flex-none sm:px-10" onClick={() => { if (addToCart(id, chosen)) { setAdded(true); setQty(1); if (chosen === room) focusNext('view-cart'); } }}>Add to cart</button>
              <button type="button" className="btn-line flex-1 sm:flex-none" onClick={() => { if (addToCart(id, chosen)) go('/cart'); }}>Buy now</button>
            </div>
          ) : left > 0 ? <p className="font-medium text-burnt">All remaining stock is in your cart.</p> : null}
          <p role="status" className="min-h-6">{added && <>Added. You have {inCart} in your cart. <Link id="view-cart" to="/cart" className="font-semibold text-burnt underline">View cart</Link></>}</p>
        </div>
      </div>
      <h2 className="mb-4 mt-12 text-[26px]">You may also like</h2>
      <Grid products={related} />
    </div>
  );
}
