/** All money is stored as whole paise, so sums never suffer decimal rounding errors. */
export type Paise = number;

export type CategorySlug = 'electronics' | 'fashion' | 'home' | 'beauty' | 'sports' | 'gaming' | 'books';

export interface Product {
  id: string;
  sku: string;
  name: string;
  kind: string;
  category: CategorySlug;
  price: Paise;
  compareAt?: Paise;
  initialStock: number;
  lowStockAt: number;
  rating: number;
  reviews: number;
  art: string;
  /** CSS filter used to show a colour variant of the same drawing. */
  tint?: string;
  description: string;
  highlights: string[];
}

export type OrderStatus = 'Placed' | 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface Address {
  id: string;
  recipient: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pin: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPrice: Paise;
  qty: number;
}

export interface Order {
  id: string;
  email: string;
  customer: string;
  address?: Address;
  items: OrderItem[];
  subtotal: Paise;
  discount: Paise;
  coupon?: string;
  shipping: Paise;
  total: Paise;
  status: OrderStatus;
  history: { status: OrderStatus; at: number }[];
  /** True for generated demo orders. */
  sample?: boolean;
}

export type Cart = Record<string, number>;
export type Stock = Record<string, number>;
