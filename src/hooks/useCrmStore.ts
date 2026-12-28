'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACTIVE_BRAND_KEY, DEFAULT_STAGES, STORAGE_KEY } from '@/lib/constants';
import { createEmptyBag, createEmptyCrmState, loadCrmState, makeBrand, saveCrmDb, upgradeDb } from '@/lib/storage';
import { Brand, BrandBag, Channel, ConsentState, CrmDb, Intake, Priority, TaskType } from '@/lib/types';
import { ingestLead, nextBusinessDayDue } from '@/lib/crm-engine';
import { isTerminalStage, toSlug, uid } from '@/lib/format';

export interface CaptureLeadInput {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  interest?: string;
  message?: string;
}

interface CrmContextValue {
  db: CrmDb;
  activeBrand: Brand;
  bag: BrandBag;
  ready: boolean;
  error: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  switchBrand: (brandId: string) => void;
  createBrand: (name: string, currency: string, timezone?: string) => void;
  updateBrand: (brandId: string, patch: Partial<Brand>) => void;
  archiveBrand: (brandId: string, archived: boolean) => void;
  updateProfile: (name: string, email: string, mfaPreference: boolean) => void;
  captureLead: (payload: CaptureLeadInput) => { duplicate?: boolean; review?: boolean };
  setIntakeStatus: (intakeId: string, status: Intake['status']) => void;
  recordIntakeResponse: (intakeId: string) => void;
  resolveDuplicateLink: (duplicateId: string, contactId: string) => void;
  dismissDuplicate: (duplicateId: string) => void;
  createContact: (input: {
    name: string;
    email?: string;
    phone?: string;
    company?: string;
    source?: string;
    priority?: Priority;
    tags?: string;
    consent?: ConsentState;
    notes?: string;
  }) => void;
  updateContact: (contactId: string, patch: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    priority?: Priority;
    tags?: string;
    consent?: ConsentState;
    notes?: string;
  }) => void;
  deleteContact: (contactId: string) => void;
  bulkTagContacts: (contactIds: string[], tag: string) => void;
  createDeal: (input: {
    name: string;
    contact_id?: string;
    stage?: string;
    value?: string;
    currency?: string;
    priority?: Priority;
    source?: string;
    notes?: string;
  }) => void;
  moveDealStage: (dealId: string, nextStage: string, lostReason?: string) => void;
  updateStages: (stages: string[]) => void;
  createTask: (input: {
    name: string;
    type: TaskType;
    due: string;
    contact_id?: string;
    deal_id?: string;
    notes?: string;
  }) => void;
  toggleTaskDone: (taskId: string) => void;
  snoozeTask: (taskId: string, nextDue: string) => void;
  saveChannelPlan: (channel: Omit<Channel, 'id' | 'business_id' | 'created' | 'updated'>) => void;
  createForm: (input: {
    name: string;
    description?: string;
    interests?: string;
    privacy?: string;
    success?: string;
    consentText?: string;
    createDeal?: boolean;
  }) => void;
  createAutomation: (input: {
    name: string;
    trigger: 'intake.created' | 'stage.changed';
    stage?: string;
    action: 'create_task' | 'add_tag';
    value?: string;
    enabled: boolean;
  }) => void;
  toggleAutomation: (ruleId: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  restoreBackupJson: (rawJson: string) => void;
}

const CrmContext = createContext<CrmContextValue | null>(null);

const NOW = () => new Date().toISOString();

