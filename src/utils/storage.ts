import {
  isRegisteredWindowId,
  normalizeWindowId,
  resolveWorkspaceTab,
} from '../data/erpMenuCatalog';
import { isEntryBalanced } from '../engine/accountingEngine';
import {
  CurrencyCode,
  EntryStatus,
  JournalEntryPreview,
  JournalLinePreview,
  WorkspaceTab,
  WorkspaceTabId,
} from '../types/erp';

export const MAX_OPEN_TABS = 12;
export const SLOTS_COUNT = 11;

export const STORAGE_KEYS = {
  workspace: 'mizan_open_workspace_v2',
  legacyWorkspace: 'mizan_open_workspace_v1',
  shortcutSlots: 'mizan_shortcut_slots_v4',
  entryStatuses: 'mizan_entry_statuses_v1',
  customEntries: 'mizan_custom_entries_v1',
} as const;

interface PersistedWorkspace {
  version: 2;
  openTabIds: string[];
  activeTabId: WorkspaceTabId;
}

export function loadPersistedWorkspace(): {
  openTabs: WorkspaceTab[];
  activeTabId: WorkspaceTabId;
} {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEYS.workspace) ??
      localStorage.getItem(STORAGE_KEYS.legacyWorkspace);
    if (!raw) return { openTabs: [], activeTabId: 'overview' };

    const parsed = JSON.parse(raw) as Partial<{
      openTabIds: unknown;
      activeTabId: unknown;
    }>;

    const dedupedIds: WorkspaceTabId[] = [];
    const seen = new Set<string>();

    if (Array.isArray(parsed.openTabIds)) {
      for (const candidate of parsed.openTabIds) {
        if (typeof candidate !== 'string') continue;
        const normalized = normalizeWindowId(candidate);
        if (!normalized || normalized === 'overview' || seen.has(normalized)) continue;
        seen.add(normalized);
        dedupedIds.push(normalized);
        if (dedupedIds.length >= MAX_OPEN_TABS) break;
      }
    }

    const openTabs = dedupedIds.map((id) => resolveWorkspaceTab(id));

    let activeTabId: WorkspaceTabId = 'overview';
    if (typeof parsed.activeTabId === 'string') {
      const normalizedActive = normalizeWindowId(parsed.activeTabId);
      if (
        normalizedActive &&
        (normalizedActive === 'overview' || openTabs.some((t) => t.id === normalizedActive))
      ) {
        activeTabId = normalizedActive;
      }
    }

    return { openTabs, activeTabId };
  } catch {
    return { openTabs: [], activeTabId: 'overview' };
  }
}

export function savePersistedWorkspace(
  openTabs: readonly WorkspaceTab[],
  activeTabId: WorkspaceTabId
): void {
  try {
    const payload: PersistedWorkspace = {
      version: 2,
      openTabIds: openTabs.map((t) => t.id),
      activeTabId,
    };
    localStorage.setItem(STORAGE_KEYS.workspace, JSON.stringify(payload));
  } catch {
    // Ignore storage persistence errors
  }
}

export function createDefaultShortcutSlots(): (string | null)[] {
  const defaults: (string | null)[] = Array.from({ length: SLOTS_COUNT }, () => null);
  defaults[0] = 'sc-invoice';
  defaults[1] = 'sc-ledger';
  defaults[2] = 'sc-search';
  return defaults;
}

export function sanitizeShortcutSlots(
  candidate: unknown,
  validPresetIds: ReadonlySet<string>
): (string | null)[] {
  if (!Array.isArray(candidate) || candidate.length !== SLOTS_COUNT) {
    return createDefaultShortcutSlots();
  }

  return candidate.map((slot) => {
    if (slot === null) return null;
    if (typeof slot !== 'string' || slot.trim() === '') return null;
    if (validPresetIds.has(slot)) return slot;
    if (isRegisteredWindowId(slot)) {
      const normalized = normalizeWindowId(slot);
      return normalized && normalized !== 'overview' ? normalized : null;
    }
    return null;
  });
}

export function loadShortcutSlots(validPresetIds: ReadonlySet<string>): (string | null)[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.shortcutSlots);
    if (!saved) return createDefaultShortcutSlots();
    return sanitizeShortcutSlots(JSON.parse(saved), validPresetIds);
  } catch {
    return createDefaultShortcutSlots();
  }
}

export function saveShortcutSlots(slots: readonly (string | null)[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.shortcutSlots, JSON.stringify(slots));
  } catch {
    // Ignore storage write errors
  }
}

const VALID_ENTRY_STATUSES = new Set<EntryStatus>(['POSTED', 'DRAFT', 'REVERSED']);
const VALID_CURRENCIES = new Set<CurrencyCode>(['SAR', 'USD', 'EUR']);

