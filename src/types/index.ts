export interface UserProfile {
  id: string;
  clerk_user_id: string;
  email: string;
  name: string;
  is_admin: boolean;
  is_customer: boolean;
  is_active: boolean;
  created_at: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  description: string;
  features: string[];
  monthly_price: number;
  quarterly_price: number;
  half_yearly_price: number;
  yearly_price: number;
  is_active: boolean;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface PlanFormPayload {
  name: string;
  description: string;
  features: string[];
  monthly_price: number;
  quarterly_price: number;
  half_yearly_price: number;
  yearly_price: number;
  is_active: boolean;
  images: string[];
}

export interface SubscriptionRecord {
  id: string;
  plan_id: string;
  user_id: string;
  payment_id: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  amount: number;
  total_duration: number;
  created_at: string;
  plan?: MembershipPlan | { name: string } | null;
  user?: { name: string; email?: string } | null;
}

export type BillingCycleKey = "monthly" | "quarterly" | "half_yearly" | "yearly";

export interface DashboardMetrics {
  total_users: number;
  total_customers: number;
  total_admins: number;
  total_subscriptions: number;
  active_subscriptions: number;
  total_revenue: number;
  total_plans: number;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}
