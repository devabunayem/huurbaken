export type LeadStatus = "new" | "contacted" | "closed";
export type PropertyType = "house" | "apartment" | "building";
export type DateRangeKey = "7d" | "30d" | "all";
export type AdminView = "overview" | "leads";

export interface LeadRecord {
  id: string;
  created_at: string;
  updated_at: string;
  contacted_at: string | null;
  consent_at: string | null;
  locale: string;
  address: string;
  postcode: string;
  property_type: PropertyType;
  unit_count: number | null;
  tenant_status: string;
  monthly_rent: number | null;
  lease_type: string | null;
  estimate_min: number | null;
  estimate_max: number | null;
  name: string;
  email: string;
  phone: string;
  role: string | null;
  best_time: string | null;
  message: string | null;
  notes: string | null;
  consent: boolean;
  status: LeadStatus;
  source: string;
}

export interface LeadEventRecord {
  id: string;
  lead_id: string;
  type: string;
  from_status: string | null;
  to_status: string | null;
  note: string | null;
  actor_email: string | null;
  created_at: string;
}
