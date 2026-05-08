export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ClientProfile = {
  id: string;
  user_id: string;
  business_name: string;
  website_url: string | null;
  industry: string | null;
  target_audience: string | null;
  services: string | null;
  brand_tone: string | null;
  main_goal: string | null;
  competitors: string | null;
  created_at: string;
  updated_at: string;
};

export type GeneratedOutput = {
  id: string;
  user_id: string;
  client_profile_id: string | null;
  type: "content" | "outreach" | "website_audit" | "lead_magnet";
  prompt: string;
  output: Json;
  preview: string | null;
  created_at: string;
  client_profiles?: Pick<ClientProfile, "business_name"> | null;
};

export type Lead = {
  id: string;
  user_id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  niche: string | null;
  status: "new" | "contacted" | "replied" | "booked" | "closed" | "lost";
  notes: string | null;
  last_contacted_date: string | null;
  created_at: string;
  updated_at: string;
};