export function CrmProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<CrmDb>(() => createEmptyCrmState().db);
  const [activeBrandId, setActiveBrandId] = useState<string>(() => createEmptyCrmState().activeBrandId);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const loaded = loadCrmState();
      setDb(loaded.db);
      setActiveBrandId(loaded.activeBrandId);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load local CRM data.');
    } finally {
      setReady(true);
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3800);
  }, []);

  const mutate = useCallback(
    (fn: (draft: CrmDb, brandId: string) => void) => {
      setDb((prev) => {
        const snapshot = JSON.stringify(prev);
        try {
          const draft: CrmDb = JSON.parse(snapshot);
          fn(draft, activeBrandId);
          saveCrmDb(draft);
          return draft;
        } catch (e) {
          window.localStorage.setItem(STORAGE_KEY, snapshot);
          throw e;
        }
      });
    },
    [activeBrandId],
  );

  const switchBrand = useCallback(
    (brandId: string) => {
      if (!db.businesses.some((b) => b.id === brandId && !b.archived)) return;
      setActiveBrandId(brandId);
      setSearchQuery('');
      window.localStorage.setItem(ACTIVE_BRAND_KEY, brandId);
    },
    [db.businesses],
  );

  const createBrand = useCallback(
    (name: string, currency: string, timezone = 'Africa/Lagos') => {
      const clean = name.trim();
      if (!clean) throw new Error('Brand name is required.');
      const newBrand = { ...makeBrand(clean, currency), slug: toSlug(clean), timezone };
      mutate((draft) => {
        if (draft.businesses.filter((b) => !b.archived).length >= 10) {
          throw new Error('Baseline supports up to 10 active brands.');
        }
        draft.businesses.push(newBrand);
        draft.records[newBrand.id] = createEmptyBag();
        draft.activity.unshift({
          id: uid(),
          business_id: newBrand.id,
          description: `Created brand workspace: ${clean}`,
          created: NOW(),
        });
      });
      setActiveBrandId(newBrand.id);
      window.localStorage.setItem(ACTIVE_BRAND_KEY, newBrand.id);
      showToast(`Switched to ${clean}`);
    },
    [mutate, showToast],
  );

  const updateBrand = useCallback(
    (brandId: string, patch: Partial<Brand>) => {
      mutate((draft) => {
        const target = draft.businesses.find((b) => b.id === brandId);
        if (!target) throw new Error('Brand not found.');
        Object.assign(target, patch);
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Updated workspace: ${target.name}`,
          created: NOW(),
        });
      });
      showToast('Brand settings saved.');
    },
    [mutate, showToast],
  );

  const archiveBrand = useCallback(
    (brandId: string, archived: boolean) => {
      let nextActive = activeBrandId;
      mutate((draft) => {
        const target = draft.businesses.find((b) => b.id === brandId);
        if (!target) return;
        if (archived && draft.businesses.filter((b) => !b.archived).length <= 1) {
          throw new Error('Keep at least one active brand.');
        }
        target.archived = archived;
        if (archived && draft.businesses.some((b) => b.id === activeBrandId && b.archived)) {
          nextActive = draft.businesses.find((b) => !b.archived)?.id || draft.businesses[0].id;
        }
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `${archived ? 'Archived' : 'Restored'} brand: ${target.name}`,
          created: NOW(),
        });
      });
      if (nextActive !== activeBrandId) {
        setActiveBrandId(nextActive);
        window.localStorage.setItem(ACTIVE_BRAND_KEY, nextActive);
      }
      showToast(archived ? 'Brand archived.' : 'Brand restored.');
    },
    [activeBrandId, mutate, showToast],
  );

  const updateProfile = useCallback(
    (name: string, email: string, mfaPreference: boolean) => {
      mutate((draft, brandId) => {
        draft.profile = { name: name.trim() || 'Godfred Godwin', email: email.trim(), mfaPreference };
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: 'Updated owner profile',
          created: NOW(),
        });
      });
      showToast('Owner profile updated.');
    },
    [mutate, showToast],
  );

  const captureLead = useCallback(
    (payload: CaptureLeadInput) => {
      let result: { duplicate?: boolean; review?: boolean } = {};
      mutate((draft, brandId) => {
        const brand = draft.businesses.find((b) => b.id === brandId);
        if (!brand) throw new Error('Active brand not found.');
        const bag = draft.records[brandId] ?? createEmptyBag();
        draft.records[brandId] = bag;
        const res = ingestLead(brand, bag, { ...payload, origin: 'Manual' });
        result = { duplicate: res.duplicate, review: res.review };
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: res.review
            ? `Intake queued for duplicate review: ${res.intake?.name || 'lead'}`
            : `Captured ${res.intake?.source || 'Manual'} enquiry: ${res.contact?.name || 'lead'}`,
          contact_id: res.contact?.id,
          deal_id: res.deal?.id,
          created: NOW(),
        });
      });
      showToast(result.review ? 'Queued for duplicate review.' : 'Lead captured.');
      return result;
    },
    [mutate, showToast],
  );

  const setIntakeStatus = useCallback(
    (intakeId: string, status: Intake['status']) => {
      mutate((draft, brandId) => {
        const intake = draft.records[brandId]?.intakes.find((i) => i.id === intakeId);
        if (!intake) return;
        intake.status = status;
        intake.updated = NOW();
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Marked enquiry ${status.toLowerCase()}: ${intake.name}`,
          contact_id: intake.contact_id,
          created: NOW(),
        });
      });
      showToast(`Status updated to ${status}.`);
    },
    [mutate, showToast],
  );

  const recordIntakeResponse = useCallback(
    (intakeId: string) => {
      mutate((draft, brandId) => {
        const intake = draft.records[brandId]?.intakes.find((i) => i.id === intakeId);
        if (!intake) return;
        intake.human_response = intake.human_response || NOW();
        intake.updated = NOW();
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Recorded human response: ${intake.name}`,
          contact_id: intake.contact_id,
          deal_id: intake.deal_id,
          created: NOW(),
        });
      });
      showToast('First human response recorded.');
    },
    [mutate, showToast],
  );

  const resolveDuplicateLink = useCallback(
    (duplicateId: string, contactId: string) => {
      mutate((draft, brandId) => {
        const bag = draft.records[brandId];
        const dup = bag?.duplicates.find((d) => d.id === duplicateId);
        const contact = bag?.contacts.find((c) => c.id === contactId);
        if (!dup || !contact) return;
        const intake = bag.intakes.find((i) => i.id === dup.intake_id);
        if (intake) {
          intake.contact_id = contact.id;
          intake.status = 'Captured';
          intake.updated = NOW();
        }
        dup.status = 'Resolved';
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Linked duplicate intake to ${contact.name}`,
          contact_id: contact.id,
          created: NOW(),
        });
      });
      showToast('Duplicate linked.');
    },
    [mutate, showToast],
  );

  const dismissDuplicate = useCallback(
    (duplicateId: string) => {
      mutate((draft, brandId) => {
        const bag = draft.records[brandId];
        const dup = bag?.duplicates.find((d) => d.id === duplicateId);
        if (!dup) return;
        dup.status = 'Dismissed';
        const intake = bag.intakes.find((i) => i.id === dup.intake_id);
        if (intake) intake.status = 'Dismissed';
      });
      showToast('Duplicate dismissed.');
    },
    [mutate, showToast],
  );

  const createContact = useCallback(
    (input: {
      name: string;
      email?: string;
      phone?: string;
      company?: string;
      source?: string;
      priority?: Priority;
      tags?: string;
      consent?: ConsentState;
      notes?: string;
    }) => {
      const cleanName = input.name.trim();
      if (!cleanName && !input.email && !input.phone) {
        throw new Error('Enter a name, email, or phone number.');
      }
      mutate((draft, brandId) => {
        const bag = draft.records[brandId] ?? createEmptyBag();
        const now = NOW();
        const contact = {
          id: uid(),
          business_id: brandId,
          name: cleanName || input.email || input.phone || 'Contact',
          email: input.email?.trim() || '',
          phone: input.phone?.trim() || '',
          company: input.company?.trim() || '',
          source: input.source || 'Manual',
          first_source: input.source || 'Manual',
          last_source: input.source || 'Manual',
          priority: input.priority || 'Normal',
          tags: input.tags?.trim() || '',
          consent: input.consent || 'Not recorded',
          notes: input.notes?.trim() || '',
          created: now,
          updated: now,
        };
        bag.contacts.unshift(contact);
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Created contact: ${contact.name}`,
          contact_id: contact.id,
          created: now,
        });
      });
      showToast('Contact saved.');
    },
    [mutate, showToast],
  );

  const updateContact = useCallback(
    (
      contactId: string,
      patch: {
        name?: string;
        email?: string;
        phone?: string;
        company?: string;
        priority?: Priority;
        tags?: string;
        consent?: ConsentState;
        notes?: string;
      },
    ) => {
      mutate((draft, brandId) => {
        const contact = draft.records[brandId]?.contacts.find((c) => c.id === contactId);
        if (!contact) throw new Error('Contact not found.');
        Object.assign(contact, patch, {
          updated: NOW(),
          opt_out_at: patch.consent === 'Opted out' ? contact.opt_out_at || NOW() : contact.opt_out_at,
        });
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Updated contact: ${contact.name}`,
          contact_id: contact.id,
          created: NOW(),
        });
      });
      showToast('Contact updated.');
    },
    [mutate, showToast],
  );

  const deleteContact = useCallback(
    (contactId: string) => {
      mutate((draft, brandId) => {
        const bag = draft.records[brandId];
        if (!bag) return;
        const deals = bag.deals.filter((d) => d.contact_id === contactId).map((d) => d.id);
        bag.contacts = bag.contacts.filter((c) => c.id !== contactId);
        bag.intakes = bag.intakes.filter((i) => i.contact_id !== contactId && !deals.includes(i.deal_id || ''));
        bag.deals = bag.deals.filter((d) => d.contact_id !== contactId);
        bag.tasks = bag.tasks.filter((t) => t.contact_id !== contactId && !deals.includes(t.deal_id));
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: 'Deleted a contact and linked records',
          created: NOW(),
        });
      });
      showToast('Contact deleted.');
    },
    [mutate, showToast],
  );

  const bulkTagContacts = useCallback(
    (contactIds: string[], tag: string) => {
      const cleanTag = tag.trim();
      if (!cleanTag) throw new Error('Enter a tag.');
      mutate((draft, brandId) => {
        const bag = draft.records[brandId];
        if (!bag) return;
        bag.contacts.forEach((c) => {
          if (!contactIds.includes(c.id)) return;
          const set = new Set(
            String(c.tags || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          );
          set.add(cleanTag);
          c.tags = [...set].join(', ');
          c.updated = NOW();
        });
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Bulk tagged ${contactIds.length} contact(s) with "${cleanTag}"`,
          created: NOW(),
        });
      });
      showToast(`Tagged ${contactIds.length} contact(s).`);
    },
    [mutate, showToast],
  );

  const createDeal = useCallback(
    (input: {
      name: string;
      contact_id?: string;
      stage?: string;
      value?: string;
      currency?: string;
      priority?: Priority;
      source?: string;
      notes?: string;
    }) => {
      if (!input.name.trim()) throw new Error('Opportunity title is required.');
      mutate((draft, brandId) => {
        const brand = draft.businesses.find((b) => b.id === brandId)!;
        const bag = draft.records[brandId];
        const stage = input.stage || brand.stages[0] || 'New';
        const now = NOW();
        const deal = {
          id: uid(),
          business_id: brandId,
          name: input.name.trim(),
          contact_id: input.contact_id || '',
          stage,
          value: input.value ?? '',
          currency: input.currency || brand.currency,
          priority: input.priority || 'Normal',
          source: input.source || 'Manual',
          closed: isTerminalStage(stage) ? now : '',
          notes: input.notes || '',
          created: now,
          updated: now,
        };
        bag.deals.unshift(deal);
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Created opportunity: ${deal.name}`,
          contact_id: deal.contact_id,
          deal_id: deal.id,
          created: now,
        });
      });
      showToast('Opportunity created.');
    },
    [mutate, showToast],
  );

  const moveDealStage = useCallback(
    (dealId: string, nextStage: string, lostReason = '') => {
      mutate((draft, brandId) => {
        const brand = draft.businesses.find((b) => b.id === brandId)!;
        const bag = draft.records[brandId];
        const deal = bag?.deals.find((d) => d.id === dealId);
        if (!deal) return;
        if (!brand.stages.includes(nextStage)) throw new Error('Invalid stage.');
        if (nextStage === 'Lost' && !lostReason.trim()) {
          throw new Error('A lost reason is required.');
        }
        const prevStage = deal.stage;
        if (prevStage === nextStage) return;
        const now = NOW();
        deal.stage = nextStage;
        deal.updated = now;
        deal.closed = isTerminalStage(nextStage) ? now : '';
        deal.lost_reason = nextStage === 'Lost' ? lostReason.trim() : '';
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Stage changed: ${deal.name} · ${prevStage} → ${nextStage}`,
          contact_id: deal.contact_id,
          deal_id: deal.id,
          created: now,
        });
      });
      showToast(`Moved to ${nextStage}.`);
    },
    [mutate, showToast],
  );

  const updateStages = useCallback(
    (stages: string[]) => {
      const clean = stages.map((s) => s.trim()).filter(Boolean);
      const custom = clean.filter((s) => s !== 'Won' && s !== 'Lost');
      if (!custom.length || custom.length > 12) {
        throw new Error('Enter 1–12 non-terminal stages.');
      }
      const nextStages = [...custom, 'Won', 'Lost'];
      mutate((draft, brandId) => {
        const brand = draft.businesses.find((b) => b.id === brandId)!;
        const bag = draft.records[brandId];
        const removed = brand.stages.filter((s) => !nextStages.includes(s));
        for (const oldStage of removed) {
          if (bag.deals.some((d) => d.stage === oldStage)) {
            throw new Error(`Reassign opportunities in "${oldStage}" before removing it.`);
          }
        }
        brand.stages = nextStages;
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: 'Updated pipeline stages',
          created: NOW(),
        });
      });
      showToast('Pipeline stages updated.');
    },
    [mutate, showToast],
  );

  const createTask = useCallback(
    (input: {
      name: string;
      type: TaskType;
      due: string;
      contact_id?: string;
      deal_id?: string;
      notes?: string;
    }) => {
      if (!input.name.trim()) throw new Error('Task title is required.');
      mutate((draft, brandId) => {
        const brand = draft.businesses.find((b) => b.id === brandId)!;
        const bag = draft.records[brandId];
        const now = NOW();
        const task = {
          id: uid(),
          business_id: brandId,
          name: input.name.trim(),
          type: input.type,
          due: input.due || nextBusinessDayDue(brand),
          contact_id: input.contact_id || '',
          deal_id: input.deal_id || '',
          done: false,
          notes: input.notes || '',
          created: now,
          updated: now,
        };
        bag.tasks.unshift(task);
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Created task: ${task.name}`,
          contact_id: task.contact_id,
          deal_id: task.deal_id,
          created: now,
        });
      });
      showToast('Task created.');
    },
    [mutate, showToast],
  );

  const toggleTaskDone = useCallback(
    (taskId: string) => {
      mutate((draft, brandId) => {
        const task = draft.records[brandId]?.tasks.find((t) => t.id === taskId);
        if (!task) return;
        task.done = !task.done;
        task.completed = task.done ? NOW() : '';
        task.updated = NOW();
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `${task.done ? 'Completed' : 'Reopened'} task: ${task.name}`,
          contact_id: task.contact_id,
          deal_id: task.deal_id,
          created: NOW(),
        });
      });
    },
    [mutate],
  );

  const snoozeTask = useCallback(
    (taskId: string, nextDue: string) => {
      mutate((draft, brandId) => {
        const task = draft.records[brandId]?.tasks.find((t) => t.id === taskId);
        if (!task) return;
        task.due = nextDue;
        task.updated = NOW();
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Rescheduled task: ${task.name}`,
          contact_id: task.contact_id,
          deal_id: task.deal_id,
          created: NOW(),
        });
      });
      showToast('Task rescheduled.');
    },
    [mutate, showToast],
  );

  const saveChannelPlan = useCallback(
    (channel: Omit<Channel, 'id' | 'business_id' | 'created' | 'updated'>) => {
      mutate((draft, brandId) => {
        const bag = draft.records[brandId];
        if (
          channel.asset &&
          draft.businesses.some(
            (b) =>
              b.id !== brandId &&
              draft.records[b.id]?.channels.some(
                (c) => c.name === channel.name && c.asset === channel.asset && c.status !== 'Disconnected',
              ),
          )
        ) {
          throw new Error('This asset is already bound to another brand.');
        }
        const now = NOW();
        const existing = bag.channels.find((c) => c.name === channel.name);
        if (existing) {
          Object.assign(existing, channel, { live: false, updated: now });
        } else {
          bag.channels.unshift({
            ...channel,
            id: uid(),
            business_id: brandId,
            live: false,
            created: now,
            updated: now,
          });
        }
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Saved ${channel.name} connection plan`,
          created: now,
        });
      });
      showToast('Connection plan saved.');
    },
    [mutate, showToast],
  );

  const createForm = useCallback(
    (input: {
      name: string;
      description?: string;
      interests?: string;
      privacy?: string;
      success?: string;
      consentText?: string;
      createDeal?: boolean;
    }) => {
      if (!input.name.trim()) throw new Error('Form title is required.');
      mutate((draft, brandId) => {
        const bag = draft.records[brandId];
        const now = NOW();
        bag.forms.unshift({
          id: uid(),
          name: input.name.trim(),
          description: input.description?.trim() || '',
          interests: input.interests?.trim() || '',
          privacy: input.privacy?.trim() || '',
          success: input.success?.trim() || 'Thank you. We received your enquiry.',
          consentText: input.consentText?.trim() || 'I agree to marketing updates from this brand.',
          createDeal: input.createDeal ?? true,
          created: now,
          updated: now,
        });
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Created lead form: ${input.name.trim()}`,
          created: now,
        });
      });
      showToast('Form saved.');
    },
    [mutate, showToast],
  );

  const createAutomation = useCallback(
    (input: {
      name: string;
      trigger: 'intake.created' | 'stage.changed';
      stage?: string;
      action: 'create_task' | 'add_tag';
      value?: string;
      enabled: boolean;
    }) => {
      if (!input.name.trim()) throw new Error('Rule name is required.');
      mutate((draft, brandId) => {
        const bag = draft.records[brandId];
        bag.automations.unshift({
          id: uid(),
          name: input.name.trim(),
          trigger: input.trigger,
          stage: input.stage || DEFAULT_STAGES[0],
          action: input.action,
          value: input.value?.trim() || '',
          enabled: input.enabled,
        });
        draft.activity.unshift({
          id: uid(),
          business_id: brandId,
          description: `Created automation rule: ${input.name.trim()}`,
          created: NOW(),
        });
      });
      showToast('Automation rule saved.');
    },
    [mutate, showToast],
  );

  const toggleAutomation = useCallback(
    (ruleId: string) => {
      mutate((draft, brandId) => {
        const rule = draft.records[brandId]?.automations.find((r) => r.id === ruleId);
        if (!rule) return;
        rule.enabled = !rule.enabled;
      });
    },
    [mutate],
  );

  const markAllNotificationsRead = useCallback(() => {
    mutate((draft, brandId) => {
      draft.records[brandId]?.notifications.forEach((n) => {
        n.read = true;
      });
    });
    showToast('All notifications marked as read.');
  }, [mutate, showToast]);

  const markNotificationRead = useCallback(
    (id: string) => {
      mutate((draft, brandId) => {
        const note = draft.records[brandId]?.notifications.find((n) => n.id === id);
        if (note) note.read = true;
      });
    },
    [mutate],
  );

  const restoreBackupJson = useCallback(
    (rawJson: string) => {
      const upgraded = upgradeDb(JSON.parse(rawJson));
      saveCrmDb(upgraded);
      const nextBrand = upgraded.businesses.find((b) => !b.archived)?.id || upgraded.businesses[0].id;
      window.localStorage.setItem(ACTIVE_BRAND_KEY, nextBrand);
      setDb(upgraded);
      setActiveBrandId(nextBrand);
      setSearchQuery('');
      showToast('Backup restored.');
    },
    [showToast],
  );

  const activeBrand = useMemo(
    () =>
      db.businesses.find((b) => b.id === activeBrandId) ||
      db.businesses.find((b) => !b.archived) ||
      db.businesses[0],
    [db.businesses, activeBrandId],
  );

  const bag = useMemo(
    () => db.records[activeBrand.id] ?? createEmptyBag(),
    [db.records, activeBrand.id],
  );

  const value = useMemo<CrmContextValue>(
    () => ({
      db,
      activeBrand,
      bag,
      ready,
      error,
      searchQuery,
      setSearchQuery,
      toastMessage,
      showToast,
      switchBrand,
      createBrand,
      updateBrand,
      archiveBrand,
      updateProfile,
      captureLead,
      setIntakeStatus,
      recordIntakeResponse,
      resolveDuplicateLink,
      dismissDuplicate,
      createContact,
      updateContact,
      deleteContact,
      bulkTagContacts,
      createDeal,
      moveDealStage,
      updateStages,
      createTask,
      toggleTaskDone,
      snoozeTask,
      saveChannelPlan,
      createForm,
      createAutomation,
      toggleAutomation,
      markAllNotificationsRead,
      markNotificationRead,
      restoreBackupJson,
    }),
    [
      db,
      activeBrand,
      bag,
      ready,
      error,
      searchQuery,
      toastMessage,
      showToast,
      switchBrand,
      createBrand,
      updateBrand,
      archiveBrand,
      updateProfile,
      captureLead,
      setIntakeStatus,
      recordIntakeResponse,
      resolveDuplicateLink,
      dismissDuplicate,
      createContact,
      updateContact,
      deleteContact,
      bulkTagContacts,
      createDeal,
      moveDealStage,
      updateStages,
      createTask,
      toggleTaskDone,
      snoozeTask,
      saveChannelPlan,
      createForm,
      createAutomation,
      toggleAutomation,
      markAllNotificationsRead,
      markNotificationRead,
      restoreBackupJson,
    ],
  );

  return React.createElement(CrmContext.Provider, { value }, children);
}

export function useCrmStore(): CrmContextValue {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrmStore must be used inside CrmProvider');
  return ctx;
}
