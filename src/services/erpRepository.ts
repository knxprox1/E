import { ADAPTIVE_ACCOUNT_SEEDS, SAMPLE_JOURNAL_ENTRIES } from '../data/seedLedger';
import { AdaptiveAccountSeed, JournalEntryPreview, WorkspaceTab, WorkspaceTabId } from '../types/erp';
import {
  applyPersistedEntries,
  loadPersistedWorkspace,
  loadShortcutSlots,
  savePersistedEntries,
  savePersistedWorkspace,
  saveShortcutSlots,
} from '../utils/storage';

const SEED_ENTRY_IDS = new Set(SAMPLE_JOURNAL_ENTRIES.map((e) => e.id));

export interface ErpDataRepository {
  loadWorkspace: () => { openTabs: WorkspaceTab[]; activeTabId: WorkspaceTabId };
  saveWorkspace: (openTabs: readonly WorkspaceTab[], activeTabId: WorkspaceTabId) => void;
  loadShortcutSlots: (validPresetIds: ReadonlySet<string>) => (string | null)[];
  saveShortcutSlots: (slots: readonly (string | null)[]) => void;
  getAccountSeeds: () => readonly AdaptiveAccountSeed[];
  getBaselineEntries: () => readonly JournalEntryPreview[];
  loadEntries: () => JournalEntryPreview[];
  saveEntries: (entries: readonly JournalEntryPreview[]) => void;
}

export const localErpRepository: ErpDataRepository = {
  loadWorkspace: loadPersistedWorkspace,
  saveWorkspace: savePersistedWorkspace,
  loadShortcutSlots,
  saveShortcutSlots,
  getAccountSeeds: () => ADAPTIVE_ACCOUNT_SEEDS,
  getBaselineEntries: () => SAMPLE_JOURNAL_ENTRIES,
  loadEntries: () => applyPersistedEntries(SAMPLE_JOURNAL_ENTRIES),
  saveEntries: (entries) => savePersistedEntries(entries, SEED_ENTRY_IDS),
};
