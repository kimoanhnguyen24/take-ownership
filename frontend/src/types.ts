export type CategorySlug = 'laptop' | 'dien-thoai' | 'may-tinh-bang' | 'phu-kien';
export type GradeCode = 'A' | 'B' | 'C' | 'Parts';
export type OrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled';

export interface Product {
  id: string;
  name: string;
  category: CategorySlug;
  grade: GradeCode;
  battery: number | null;
  price: number;
  stock: number;
  image: string | null;
  description: string;
}

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
}

export interface GradeMeta {
  code: GradeCode;
  name: string;
}

export interface MetaResponse {
  categories: CategoryMeta[];
  grades: GradeMeta[];
  images: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  items: OrderItem[];
}

export interface AdminOverview {
  revenue: number;
  order_count: number;
  low_stock_products: Product[];
}
