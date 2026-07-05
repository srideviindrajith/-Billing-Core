// Typescript database definitions and mock implementation of Supabase client using localStorage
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

// Event system to alert components on mutations
type TableChangeListener = (table: string) => void;
const tableListeners = new Set<TableChangeListener>();

export const subscribeToTable = (listener: TableChangeListener) => {
  tableListeners.add(listener);
  return () => {
    tableListeners.delete(listener);
  };
};

const notifyTableChange = (table: string) => {
  tableListeners.forEach((l) => l(table));
};

// Seed Data helper
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001';

const getSeedDataForTable = (tableName: string): any[] => {
  switch (tableName) {
    case 'profiles':
      return [
        {
          id: 'prof_1',
          user_id: DEMO_USER_ID,
          full_name: 'Demo User',
          avatar_url: null,
          company_name: 'Phoenix Billing Inc',
          role: 'owner',
          created_at: '2026-06-01T00:00:00.000Z',
          updated_at: '2026-06-01T00:00:00.000Z',
        },
      ];
    case 'customers':
      return [
        {
          id: 'cus_1',
          user_id: DEMO_USER_ID,
          customer_code: 'CUS-20260601-001',
          company_name: 'Acme Corporation',
          contact_name: 'John Doe',
          email: 'billing@acme.com',
          phone: '+1 (555) 0199',
          address_line1: '123 Business Rd',
          address_line2: 'Suite 500',
          city: 'San Francisco',
          state: 'CA',
          postal_code: '94105',
          country: 'US',
          billing_email: 'invoices@acme.com',
          notes: 'Enterprise account',
          status: 'active',
          logo_url: null,
          created_at: '2026-06-01T12:00:00.000Z',
          updated_at: '2026-06-01T12:00:00.000Z',
        },
        {
          id: 'cus_2',
          user_id: DEMO_USER_ID,
          customer_code: 'CUS-20260615-002',
          company_name: 'TechStart Inc',
          contact_name: 'Jane Smith',
          email: 'jane@techstart.io',
          phone: '+1 (555) 0188',
          address_line1: '456 Innovation Way',
          address_line2: null,
          city: 'Boston',
          state: 'MA',
          postal_code: '02108',
          country: 'US',
          billing_email: null,
          notes: null,
          status: 'active',
          logo_url: null,
          created_at: '2026-06-15T09:30:00.000Z',
          updated_at: '2026-06-15T09:30:00.000Z',
        },
        {
          id: 'cus_3',
          user_id: DEMO_USER_ID,
          customer_code: 'CUS-20260620-003',
          company_name: 'Startup Labs',
          contact_name: 'Bob Johnson',
          email: 'bob@startuplabs.co',
          phone: null,
          address_line1: '789 Hub St',
          address_line2: null,
          city: 'Austin',
          state: 'TX',
          postal_code: '78701',
          country: 'US',
          billing_email: 'ap@startuplabs.co',
          notes: null,
          status: 'inactive',
          logo_url: null,
          created_at: '2026-06-20T15:45:00.000Z',
          updated_at: '2026-06-20T15:45:00.000Z',
        },
      ];
    case 'products':
      return [
        {
          id: 'prod_1',
          user_id: DEMO_USER_ID,
          product_code: 'PRD-CLOUDSVC',
          name: 'Cloud SaaS Platform',
          description: 'Enterprise cloud platform access',
          category: 'SaaS',
          icon: 'Zap',
          status: 'active',
          created_at: '2026-06-01T10:00:00.000Z',
          updated_at: '2026-06-01T10:00:00.000Z',
        },
        {
          id: 'prod_2',
          user_id: DEMO_USER_ID,
          product_code: 'PRD-SUPPORT',
          name: 'Priority Support Add-on',
          description: '24/7 priority customer support',
          category: 'Support',
          icon: 'Shield',
          status: 'active',
          created_at: '2026-06-01T10:15:00.000Z',
          updated_at: '2026-06-01T10:15:00.000Z',
        },
      ];
    case 'plans':
      return [
        {
          id: 'plan_1',
          product_id: 'prod_1',
          plan_code: 'PLN-STARTER',
          name: 'Starter Plan',
          description: 'Up to 5 team members',
          price_cents: 4900,
          currency: 'USD',
          interval: 'month',
          interval_count: 1,
          trial_period_days: 14,
          features: ['5 Users', 'Basic Analytics', 'Community Support'],
          status: 'active',
          created_at: '2026-06-01T10:05:00.000Z',
          updated_at: '2026-06-01T10:05:00.000Z',
        },
        {
          id: 'plan_2',
          product_id: 'prod_1',
          plan_code: 'PLN-GROWTH',
          name: 'Growth Plan',
          description: 'Unlocks advanced features',
          price_cents: 9900,
          currency: 'USD',
          interval: 'month',
          interval_count: 1,
          trial_period_days: 14,
          features: ['Unlimited Users', 'Advanced Analytics', 'Email Support', 'API Access'],
          status: 'active',
          created_at: '2026-06-01T10:10:00.000Z',
          updated_at: '2026-06-01T10:10:00.000Z',
        },
        {
          id: 'plan_3',
          product_id: 'prod_2',
          plan_code: 'PLN-PRIORITY',
          name: 'Priority Support Monthly',
          description: '24/7 SLA support',
          price_cents: 2900,
          currency: 'USD',
          interval: 'month',
          interval_count: 1,
          trial_period_days: null,
          features: ['24/7 Chat & Phone', '1-hour SLA Response'],
          status: 'active',
          created_at: '2026-06-01T10:20:00.000Z',
          updated_at: '2026-06-01T10:20:00.000Z',
        },
      ];
    case 'subscriptions':
      return [
        {
          id: 'sub_1',
          user_id: DEMO_USER_ID,
          customer_id: 'cus_1',
          plan_id: 'plan_2',
          subscription_code: 'SUB-20260601-001',
          status: 'active',
          current_period_start: '2026-06-01T12:00:00.000Z',
          current_period_end: '2026-08-01T12:00:00.000Z',
          trial_start: null,
          trial_end: null,
          canceled_at: null,
          discount_id: null,
          tax_rate_id: null,
          metadata: {},
          created_at: '2026-06-01T12:00:00.000Z',
          updated_at: '2026-06-01T12:00:00.000Z',
        },
        {
          id: 'sub_2',
          user_id: DEMO_USER_ID,
          customer_id: 'cus_2',
          plan_id: 'plan_1',
          subscription_code: 'SUB-20260615-002',
          status: 'trialing',
          current_period_start: '2026-06-15T09:30:00.000Z',
          current_period_end: '2026-07-15T09:30:00.000Z',
          trial_start: '2026-06-15T09:30:00.000Z',
          trial_end: '2026-06-29T09:30:00.000Z',
          canceled_at: null,
          discount_id: null,
          tax_rate_id: null,
          metadata: {},
          created_at: '2026-06-15T09:30:00.000Z',
          updated_at: '2026-06-15T09:30:00.000Z',
        },
      ];
    case 'tax_rates':
      return [
        {
          id: 'tax_1',
          user_id: DEMO_USER_ID,
          name: 'Standard US Sales Tax',
          rate: 0.0825,
          country: 'US',
          state: 'TX',
          tax_type: 'sales',
          is_inclusive: false,
          status: 'active',
          created_at: '2026-06-01T10:30:00.000Z',
          updated_at: '2026-06-01T10:30:00.000Z',
        },
      ];
    case 'discounts':
      return [
        {
          id: 'disc_1',
          user_id: DEMO_USER_ID,
          code: 'SUMMER20',
          name: 'Summer Discount 20%',
          description: '20% off for summer season',
          discount_type: 'percentage',
          value_cents: null,
          percentage: 20,
          max_redemptions: 100,
          redemption_count: 5,
          valid_from: '2026-06-01T00:00:00.000Z',
          valid_until: '2026-09-01T00:00:00.000Z',
          applies_to: 'all',
          status: 'active',
          created_at: '2026-06-01T10:40:00.000Z',
          updated_at: '2026-06-01T10:40:00.000Z',
        },
      ];
    case 'invoices':
      return [
        {
          id: 'inv_1',
          user_id: DEMO_USER_ID,
          customer_id: 'cus_1',
          subscription_id: 'sub_1',
          invoice_number: 'INV-20260601-0001',
          status: 'paid',
          issue_date: '2026-06-01',
          due_date: '2026-07-01',
          subtotal_cents: 9900,
          tax_cents: 0,
          discount_cents: 0,
          total_cents: 9900,
          currency: 'USD',
          discount_id: null,
          tax_rate_id: null,
          notes: 'Thank you for your business!',
          metadata: {},
          paid_at: '2026-06-01T12:05:00.000Z',
          sent_at: '2026-06-01T12:00:00.000Z',
          created_at: '2026-06-01T12:00:00.000Z',
          updated_at: '2026-06-01T12:05:00.000Z',
        },
        {
          id: 'inv_2',
          user_id: DEMO_USER_ID,
          customer_id: 'cus_1',
          subscription_id: 'sub_1',
          invoice_number: 'INV-20260701-0002',
          status: 'sent',
          issue_date: '2026-07-01',
          due_date: '2026-08-01',
          subtotal_cents: 9900,
          tax_cents: 0,
          discount_cents: 0,
          total_cents: 9900,
          currency: 'USD',
          discount_id: null,
          tax_rate_id: null,
          notes: 'Automatic renewal invoice',
          metadata: {},
          paid_at: null,
          sent_at: '2026-07-01T00:00:00.000Z',
          created_at: '2026-07-01T00:00:00.000Z',
          updated_at: '2026-07-01T00:00:00.000Z',
        },
      ];
    case 'invoice_items':
      return [
        {
          id: 'item_1',
          invoice_id: 'inv_1',
          description: 'Growth Plan - June 2026',
          quantity: 1,
          unit_price_cents: 9900,
          amount_cents: 9900,
          tax_rate: 0,
          metadata: {},
          created_at: '2026-06-01T12:00:00.000Z',
        },
        {
          id: 'item_2',
          invoice_id: 'inv_2',
          description: 'Growth Plan - July 2026',
          quantity: 1,
          unit_price_cents: 9900,
          amount_cents: 9900,
          tax_rate: 0,
          metadata: {},
          created_at: '2026-07-01T00:00:00.000Z',
        },
      ];
    case 'payments':
      return [
        {
          id: 'pay_1',
          user_id: DEMO_USER_ID,
          invoice_id: 'inv_1',
          customer_id: 'cus_1',
          payment_code: 'PAY-20260601-0001',
          amount_cents: 9900,
          currency: 'USD',
          payment_method: 'card',
          payment_method_details: { brand: 'visa', last4: '4242' },
          status: 'succeeded',
          processed_at: '2026-06-01T12:05:00.000Z',
          failed_at: null,
          refunded_at: null,
          gateway: 'stripe',
          gateway_transaction_id: 'ch_3Mv9x8LkdIwHu7ix1gqK',
          metadata: {},
          created_at: '2026-06-01T12:05:00.000Z',
          updated_at: '2026-06-01T12:05:00.000Z',
        },
      ];
    case 'team_members':
      return [
        {
          id: 'team_1',
          user_id: DEMO_USER_ID,
          team_member_user_id: DEMO_USER_ID,
          email: 'demo@phoenixbilling.com',
          role: 'owner',
          invited_by: null,
          invited_at: '2026-06-01T00:00:00.000Z',
          accepted_at: '2026-06-01T00:00:00.000Z',
          status: 'active',
          created_at: '2026-06-01T00:00:00.000Z',
          updated_at: '2026-06-01T00:00:00.000Z',
        },
      ];
    case 'api_keys':
      return [
        {
          id: 'key_1',
          user_id: DEMO_USER_ID,
          name: 'Production API Key',
          key_prefix: 'ph_live_',
          key_hash: '************************************',
          permissions: { read: true, write: true },
          last_used_at: '2026-07-05T10:00:00.000Z',
          expires_at: null,
          status: 'active',
          created_at: '2026-06-01T11:00:00.000Z',
          updated_at: '2026-06-01T11:00:00.000Z',
        },
      ];
    case 'audit_logs':
      return [
        {
          id: 'log_1',
          user_id: DEMO_USER_ID,
          action: 'create_subscription',
          entity_type: 'subscriptions',
          entity_id: 'sub_1',
          old_values: null,
          new_values: { id: 'sub_1', status: 'active' },
          ip_address: '127.0.0.1',
          user_agent: 'Mozilla/5.0...',
          metadata: {},
          created_at: '2026-06-01T12:00:00.000Z',
        },
      ];
    default:
      return [];
  }
};

