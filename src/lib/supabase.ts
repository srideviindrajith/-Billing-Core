import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Type definitions for our database tables
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  company_name: string | null;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  user_id: string;
  customer_code: string;
  company_name: string | null;
  contact_name: string;
  email: string;
  phone: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  billing_email: string | null;
  notes: string | null;
  status: 'active' | 'inactive' | 'churned';
  logo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  user_id: string;
  product_code: string;
  name: string;
  description: string | null;
  category: string | null;
  icon: string | null;
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: string;
  product_id: string;
  plan_code: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  interval: 'month' | 'year' | 'one_time';
  interval_count: number;
  trial_period_days: number | null;
  features: Json;
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
  product?: Product;
}

export interface Subscription {
  id: string;
  user_id: string;
  customer_id: string;
  plan_id: string;
  subscription_code: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'paused' | 'expired';
  current_period_start: string;
  current_period_end: string | null;
  trial_start: string | null;
  trial_end: string | null;
  canceled_at: string | null;
  discount_id: string | null;
  tax_rate_id: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  plan?: Plan;
}

export interface TaxRate {
  id: string;
  user_id: string;
  name: string;
  rate: number;
  country: string | null;
  state: string | null;
  tax_type: 'sales' | 'vat' | 'gst' | 'hst';
  is_inclusive: boolean;
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface Discount {
  id: string;
  user_id: string;
  code: string;
  name: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  value_cents: number | null;
  percentage: number | null;
  max_redemptions: number | null;
  redemption_count: number;
  valid_from: string;
  valid_until: string | null;
  applies_to: 'all' | 'products' | 'plans';
  status: 'active' | 'expired' | 'disabled';
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  user_id: string;
  customer_id: string;
  subscription_id: string | null;
  invoice_number: string;
  status: 'draft' | 'sent' | 'paid' | 'void' | 'uncollectible';
  issue_date: string;
  due_date: string;
  subtotal_cents: number;
  tax_cents: number;
  discount_cents: number;
  total_cents: number;
  currency: string;
  discount_id: string | null;
  tax_rate_id: string | null;
  notes: string | null;
  metadata: Json;
  paid_at: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  items?: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price_cents: number;
  amount_cents: number;
  tax_rate: number;
  metadata: Json;
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  invoice_id: string | null;
  customer_id: string;
  payment_code: string;
  amount_cents: number;
  currency: string;
  payment_method: 'card' | 'bank_transfer' | 'check' | 'cash' | 'other';
  payment_method_details: Json;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  processed_at: string | null;
  failed_at: string | null;
  refunded_at: string | null;
  gateway: string | null;
  gateway_transaction_id: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  invoice?: Invoice;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_values: Json | null;
  new_values: Json | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Json;
  created_at: string;
}

export interface TeamMember {
  id: string;
  user_id: string;
  team_member_user_id: string | null;
  email: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  invited_by: string | null;
  invited_at: string;
  accepted_at: string | null;
  status: 'pending' | 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface ApiKey {
  id: string;
  user_id: string;
  name: string;
  key_prefix: string;
  key_hash: string;
  permissions: Json;
  last_used_at: string | null;
  expires_at: string | null;
  status: 'active' | 'revoked';
  created_at: string;
  updated_at: string;
}

// Database type mapping
export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Omit<Profile, 'id' | 'created_at' | 'updated_at'> };
      customers: { Row: Customer; Insert: Omit<Customer, 'id' | 'customer_code' | 'created_at' | 'updated_at'> };
      products: { Row: Product; Insert: Omit<Product, 'id' | 'product_code' | 'created_at' | 'updated_at'> };
      plans: { Row: Plan; Insert: Omit<Plan, 'id' | 'plan_code' | 'created_at' | 'updated_at'> };
      subscriptions: { Row: Subscription; Insert: Omit<Subscription, 'id' | 'subscription_code' | 'created_at' | 'updated_at'> };
      tax_rates: { Row: TaxRate; Insert: Omit<TaxRate, 'id' | 'created_at' | 'updated_at'> };
      discounts: { Row: Discount; Insert: Omit<Discount, 'id' | 'created_at' | 'updated_at'> };
      invoices: { Row: Invoice; Insert: Omit<Invoice, 'id' | 'invoice_number' | 'created_at' | 'updated_at'> };
      invoice_items: { Row: InvoiceItem; Insert: Omit<InvoiceItem, 'id' | 'created_at'> };
      payments: { Row: Payment; Insert: Omit<Payment, 'id' | 'payment_code' | 'created_at' | 'updated_at'> };
      audit_logs: { Row: AuditLog; Insert: Omit<AuditLog, 'id' | 'created_at'> };
      team_members: { Row: TeamMember; Insert: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'> };
      api_keys: { Row: ApiKey; Insert: Omit<ApiKey, 'id' | 'created_at' | 'updated_at'> };
    };
  };
}
