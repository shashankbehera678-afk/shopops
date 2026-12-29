import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import hero from '../assets/hero.webp';
import { Art, Grid, Icon, useTitle, type IconName } from '../components/ui';
import { categories, products } from '../lib/catalog';
import { money, offers, FREE_DELIVERY_FROM } from '../lib/pricing';

const categoryPhotos = import.meta.glob<string>('../assets/categories/*.webp', { eager: true, import: 'default' });

const promises: [IconName, string, string][] = [
  ['truck', 'Free delivery', `On orders of ${money(FREE_DELIVERY_FROM)} or more`],
  ['shield', 'Demo payments', 'No card details needed'],
  ['returns', 'Easy cancelling', 'Any time before shipping'],
  ['pin', 'Order tracking', 'Follow every step'],
];

export function OfferBanner() {
  const offer = offers[0]!;
  return (
    <div className="flex flex-wrap items-center gap-x-8 rounded-[22px] bg-ink px-6 py-2 text-white sm:px-12">
      <div className="flex flex-[1_1_290px] flex-col items-start gap-3 py-7">
        <h2 className="text-[34px] leading-tight">{offer.percent}% off your order</h2>
        <p className="text-[#ddd3cc]">When you spend {money(offer.minimum)} or more, until {new Date(offer.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
        <p className="rounded-xl bg-orange px-4 py-2 font-bold text-ink">Use code {offer.code} in your cart</p>
      </div>
      <div aria-hidden="true" className="flex flex-[1_1_260px] justify-center gap-2"><Art id="hp" className="w-[46%] max-w-47 rounded-2xl" /><Art id="cam" className="w-[46%] max-w-47 rounded-2xl" /></div>
    </div>
  );
}

export default function Home() {
  useTitle('Home');
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  return (
    <>
      <section className="relative overflow-hidden bg-[#f6ebe3]">
        <div className="wrap relative z-10 flex flex-col items-start gap-4 pb-7 pt-10 lg:h-[clamp(420px,38vw,680px)] lg:justify-center lg:py-0">
          <p className="font-semibold">New season</p>
          <h1 className="max-w-[9.5em] text-[clamp(38px,4vw,56px)] leading-[1.06] tracking-[-0.035em]">Modern tech for everyday life</h1>
          <p className="max-w-[30ch] text-lg text-[#40362f]">Discover the latest gadgets, accessories and more at great prices.</p>
          <Link to="/shop" className="btn mt-1 min-h-13 px-7 text-[17px]">Shop now <Icon name="arrow" size={20} /></Link>
        </div>
        <img src={hero} width={1774} height={887} fetchPriority="high" alt="Black wireless headphones, a smart watch and a camera on stone plinths" className="aspect-[4/3] w-full object-cover object-[62%_50%] sm:aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full lg:object-[50%_60%]" />
      </section>
      <section aria-label="Shopping with us" className="bg-shell">
        <div className="wrap grid gap-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(([icon, title, text]) => (
            <div key={title} className="flex items-center gap-3.5"><Icon name={icon} size={30} /><div><strong className="block font-semibold">{title}</strong><span className="text-sm text-mute">{text}</span></div></div>
          ))}
        </div>
      </section>
      <section id="categories" className="wrap pt-10">
        <h2 className="mb-4 text-[26px]">Shop by category</h2>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5 lg:grid-cols-8">
          {[...categories.map((c) => ({ ...c, to: `/shop?category=${c.slug}` })), { slug: 'all', name: 'All', to: '/shop' }].map((c) => (
            <Link key={c.slug} to={c.to} className="flex flex-col items-center gap-1 rounded-2xl bg-shell overflow-hidden pb-3 text-[13px] font-semibold hover:bg-beige sm:text-[15px]">
              <img src={categoryPhotos[`../assets/categories/${c.slug}.webp`]} alt="" width={320} height={320} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
              {c.name}
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap pt-11">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-[26px]">Trending now</h2><Link to="/shop" className="link">View all</Link></div>
        <Grid products={products.slice(0, 8)} />
      </section>
      <section aria-label="Offer" className="wrap pt-12"><OfferBanner /></section>
    </>
  );
}
