// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ErpWorkspaceProvider,
  useErpWorkspace,
  useErpWorkspaceActions,
  workspaceReducer,
  type WorkspaceState,
} from '../ErpWorkspaceContext';
import { SAMPLE_JOURNAL_ENTRIES } from '../../data/seedLedger';
import { JournalEntryPreview } from '../../types/erp';
import { applyPersistedEntries, MAX_OPEN_TABS, STORAGE_KEYS } from '../../utils/storage';

describe('ErpWorkspaceContext & Window Lifecycle', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens registered tabs atomically and ignores unregistered window IDs', () => {
    const { result } = renderHook(() => useErpWorkspace(), {
      wrapper: ErpWorkspaceProvider,
    });

    expect(result.current.activeTabId).toBe('overview');
    expect(result.current.openTabs).toHaveLength(0);

    act(() => {
      result.current.openTab('trade-purchase-inv');
    });

    expect(result.current.activeTabId).toBe('trade-purchase-inv');
    expect(result.current.openTabs).toHaveLength(1);

    act(() => {
      result.current.openTab('non-existent-fake-screen');
    });

    expect(result.current.activeTabId).toBe('trade-purchase-inv');
    expect(result.current.openTabs).toHaveLength(1);
  });

  it('closes active tab atomically and switches to previous tab cleanly', () => {
    const { result } = renderHook(() => useErpWorkspace(), {
      wrapper: ErpWorkspaceProvider,
    });

    act(() => {
      result.current.openTab('trade-purchase-inv');
      result.current.openTab('ledger-journal-entries');
    });
    expect(result.current.activeTabId).toBe('ledger-journal-entries');

    act(() => {
      result.current.closeTab('ledger-journal-entries');
    });
    expect(result.current.activeTabId).toBe('trade-purchase-inv');
    expect(result.current.openTabs).toHaveLength(1);
  });

  it('protects dirty tabs with pending confirmation and supports cancel or confirm', () => {
    const { result } = renderHook(() => useErpWorkspace(), {
      wrapper: ErpWorkspaceProvider,
    });

    act(() => {
      result.current.openTab('pos-direct-sale');
      result.current.setTabDirty('pos-direct-sale', true);
    });

    act(() => {
      result.current.closeTab('pos-direct-sale');
    });

    expect(result.current.openTabs).toHaveLength(1);
    expect(result.current.pendingCloseConfirm?.kind).toBe('single');
    expect(result.current.activeOverlay).toBe('close-confirm');

    act(() => {
      result.current.cancelPendingClose();
    });
    expect(result.current.openTabs).toHaveLength(1);
    expect(result.current.pendingCloseConfirm).toBeNull();
    expect(result.current.activeOverlay).toBe('none');

    act(() => {
      result.current.closeTab('pos-direct-sale');
    });
    act(() => {
      result.current.confirmPendingClose();
    });
    expect(result.current.openTabs).toHaveLength(0);
    expect(result.current.activeTabId).toBe('overview');
    expect(result.current.dirtyTabIds.size).toBe(0);
  });

  it('evicts oldest clean inactive tab at max limit, but refuses silent eviction when all tabs are dirty', () => {
    const tabIds = [
      'sysadmin-db-create',
      'sysadmin-db-open',
      'sysadmin-db-backup',
      'sysadmin-db-restore',
      'sysadmin-db-settings',
      'sysadmin-db-update',
      'sysadmin-about',
      'ledger-coa',
      'ledger-currencies',
      'ledger-fx-rates',
      'ledger-cashboxes',
      'ledger-groups',
    ] as const;
    expect(tabIds).toHaveLength(MAX_OPEN_TABS);

    let state: WorkspaceState = {
      openTabs: [],
      activeTabId: 'overview',
      dirtyTabIds: [],
      entries: SAMPLE_JOURNAL_ENTRIES,
      activeOverlay: 'none',
      pendingCloseConfirm: null,
      workspaceNotice: null,
    };

    for (const id of tabIds) {
      state = workspaceReducer(state, { type: 'OPEN_TAB', rawTabId: id });
    }
    expect(state.openTabs).toHaveLength(MAX_OPEN_TABS);

    // Mark all 12 dirty -> opening a 13th MUST refuse silent eviction and emit notice
    for (const id of tabIds) {
      state = workspaceReducer(state, { type: 'SET_TAB_DIRTY', tabId: id, dirty: true });
    }
    const blocked = workspaceReducer(state, { type: 'OPEN_TAB', rawTabId: 'trade-purchase-inv' });
    expect(blocked.openTabs).toHaveLength(MAX_OPEN_TABS);
    expect(blocked.openTabs.some((t) => t.id === 'trade-purchase-inv')).toBe(false);
    expect(blocked.workspaceNotice).not.toBeNull();

    // Mark tab #2 clean -> tab #1 is dirty so tab #2 should be cleanly evicted
    let unblocked = workspaceReducer(blocked, {
      type: 'SET_TAB_DIRTY',
      tabId: 'sysadmin-db-open',
      dirty: false,
    });
    unblocked = workspaceReducer(unblocked, { type: 'OPEN_TAB', rawTabId: 'trade-purchase-inv' });
    expect(unblocked.openTabs).toHaveLength(MAX_OPEN_TABS);
    expect(unblocked.openTabs.some((t) => t.id === 'sysadmin-db-create')).toBe(true);
    expect(unblocked.openTabs.some((t) => t.id === 'sysadmin-db-open')).toBe(false);
    expect(unblocked.openTabs.some((t) => t.id === 'trade-purchase-inv')).toBe(true);
    expect(unblocked.workspaceNotice).toBeNull();
  });

  it('guards F2-F9 hotkeys against editable inputs, modifiers (Alt+F4), and open modals', () => {
    const { result } = renderHook(() => useErpWorkspace(), {
      wrapper: ErpWorkspaceProvider,
    });

    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    // Ignored when focused inside input
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true }));
    });
    expect(result.current.openTabs).toHaveLength(0);

    // Ignored with Alt+F4 modifier
    document.body.focus();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F4', altKey: true }));
    });
    expect(result.current.openTabs).toHaveLength(0);

    // Ignored when Command Palette is open via Ctrl+K
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
    });
    expect(result.current.commandOpen).toBe(true);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2' }));
    });
    expect(result.current.openTabs).toHaveLength(0);

    // Close Command Palette with Escape, then F2 works normally
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(result.current.commandOpen).toBe(false);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2' }));
    });
    expect(result.current.activeTabId).toBe('trade-purchase-inv');

    document.body.removeChild(input);
  });

  it('keeps action callbacks reference-stable across tab switches', () => {
    const { result } = renderHook(
      () => ({
        state: useErpWorkspace(),
        actions: useErpWorkspaceActions(),
      }),
      { wrapper: ErpWorkspaceProvider }
    );

    const initialOpenTabRef = result.current.actions.openTab;
    const initialCloseTabRef = result.current.actions.closeTab;

    act(() => {
      result.current.actions.openTab('checks-incoming');
      result.current.actions.setTabDirty('checks-incoming', true);
    });

    expect(result.current.actions.openTab).toBe(initialOpenTabRef);
    expect(result.current.actions.closeTab).toBe(initialCloseTabRef);
  });

  it('adds balanced custom journal entries, rejects unbalanced ones with notice, and reverses POSTED entries', () => {
    const { result } = renderHook(
      () => ({
        state: useErpWorkspace(),
        actions: useErpWorkspaceActions(),
      }),
      { wrapper: ErpWorkspaceProvider }
    );

    const unbalancedEntry: JournalEntryPreview = {
      id: 'je-bad-1',
      entryNumber: 'JV-ERR-01',
      date: '2026-12-10',
      sourceLabel: 'اختبار',
      description: 'قيد غير متوازن',
      totalDebit: 500,
      totalCredit: 400,
      status: 'POSTED',
      lines: [
        { accountCode: '1101', accountName: 'الصندوق', debit: 500, credit: 0, memo: '' },
        { accountCode: '4101', accountName: 'المبيعات', debit: 0, credit: 400, memo: '' },
      ],
    };

    let accepted = true;
    act(() => {
      accepted = result.current.actions.addJournalEntry(unbalancedEntry);
    });
    expect(accepted).toBe(false);
    expect(result.current.state.entries.some((e) => e.id === 'je-bad-1')).toBe(false);
    expect(result.current.state.workspaceNotice).not.toBeNull();

    const balancedEntry: JournalEntryPreview = {
      id: 'je-ok-1',
      entryNumber: 'JV-2026-9950',
      date: '2026-12-10',
      sourceLabel: 'سند قبض',
      description: 'تحصيل نقدي متوازن',
      totalDebit: 1500,
      totalCredit: 1500,
      status: 'POSTED',
      lines: [
        { accountCode: '1101', accountName: 'الصندوق', debit: 1500, credit: 0, memo: 'قبض' },
        { accountCode: '1103', accountName: 'العملاء', debit: 0, credit: 1500, memo: 'سداد' },
      ],
    };

    act(() => {
      accepted = result.current.actions.addJournalEntry(balancedEntry);
    });
    expect(accepted).toBe(true);
    expect(result.current.state.entries.some((e) => e.id === 'je-ok-1')).toBe(true);
    expect(result.current.state.financialState.liveDeltaCount).toBe(1);

    act(() => {
      result.current.actions.reverseEntry('je-ok-1');
    });
    expect(result.current.state.entries.find((e) => e.id === 'je-ok-1')?.status).toBe('REVERSED');
    expect(result.current.state.financialState.liveDeltaCount).toBe(0);
  });

  it('rejects malformed or unbalanced custom entries in storage and syncs valid StorageEvents across tabs', () => {
    localStorage.setItem(
      STORAGE_KEYS.customEntries,
      JSON.stringify([
        { id: 'corrupt-1', totalDebit: 100, totalCredit: 50, status: 'POSTED', lines: [] },
        {
          id: 'valid-custom-1',
          entryNumber: 'JV-2026-9960',
          date: '2026-12-10',
          sourceLabel: 'يدوي',
          description: 'قيد مخصص سليم',
          totalDebit: 250,
          totalCredit: 250,
          status: 'POSTED',
          lines: [
            { accountCode: '1101', accountName: 'الصندوق', debit: 250, credit: 0, memo: '' },
            { accountCode: '4101', accountName: 'المبيعات', debit: 0, credit: 250, memo: '' },
          ],
        },
      ])
    );

    const hydrated = applyPersistedEntries(SAMPLE_JOURNAL_ENTRIES);
    expect(hydrated.some((e) => e.id === 'corrupt-1')).toBe(false);
    expect(hydrated.some((e) => e.id === 'valid-custom-1')).toBe(true);

    localStorage.clear();
    const { result } = renderHook(() => useErpWorkspace(), {
      wrapper: ErpWorkspaceProvider,
    });

    const syncedStatuses: Record<string, string> = {};
    for (const entry of SAMPLE_JOURNAL_ENTRIES) {
      syncedStatuses[entry.id] = entry.id === 'je-1038' ? 'POSTED' : entry.status;
    }
    localStorage.setItem(STORAGE_KEYS.entryStatuses, JSON.stringify(syncedStatuses));

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: STORAGE_KEYS.entryStatuses,
          newValue: JSON.stringify(syncedStatuses),
        })
      );
    });

    expect(result.current.entries.find((e) => e.id === 'je-1038')?.status).toBe('POSTED');
  });
});
