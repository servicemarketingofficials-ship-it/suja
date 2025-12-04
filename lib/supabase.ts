import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
});

export type Category = {
  id: string;
  slug: string;
  name_json: {
    fr: string;
    en: string;
    nl: string;
    ar: string;
  };
  sort_order: number;
  created_at: string;
};

export type Product = {
  id: string;
  category_id: string;
  slug: string;
  name_json: {
    fr: string;
    en: string;
    nl: string;
    ar: string;
  };
  description_json: {
    fr: string;
    en: string;
    nl: string;
    ar: string;
  };
  price: number;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  allergens: string[];
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_type: 'pickup' | 'delivery';
  location_url: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  maps_url: string | null;
  notes: string | null;
  subtotal: number;
  total: number;
  status: 'EN_ATTENTE' | 'EN_PREPARATION' | 'PRET_A_ENVOYER' | 'PRETE' | 'EN_LIVRAISON' | 'LIVREE' | 'ANNULEE';
  payment_status: 'PENDING' | 'PAID' | 'REFUNDED';
  payment_method: 'CASH' | 'CARD' | 'ONLINE';
  assigned_courier_id: string | null;
  whatsapp_sent: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  item_total: number;
  created_at: string;
};

export type User = {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: 'SUPERADMIN' | 'ADMIN' | 'CAISSE' | 'KITCHEN' | 'LIVREUR';
  is_active: boolean;
  whatsapp_number: string | null;
  created_at: string;
  updated_at: string;
};

export type StatusLog = {
  id: string;
  order_id: string;
  from_status: string | null;
  to_status: string;
  changed_by_user_id: string | null;
  note: string | null;
  created_at: string;
};

export type Courier = {
  id: string;
  user_id: string;
  whatsapp_number: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Delivery = {
  id: string;
  order_id: string;
  courier_id: string | null;
  assigned_at: string;
  started_at: string | null;
  delivered_at: string | null;
  proof_photo_url: string | null;
  amount_collected: number | null;
  notes: string | null;
  created_at: string;
};

export type Cancellation = {
  id: string;
  order_id: string;
  cancelled_by_user_id: string | null;
  reason_category: string;
  reason_detail: string | null;
  created_at: string;
};
