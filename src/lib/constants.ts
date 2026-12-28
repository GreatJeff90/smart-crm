export const SOURCES = [
  'Manual',
  'Facebook',
  'Instagram',
  'TikTok',
  'LinkedIn',
  'X',
  'Website',
  'Referral',
  'Other',
] as const;

export const SOCIAL_SOURCES = ['Facebook', 'Instagram', 'TikTok', 'LinkedIn', 'X'] as const;

export const DEFAULT_STAGES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
] as const;

export const STORAGE_KEY = 'urbancraft-crm-standalone-v1';
export const ACTIVE_BRAND_KEY = 'uc-business';
export const SESSION_PAUSED_KEY = 'uc-crm-preview-paused';

export const RECORD_KINDS = [
  'contacts',
  'deals',
  'tasks',
  'automations',
  'messages',
  'campaigns',
  'channels',
  'intakes',
  'forms',
  'duplicates',
  'notifications',
  'imports',
] as const;

export const NAV_ITEMS = [
  { key: 'dashboard', label: 'Overview', href: '/dashboard', group: 'WORKSPACE' },
  { key: 'intakes', label: 'Leads & enquiries', href: '/dashboard/leads', group: 'WORKSPACE' },
  { key: 'contacts', label: 'Contacts', href: '/dashboard/contacts', group: 'WORKSPACE' },
  { key: 'pipeline', label: 'Sales pipeline', href: '/dashboard/pipeline', group: 'WORKSPACE' },
  { key: 'tasks', label: 'Tasks', href: '/dashboard/tasks', group: 'WORKSPACE' },
  { key: 'channels', label: 'Social connections', href: '/dashboard/connections', group: 'CAPTURE & GROWTH' },
  { key: 'forms', label: 'Lead forms', href: '/dashboard/forms', group: 'CAPTURE & GROWTH' },
  { key: 'automations', label: 'Automations', href: '/dashboard/automations', group: 'CAPTURE & GROWTH' },
  { key: 'reports', label: 'Reports', href: '/dashboard/reports', group: 'MANAGEMENT' },
  { key: 'settings', label: 'Settings', href: '/dashboard/settings', group: 'MANAGEMENT' },
] as const;