function sanitizeJournalLine(raw: unknown): JournalLinePreview | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj['accountCode'] !== 'string' ||
    typeof obj['accountName'] !== 'string' ||
    typeof obj['debit'] !== 'number' ||
    typeof obj['credit'] !== 'number' ||
    !Number.isFinite(obj['debit']) ||
    !Number.isFinite(obj['credit']) ||
    obj['debit'] < 0 ||
    obj['credit'] < 0
  ) {
    return null;
  }
  const currency =
    typeof obj['currency'] === 'string' && VALID_CURRENCIES.has(obj['currency'] as CurrencyCode)
      ? (obj['currency'] as CurrencyCode)
      : undefined;
  const fxRate =
    typeof obj['fxRate'] === 'number' && Number.isFinite(obj['fxRate']) && obj['fxRate'] > 0
      ? obj['fxRate']
      : undefined;

  return {
    accountCode: obj['accountCode'],
    accountName: obj['accountName'],
    debit: obj['debit'],
    credit: obj['credit'],
    memo: typeof obj['memo'] === 'string' ? obj['memo'] : '',
    ...(currency ? { currency } : {}),
    ...(fxRate ? { fxRate } : {}),
  };
}

function sanitizeCustomEntry(raw: unknown): JournalEntryPreview | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj['id'] !== 'string' ||
    typeof obj['entryNumber'] !== 'string' ||
    typeof obj['date'] !== 'string' ||
    typeof obj['sourceLabel'] !== 'string' ||
    typeof obj['description'] !== 'string' ||
    typeof obj['totalDebit'] !== 'number' ||
    typeof obj['totalCredit'] !== 'number' ||
    typeof obj['status'] !== 'string' ||
    !VALID_ENTRY_STATUSES.has(obj['status'] as EntryStatus) ||
    !Array.isArray(obj['lines'])
  ) {
    return null;
  }

  const lines: JournalLinePreview[] = [];
  for (const rawLine of obj['lines']) {
    const clean = sanitizeJournalLine(rawLine);
    if (!clean) return null;
    lines.push(clean);
  }

  const entry: JournalEntryPreview = {
    id: obj['id'],
    entryNumber: obj['entryNumber'],
    date: obj['date'],
    sourceLabel: obj['sourceLabel'],
    description: obj['description'],
    totalDebit: obj['totalDebit'],
    totalCredit: obj['totalCredit'],
    status: obj['status'] as EntryStatus,
    lines,
  };

  return isEntryBalanced(entry) ? entry : null;
}

export function applyPersistedEntries(
  seedEntries: readonly JournalEntryPreview[]
): JournalEntryPreview[] {
  const seedIds = new Set(seedEntries.map((e) => e.id));
  let customEntries: JournalEntryPreview[] = [];

  try {
    const rawCustom = localStorage.getItem(STORAGE_KEYS.customEntries);
    if (rawCustom) {
      const parsed = JSON.parse(rawCustom) as unknown;
      if (Array.isArray(parsed)) {
        const seen = new Set(seedIds);
        customEntries = parsed
          .map(sanitizeCustomEntry)
          .filter((e): e is JournalEntryPreview => {
            if (!e || seen.has(e.id)) return false;
            seen.add(e.id);
            return true;
          });
      }
    }
  } catch {
    customEntries = [];
  }

  const merged = [...customEntries, ...seedEntries.map((e) => ({ ...e }))];

  try {
    const rawStatus = localStorage.getItem(STORAGE_KEYS.entryStatuses);
    if (!rawStatus) return merged;
    const parsed = JSON.parse(rawStatus) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return merged;
    }

    const statusMap = parsed as Record<string, unknown>;
    return merged.map((entry) => {
      const savedStatus = statusMap[entry.id];
      if (typeof savedStatus === 'string' && VALID_ENTRY_STATUSES.has(savedStatus as EntryStatus)) {
        return { ...entry, status: savedStatus as EntryStatus };
      }
      return entry;
    });
  } catch {
    return merged;
  }
}

export function savePersistedEntries(
  entries: readonly JournalEntryPreview[],
  seedIds: ReadonlySet<string>
): void {
  try {
    const statusMap: Record<string, EntryStatus> = {};
    const customList: JournalEntryPreview[] = [];

    for (const entry of entries) {
      statusMap[entry.id] = entry.status;
      if (!seedIds.has(entry.id)) {
        customList.push(entry);
      }
    }

    localStorage.setItem(STORAGE_KEYS.entryStatuses, JSON.stringify(statusMap));
    if (customList.length > 0) {
      localStorage.setItem(STORAGE_KEYS.customEntries, JSON.stringify(customList));
    } else {
      localStorage.removeItem(STORAGE_KEYS.customEntries);
    }
  } catch {
    // Ignore storage write errors
  }
}
