import type { CategorySlug, Product } from './types';

export const categories: { slug: CategorySlug; name: string; art: string }[] = [
  { slug: 'electronics', name: 'Electronics', art: 'cam' },
  { slug: 'fashion', name: 'Fashion', art: 'tee' },
  { slug: 'home', name: 'Home', art: 'chair' },
  { slug: 'beauty', name: 'Beauty', art: 'perf' },
  { slug: 'sports', name: 'Sports', art: 'shoe' },
  { slug: 'gaming', name: 'Gaming', art: 'pad' },
  { slug: 'books', name: 'Books', art: 'book' },
];

const rs = (rupees: number) => rupees * 100;

export const products: Product[] = [
  { id: 'noise-max-pro', sku: 'EL-HP-01', name: 'Noise Max Pro', kind: 'Wireless headphones', category: 'electronics', price: rs(2999), compareAt: rs(4999), initialStock: 45, lowStockAt: 10, rating: 4.8, reviews: 1241, art: 'hp', description: 'Over-ear headphones with soft cushions and noise cancellation for travel, calls and long work days.', highlights: ['Active noise cancellation', 'Up to 40 hours of battery', 'Bluetooth 5.3', '1 year warranty'] },
  { id: 'fitwatch-pro', sku: 'EL-WT-01', name: 'FitWatch Pro', kind: 'Smart watch', category: 'electronics', price: rs(4499), compareAt: rs(7999), initialStock: 28, lowStockAt: 30, rating: 4.7, reviews: 3100, art: 'watch', description: 'A bright smart watch that tracks workouts, sleep and heart rate, with a week of battery.', highlights: ['Always-on display', 'Heart rate and sleep tracking', 'Water resistant to 50 m', '7 days of battery'] },
  { id: 'alpha-zv-camera', sku: 'EL-CM-01', name: 'Alpha ZV Camera', kind: 'Mirrorless camera', category: 'electronics', price: rs(54999), compareAt: rs(64999), initialStock: 12, lowStockAt: 15, rating: 4.9, reviews: 842, art: 'cam', description: 'A compact mirrorless camera for photos and 4K video, supplied with a versatile kit lens.', highlights: ['24 megapixel sensor', '4K video at 60 fps', 'Fast eye autofocus', 'Kit lens included'] },
  { id: 'airflow-running-shoes', sku: 'SP-SH-01', name: 'AirFlow Running Shoes', kind: 'Sports shoes', category: 'sports', price: rs(2199), compareAt: rs(3499), initialStock: 60, lowStockAt: 12, rating: 4.6, reviews: 2800, art: 'shoe', description: 'Light running shoes with a breathable upper and a springy sole for daily kilometres.', highlights: ['Breathable knit upper', 'Cushioned sole', '240 g per shoe', 'Reflective heel'] },
  { id: 'pulse-controller', sku: 'GM-PD-01', name: 'Pulse Controller', kind: 'Wireless gamepad', category: 'gaming', price: rs(2799), initialStock: 3, lowStockAt: 10, rating: 4.5, reviews: 610, art: 'pad', description: 'A wireless controller with precise sticks and textured grips for PC and mobile games.', highlights: ['Works with PC and Android', 'Adjustable vibration', '20 hours of battery', 'USB-C charging'] },
  { id: 'cotton-tee-sand', sku: 'FA-TE-01', name: 'Everyday Cotton Tee', kind: 'Regular fit, sand', category: 'fashion', price: rs(799), compareAt: rs(999), initialStock: 90, lowStockAt: 20, rating: 4.4, reviews: 1900, art: 'tee', description: 'A soft midweight cotton tee that keeps its shape wash after wash.', highlights: ['100% cotton', 'Regular fit', 'Pre-shrunk', 'Machine wash cold'] },
  { id: 'amber-parfum', sku: 'BE-PF-01', name: 'Amber Eau de Parfum', kind: '50 ml', category: 'beauty', price: rs(1299), initialStock: 34, lowStockAt: 8, rating: 4.6, reviews: 455, art: 'perf', description: 'A warm evening scent with amber, vanilla and a little orange peel.', highlights: ['50 ml glass bottle', 'Amber, vanilla, orange peel', 'Lasts 6 to 8 hours', 'Gift box included'] },
  { id: 'lounge-armchair', sku: 'HO-CH-01', name: 'Lounge Armchair', kind: 'Linen, beige', category: 'home', price: rs(8999), initialStock: 0, lowStockAt: 3, rating: 4.7, reviews: 128, art: 'chair', description: 'A deep linen armchair with solid wood legs, made for reading corners.', highlights: ['Linen cover', 'Solid wood legs', 'Removable seat cushion', 'Easy assembly'] },
  { id: 'design-classics', sku: 'BK-ST-01', name: 'Design Classics', kind: 'Set of 4 books', category: 'books', price: rs(1499), compareAt: rs(1999), initialStock: 22, lowStockAt: 6, rating: 4.8, reviews: 214, art: 'book', description: 'Four illustrated hardbacks on furniture, type, buildings and everyday objects.', highlights: ['4 hardback books', '960 pages in total', 'Colour illustrations', 'Slipcase included'] },
  { id: 'fitwatch-lite', sku: 'EL-WT-02', name: 'FitWatch Lite', kind: 'Fitness watch, steel', category: 'electronics', price: rs(2499), initialStock: 40, lowStockAt: 10, rating: 4.3, reviews: 980, art: 'watch-lite', description: 'The essentials from FitWatch Pro in a lighter case: steps, workouts and notifications.', highlights: ['14 workout modes', 'Call and message alerts', 'Water resistant to 30 m', '10 days of battery'] },
  { id: 'cotton-tee-indigo', sku: 'FA-TE-02', name: 'Indigo Cotton Tee', kind: 'Regular fit, indigo', category: 'fashion', price: rs(849), initialStock: 55, lowStockAt: 20, rating: 4.5, reviews: 720, art: 'tee-indigo', tint: 'hue-rotate(190deg) saturate(1.3) brightness(.7)', description: 'Our everyday tee, dyed a deep indigo that softens with wear.', highlights: ['100% cotton', 'Regular fit', 'Garment dyed', 'Wash separately at first'] },
  { id: 'fern-cologne', sku: 'BE-PF-02', name: 'Fern Eau de Cologne', kind: '50 ml', category: 'beauty', price: rs(999), compareAt: rs(1249), initialStock: 26, lowStockAt: 8, rating: 4.2, reviews: 190, art: 'perf-fern', tint: 'hue-rotate(75deg) saturate(.7)', description: 'A light daytime scent with fern, lime and cedar.', highlights: ['50 ml glass bottle', 'Fern, lime, cedar', 'Lasts 3 to 4 hours', 'Gift box included'] },
  { id: 'reading-chair-olive', sku: 'HO-CH-02', name: 'Olive Reading Chair', kind: 'Cotton, olive', category: 'home', price: rs(7499), compareAt: rs(8999), initialStock: 7, lowStockAt: 3, rating: 4.5, reviews: 86, art: 'chair-olive', tint: 'hue-rotate(45deg) saturate(1.1) brightness(.8)', description: 'A slightly narrower armchair in washable olive cotton for smaller rooms.', highlights: ['Washable cotton cover', 'Solid wood legs', '76 cm wide', 'Easy assembly'] },
];

export const productById = new Map(products.map((p) => [p.id, p]));
export const initialStock = () => Object.fromEntries(products.map((p) => [p.id, p.initialStock]));
