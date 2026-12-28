import { Brand, BrandBag, Contact, Deal, Intake, Task } from './types';
import { brandDay, isTerminalStage, normalizeSource, uid } from './format';

const NOW = () => new Date().toISOString();

const normEmail = (s?: string) => String(s || '').trim().toLowerCase();
const normPhone = (s?: string) => {
  const v = String(s || '').trim();
  return /^\+?[\d ().-]+$/.test(v) ? v.replace(/[^\d+]/g, '') : '';
};

export function matchContacts(bag: BrandBag, email?: string, phone?: string) {
  const e = normEmail(email);
  const p = normPhone(phone);
  const emailHits = e ? bag.contacts.filter((c) => normEmail(c.email) === e) : [];
  const phoneHits = p ? bag.contacts.filter((c) => normPhone(c.phone) === p) : [];
  const hitIds = [...new Set([...emailHits, ...phoneHits].map((c) => c.id))];
  const matches = hitIds
    .map((id) => bag.contacts.find((c) => c.id === id))
    .filter((c): c is Contact => Boolean(c));
  return { hitIds, contact: matches.length === 1 ? matches[0] : null };
}

export function nextBusinessDayDue(brand: Brand): string {
  const d = new Date(`${brandDay(brand.timezone)}T12:00:00Z`);
  do {
    d.setUTCDate(d.getUTCDate() + 1);
  } while ([0, 6].includes(d.getUTCDay()));
  return `${d.toISOString().slice(0, 10)}T${brand.workingEnd || '17:00'}`;
}

export function ingestLead(
  brand: Brand,
  bag: BrandBag,
  payload: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    source?: string;
    origin?: string;
    interest?: string;
    message?: string;
    submission_id?: string;
    createDeal?: boolean;
  },
): { duplicate?: boolean; review?: boolean; intake?: Intake; contact?: Contact; deal?: Deal; task?: Task } {
  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim();
  const phone = String(payload.phone || '').trim();

  if (!name && !email && !phone) {
    throw new Error('Enter a name, email, or phone number.');
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Enter a valid email address.');
  }
  if (phone && !normPhone(phone)) {
    throw new Error('Enter a valid phone number.');
  }

  const src = normalizeSource(payload.source);
  const now = NOW();

  if (
    payload.submission_id &&
    bag.intakes.some(
      (i) => i.submission_id === payload.submission_id && i.source === src,
    )
  ) {
    return { duplicate: true };
  }

  const match = matchContacts(bag, email, phone);
  if (match.hitIds.length > 1) {
    const intake: Intake = {
      id: uid(),
      business_id: brand.id,
      name: name || email || phone || 'Unknown enquiry',
      email,
      phone,
      company: payload.company || '',
      source: src,
      origin: payload.origin || 'Manual',
      interest: payload.interest || '',
      message: payload.message || '',
      submission_id: payload.submission_id || uid(),
      status: 'Duplicate review',
      contact_id: '',
      submitted: now,
      created: now,
      updated: now,
    };
    bag.intakes.unshift(intake);
    bag.duplicates.unshift({
      id: uid(),
      name: intake.name,
      intake_id: intake.id,
      candidates: match.hitIds,
      status: 'Pending',
    });
    bag.notifications.unshift({
      id: uid(),
      business_id: brand.id,
      name: `Possible duplicate: ${intake.name}`,
      type: 'warning',
      read: false,
      created: now,
      updated: now,
    });
    return { review: true, intake };
  }

  let contact = match.contact;
  if (!contact) {
    contact = {
      id: uid(),
      business_id: brand.id,
      name: name || email || phone,
      email,
      phone,
      company: payload.company || '',
      source: src,
      first_source: src,
      last_source: src,
      priority: 'Normal',
      consent: 'Not recorded',
      created: now,
      updated: now,
    };
    bag.contacts.unshift(contact);
  }

  const intake: Intake = {
    id: uid(),
    business_id: brand.id,
    name: name || contact.name,
    email,
    phone,
    company: payload.company || '',
    source: src,
    origin: payload.origin || 'Manual',
    interest: payload.interest || '',
    message: payload.message || '',
    submission_id: payload.submission_id || uid(),
    status: 'Captured',
    contact_id: contact.id,
    submitted: now,
    created: now,
    updated: now,
  };

  let deal = bag.deals.find(
    (d) => d.contact_id === contact!.id && !isTerminalStage(d.stage),
  );
  if (deal) {
    intake.deal_id = deal.id;
    intake.status = 'Review repeat';
  } else if (payload.createDeal !== false) {
    deal = {
      id: uid(),
      business_id: brand.id,
      name: payload.interest || `Enquiry · ${contact.name}`,
      contact_id: contact.id,
      stage: brand.stages[0] || 'New',
      value: '',
      currency: brand.currency,
      priority: 'Normal',
      source: src,
      created: now,
      updated: now,
    };
    bag.deals.unshift(deal);
    intake.deal_id = deal.id;
  }

  contact.last_source = src;
  contact.first_source = contact.first_source || src;
  contact.last_intake = now;
  contact.updated = now;
  bag.intakes.unshift(intake);

  let task: Task | undefined;
  if (brand.autoTask) {
    task = {
      id: uid(),
      business_id: brand.id,
      name: `Follow up with ${contact.name}`,
      contact_id: contact.id,
      deal_id: deal?.id || '',
      type: 'Follow-up',
      due: nextBusinessDayDue(brand),
      done: false,
      notes: '',
      created: now,
      updated: now,
    };
    bag.tasks.unshift(task);
  }

  bag.notifications.unshift({
    id: uid(),
    business_id: brand.id,
    name: `New lead: ${contact.name}`,
    type: 'info',
    read: false,
    created: now,
    updated: now,
  });

  return { intake, contact, deal, task };
}
