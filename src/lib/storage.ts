import { ACTIVE_BRAND_KEY, DEFAULT_STAGES, RECORD_KINDS, STORAGE_KEY } from './constants';
import { Brand, BrandBag, CrmDb } from './types';
import { normalizeSource, toSlug, uid } from './format';

const NOW = () => new Date().toISOString();

export function createEmptyBag(): BrandBag {
  return {
    contacts: [],
    deals: [],
    tasks: [],
    automations: [],
    messages: [],
    campaigns: [],
    channels: [],
    intakes: [],
    forms: [],
    duplicates: [],
    notifications: [],
    imports: [],
  };
}

export function makeBrand(name = 'Godfred Godwin Consults', currency = 'NGN', id = uid()): Brand {
  return {
    id,
    name,
    slug: toSlug(name),
    currency,
    timezone: 'Africa/Lagos',
    description: '',
    website: '',
    email: '',
    logo: '',
    stages: [...DEFAULT_STAGES],
    archived: false,
    autoTask: true,
    workingStart: '09:00',
    workingEnd: '17:00',
    retention: '365',
  };
}

export function upgradeDb(raw: unknown): CrmDb {
  const data = raw as Partial<CrmDb> | null;
  if (
    !data ||
    ![1, 2].includes(Number(data.version)) ||
    !Array.isArray(data.businesses) ||
    !data.businesses.length ||
    !data.records ||
    typeof data.records !== 'object'
  ) {
    throw new Error('Invalid CRM backup.');
  }

  const ids = new Set<string>();
  const businesses: Brand[] = [];
  const records: Record<string, BrandBag> = {};

  for (const b of data.businesses) {
    if (typeof b.id !== 'string' || ids.has(b.id) || !String(b.name || '').trim()) {
      throw new Error('Invalid brand in backup.');
    }
    ids.add(b.id);
    const def = makeBrand(b.name, b.currency || 'NGN');
    const brand: Brand = { ...def, ...b, id: b.id };
    if (
      !Array.isArray(brand.stages) ||
      !brand.stages.includes('Won') ||
      !brand.stages.includes('Lost')
    ) {
      brand.stages = [...DEFAULT_STAGES];
    }
    businesses.push(brand);

    const srcBag = (data.records as Record<string, Partial<BrandBag>>)[b.id] ?? {};
    const bag = createEmptyBag();
    for (const kind of RECORD_KINDS) {
      const arr = srcBag[kind];
      bag[kind] = Array.isArray(arr) ? (arr as never) : [];
    }
    bag.contacts = bag.contacts.map((c) => ({
      ...c,
      source: normalizeSource(c.source),
      priority: c.priority ?? 'Normal',
      consent: c.consent ?? 'Not recorded',
      created: c.created ?? NOW(),
      updated: c.updated ?? NOW(),
    }));
    bag.channels = bag.channels.map((ch) => ({
      ...ch,
      name: normalizeSource(ch.name),
      status: ch.status ?? 'Not connected',
    }));
    records[b.id] = bag;
  }

  if (!businesses.some((b) => !b.archived)) {
    businesses[0].archived = false;
  }

  return {
    version: 2,
    businesses,
    records,
    activity: Array.isArray(data.activity) ? data.activity : [],
    profile: data.profile ?? {
      name: 'Godfred Godwin',
      email: '',
      mfaPreference: false,
    },
  };
}

export function loadCrmState(): { db: CrmDb; activeBrandId: string } {
  if (typeof window === 'undefined') {
    const initialBrand = makeBrand();
    return {
      db: {
        version: 2,
        businesses: [initialBrand],
        records: { [initialBrand.id]: createEmptyBag() },
        activity: [],
        profile: { name: 'Godfred Godwin', email: '', mfaPreference: false },
      },
      activeBrandId: initialBrand.id,
    };
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  let db: CrmDb;
  if (raw) {
    db = upgradeDb(JSON.parse(raw));
  } else {
    const initialBrand = makeBrand();
    db = {
      version: 2,
      businesses: [initialBrand],
      records: { [initialBrand.id]: createEmptyBag() },
      activity: [],
      profile: { name: 'Godfred Godwin', email: '', mfaPreference: false },
    };
  }

  const savedActive = window.localStorage.getItem(ACTIVE_BRAND_KEY);
  const activeBrandId =
    db.businesses.find((b) => b.id === savedActive && !b.archived)?.id ||
    db.businesses.find((b) => !b.archived)?.id ||
    db.businesses[0].id;

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  window.localStorage.setItem(ACTIVE_BRAND_KEY, activeBrandId);
  return { db, activeBrandId };
}

export function saveCrmDb(db: CrmDb): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function createEmptyCrmState(): { db: CrmDb; activeBrandId: string } {
  const initialBrand = makeBrand('Godfred Godwin Consults', 'NGN', 'default-brand');
  return {
    db: {
      version: 2,
      businesses: [initialBrand],
      records: { [initialBrand.id]: createEmptyBag() },
      activity: [],
      profile: { name: 'Godfred Godwin', email: '', mfaPreference: false },
    },
    activeBrandId: initialBrand.id,
  };
}