const getLocalStorageTable = (tableName: string): any[] => {
  const key = `pb_mock_db_${tableName}`;
  const data = localStorage.getItem(key);
  if (!data) {
    const seeded = getSeedDataForTable(tableName);
    localStorage.setItem(key, JSON.stringify(seeded));
    return seeded;
  }
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const setLocalStorageTable = (tableName: string, data: any[]) => {
  const key = `pb_mock_db_${tableName}`;
  localStorage.setItem(key, JSON.stringify(data));
  notifyTableChange(tableName);
};

// System audit logger
const logAuditAction = (
  action: string,
  entityType: string,
  entityId: string | null,
  oldValues: any,
  newValues: any
) => {
  const logs = getLocalStorageTable('audit_logs');
  const newLog: AuditLog = {
    id: crypto.randomUUID(),
    user_id: DEMO_USER_ID,
    action: `${action}_${entityType.slice(0, -1)}`,
    entity_type: entityType,
    entity_id: entityId,
    old_values: oldValues,
    new_values: newValues,
    ip_address: '127.0.0.1',
    user_agent: navigator.userAgent,
    metadata: {},
    created_at: new Date().toISOString(),
  };
  logs.unshift(newLog);
  setLocalStorageTable('audit_logs', logs);
};

// Mock Query Builder with thenable Promise interface and lazy execution
class MockQueryBuilder {
  private tableName: string;
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private insertValues: any = null;
  private updateValues: any = null;
  private filters: ((item: any) => boolean)[] = [];
  private orderCol: string | null = null;
  private orderAsc = true;
  private rangeStart: number | null = null;
  private rangeEnd: number | null = null;
  private isHead = false;
  private isSingle = false;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  select(_columns = '*', options?: { count?: string; head?: boolean }) {
    this.op = 'select';
    if (options?.head) this.isHead = true;
    return this;
  }

  insert(values: any | any[]) {
    this.op = 'insert';
    this.insertValues = values;
    return this;
  }

  update(values: any) {
    this.op = 'update';
    this.updateValues = values;
    return this;
  }

  delete() {
    this.op = 'delete';
    return this;
  }

  eq(column: string, value: any) {
    this.filters.push((item) => item[column] === value);
    return this;
  }

  neq(column: string, value: any) {
    this.filters.push((item) => item[column] !== value);
    return this;
  }

  gt(column: string, value: any) {
    this.filters.push((item) => item[column] > value);
    return this;
  }

  gte(column: string, value: any) {
    this.filters.push((item) => item[column] >= value);
    return this;
  }

  lt(column: string, value: any) {
    this.filters.push((item) => item[column] < value);
    return this;
  }

  lte(column: string, value: any) {
    this.filters.push((item) => item[column] <= value);
    return this;
  }

  like(column: string, pattern: string) {
    const regexStr = '^' + pattern.replace(/%/g, '.*') + '$';
    const regex = new RegExp(regexStr);
    this.filters.push((item) => typeof item[column] === 'string' && regex.test(item[column]));
    return this;
  }

  ilike(column: string, pattern: string) {
    const regexStr = '^' + pattern.replace(/%/g, '.*') + '$';
    const regex = new RegExp(regexStr, 'i');
    this.filters.push((item) => typeof item[column] === 'string' && regex.test(item[column]));
    return this;
  }

  or(filtersString: string) {
    const parts = filtersString.split(',');
    const parsedFilters = parts.map((part) => {
      const match = part.match(/^([^.]+)\.([^.]+)\.(.+)$/);
      if (!match) return () => false;
      const [, col, op, val] = match;
      const cleanVal = val.replace(/^%|%$/g, '');
      return (item: any) => {
        const itemVal = item[col];
        if (typeof itemVal !== 'string') return false;
        if (op === 'ilike') {
          return itemVal.toLowerCase().includes(cleanVal.toLowerCase());
        }
        if (op === 'like') {
          return itemVal.includes(cleanVal);
        }
        if (op === 'eq') {
          return itemVal === val;
        }
        return false;
      };
    });
    this.filters.push((item) => parsedFilters.some((f) => f(item)));
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderCol = column;
    this.orderAsc = options?.ascending ?? true;
    return this;
  }

  range(from: number, to: number) {
    this.rangeStart = from;
    this.rangeEnd = to;
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  async then(onfulfilled?: (value: any) => any) {
    try {
      const result = await this.execute();
      return onfulfilled ? onfulfilled(result) : result;
    } catch (err) {
      return onfulfilled ? onfulfilled({ data: null, error: err }) : { data: null, error: err };
    }
  }

  private async execute() {
    let data = getLocalStorageTable(this.tableName);

    if (this.op === 'insert') {
      const items = Array.isArray(this.insertValues) ? this.insertValues : [this.insertValues];
      const newItems = items.map((item) => {
        const newItem = {
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...item,
        };

        if (this.tableName === 'customers' && !newItem.customer_code) {
          newItem.customer_code = `CUS-${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 8)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        }
        if (this.tableName === 'products' && !newItem.product_code) {
          newItem.product_code = `PRD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        }
        if (this.tableName === 'plans' && !newItem.plan_code) {
          newItem.plan_code = `PLN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        }
        if (this.tableName === 'subscriptions' && !newItem.subscription_code) {
          newItem.subscription_code = `SUB-${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 8)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        }
        if (this.tableName === 'invoices' && !newItem.invoice_number) {
          const sequence = (data.length + 1).toString().padStart(4, '0');
          newItem.invoice_number = `INV-${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 8)}-${sequence}`;
        }
        if (this.tableName === 'payments' && !newItem.payment_code) {
          newItem.payment_code = `PAY-${new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 8)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        }

        return newItem;
      });

      data.push(...newItems);
      setLocalStorageTable(this.tableName, data);

      if (this.tableName !== 'audit_logs') {
        newItems.forEach((item) => {
          logAuditAction('create', this.tableName, item.id, null, item);
        });
      }

      const returnData = Array.isArray(this.insertValues) ? newItems : newItems[0];
      return { data: returnData, error: null };
    }

    if (this.op === 'update') {
      const updatedItems: any[] = [];
      const updatedData = data.map((item) => {
        const matches = this.filters.every((f) => f(item));
        if (matches) {
          const oldVal = { ...item };
          const newVal = {
            ...item,
            ...this.updateValues,
            updated_at: new Date().toISOString(),
          };
          updatedItems.push(newVal);
          if (this.tableName !== 'audit_logs') {
            logAuditAction('update', this.tableName, item.id, oldVal, newVal);
          }
          return newVal;
        }
        return item;
      });

      setLocalStorageTable(this.tableName, updatedData);
      return { data: this.isSingle ? (updatedItems[0] || null) : updatedItems, error: null };
    }

    if (this.op === 'delete') {
      const remaining: any[] = [];
      const deleted: any[] = [];

      data.forEach((item) => {
        const matches = this.filters.every((f) => f(item));
        if (matches) {
          deleted.push(item);
          if (this.tableName !== 'audit_logs') {
            logAuditAction('delete', this.tableName, item.id, item, null);
          }
        } else {
          remaining.push(item);
        }
      });

      setLocalStorageTable(this.tableName, remaining);
      return { data: this.isSingle ? (deleted[0] || null) : deleted, error: null };
    }

    // Default: select operation
    data = data.filter((item) => this.filters.every((f) => f(item)));
    const count = data.length;

    if (this.orderCol) {
      const col = this.orderCol;
      const asc = this.orderAsc;
      data.sort((a, b) => {
        const valA = a[col];
        const valB = b[col];
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        if (typeof valA === 'string' && typeof valB === 'string') {
          return asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return asc ? (valA < valB ? -1 : 1) : valB < valA ? -1 : 1;
      });
    }

    if (this.rangeStart !== null && this.rangeEnd !== null) {
      data = data.slice(this.rangeStart, this.rangeEnd + 1);
    }

    data = data.map((item) => {
      const newItem = { ...item };

      if (this.tableName === 'subscriptions') {
        const customers = getLocalStorageTable('customers');
        newItem.customer = customers.find((c) => c.id === item.customer_id);

        const plans = getLocalStorageTable('plans');
        const plan = plans.find((p) => p.id === item.plan_id);
        if (plan) {
          const products = getLocalStorageTable('products');
          newItem.plan = {
            ...plan,
            product: products.find((p) => p.id === plan.product_id),
          };
        }
      }

      if (this.tableName === 'plans') {
        const products = getLocalStorageTable('products');
        newItem.product = products.find((p) => p.id === item.product_id);
      }

      if (this.tableName === 'invoices') {
        const customers = getLocalStorageTable('customers');
        newItem.customer = customers.find((c) => c.id === item.customer_id);

        const invoiceItems = getLocalStorageTable('invoice_items');
        newItem.items = invoiceItems.filter((i) => i.invoice_id === item.id);
      }

      if (this.tableName === 'payments') {
        const customers = getLocalStorageTable('customers');
        newItem.customer = customers.find((c) => c.id === item.customer_id);

        const invoices = getLocalStorageTable('invoices');
        newItem.invoice = invoices.find((inv) => inv.id === item.invoice_id);
      }

      return newItem;
    });

    if (this.isHead) {
      return { data: null, error: null, count };
    }

    return { data: this.isSingle ? (data[0] || null) : data, error: null, count };
  }
}

class MockSupabaseClient {
  from(tableName: string) {
    return new MockQueryBuilder(tableName);
  }
}

export const supabase = new MockSupabaseClient();
