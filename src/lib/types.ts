export type Priority = 'Normal' | 'High' | 'Low';
export type TaskType = 'Call' | 'Email' | 'Social reply' | 'Meeting' | 'Follow-up';
export type ConsentState = 'Not recorded' | 'Opted in' | 'Opted out';

export interface Brand {
  id: string;
  name: string;
  slug: string;
  currency: string;
  timezone: string;
  description: string;
  website: string;
  email: string;
  logo: string;
  stages: string[];
  archived: boolean;
  autoTask: boolean;
  workingStart: string;
  workingEnd: string;
  retention: string;
  rawRetention?: number;
  logRetention?: number;
}

export interface Contact {
  id: string;
  business_id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  first_source?: string;
  last_source?: string;
  last_intake?: string;
  priority?: Priority;
  tags?: string;
  consent?: ConsentState;
  opt_out_at?: string;
  profile_url?: string;
  social_identity?: string;
  notes?: string;
  merged_records?: Contact[];
  created: string;
  updated: string;
}

export interface Intake {
  id: string;
  business_id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source: string;
  origin?: string;
  form_id?: string;
  submission_id?: string;
  interest?: string;
  message?: string;
  profile_url?: string;
  utm_campaign?: string;
  landing?: string;
  consent?: ConsentState;
  consent_text?: string;
  consent_version?: string;
  priority?: Priority;
  status: 'Captured' | 'Review repeat' | 'Duplicate review' | 'Dismissed';
  contact_id: string;
  deal_id?: string;
  createDeal?: boolean;
  submitted: string;
  human_response?: string;
  created: string;
  updated: string;
}

export interface Deal {
  id: string;
  business_id: string;
  name: string;
  contact_id: string;
  stage: string;
  value: string | number;
  currency: string;
  priority?: Priority;
  source?: string;
  expected?: string;
  closed?: string;
  lost_reason?: string;
  notes?: string;
  created: string;
  updated: string;
}

export interface Task {
  id: string;
  business_id: string;
  name: string;
  contact_id: string;
  deal_id: string;
  type: TaskType;
  due: string;
  done: boolean;
  completed?: string;
  notes?: string;
  created: string;
  updated: string;
}

export interface Channel {
  id: string;
  business_id: string;
  name: string;
  handle?: string;
  asset?: string;
  form_id?: string;
  capability?: string;
  permissions?: string;
  status: string;
  live?: boolean;
  lastFailure?: string;
  created: string;
  updated: string;
}

export interface NotificationItem {
  id: string;
  business_id: string;
  name: string;
  type: string;
  read: boolean;
  created: string;
  updated: string;
}

export interface AuditEntry {
  id: string;
  business_id: string;
  description: string;
  contact_id?: string;
  deal_id?: string;
  created: string;
}

export interface BrandBag {
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  automations: Array<{
    id: string;
    name: string;
    trigger?: string;
    stage?: string;
    action?: string;
    value?: string;
    enabled?: boolean;
  }>;
  messages: Array<{ id: string; name: string; body?: string }>;
  campaigns: Array<{ id: string; name: string; body?: string }>;
  channels: Channel[];
  intakes: Intake[];
  forms: Array<{
    id: string;
    name: string;
    description?: string;
    interests?: string;
    privacy?: string;
    success?: string;
    consentText?: string;
    createDeal?: boolean;
    updated?: string;
    created?: string;
  }>;
  duplicates: Array<{
    id: string;
    name: string;
    intake_id: string;
    candidates: string[];
    status: string;
  }>;
  notifications: NotificationItem[];
  imports: Array<{
    id: string;
    name: string;
    status: string;
    total: number;
    captured: number;
    duplicates: number;
    review: number;
    failed: number;
  }>;
}

export interface CrmDb {
  version: number;
  businesses: Brand[];
  records: Record<string, BrandBag>;
  activity: AuditEntry[];
  profile: {
    name: string;
    email: string;
    mfaPreference: boolean;
  };
}
