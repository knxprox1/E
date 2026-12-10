import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import {
  isRegisteredWindowId,
  matchShortcutCombo,
  normalizeWindowId,
  resolveWorkspaceTab,
} from '../data/erpMenuCatalog';
import {
  computeAdaptiveFinancialState,
  isEntryBalanced,
} from '../engine/accountingEngine';
import { localErpRepository, type ErpDataRepository } from '../services/erpRepository';
import {
  ActiveOverlayKind,
  AdaptiveFinancialState,
  JournalEntryPreview,
  RibbonModuleId,
  WorkspaceTab,
  WorkspaceTabId,
} from '../types/erp';
import { MAX_OPEN_TABS, STORAGE_KEYS } from '../utils/storage';

export type PendingCloseConfirm =
  | { kind: 'single'; tabId: WorkspaceTabId; title: string }
  | { kind: 'all'; dirtyCount: number }
  | null;

export interface WorkspaceState {
  openTabs: WorkspaceTab[];
  activeTabId: WorkspaceTabId;
  dirtyTabIds: WorkspaceTabId[];
  entries: JournalEntryPreview[];
  activeOverlay: ActiveOverlayKind;
  pendingCloseConfirm: PendingCloseConfirm;
  workspaceNotice: string | null;
}

export type WorkspaceAction =
  | { type: 'SELECT_TAB'; tabId: WorkspaceTabId }
  | { type: 'OPEN_TAB'; rawTabId: string }
  | { type: 'SET_TAB_DIRTY'; tabId: WorkspaceTabId; dirty: boolean }
  | { type: 'CLOSE_TAB'; tabId: WorkspaceTabId }
  | { type: 'CLOSE_ALL_TABS' }
  | { type: 'CONFIRM_PENDING_CLOSE' }
  | { type: 'CANCEL_PENDING_CLOSE' }
  | { type: 'DISMISS_NOTICE' }
  | { type: 'POST_DRAFT_ENTRY'; entryId: string }
  | { type: 'REVERSE_ENTRY'; entryId: string }
  | { type: 'ADD_JOURNAL_ENTRY'; entry: JournalEntryPreview }
  | {
      type: 'SYNC_WORKSPACE_FROM_STORAGE';
      openTabs: WorkspaceTab[];
      activeTabId: WorkspaceTabId;
    }
  | { type: 'SYNC_ENTRIES_FROM_STORAGE'; entries: JournalEntryPreview[] }
  | { type: 'SET_OVERLAY'; overlay: ActiveOverlayKind }
  | { type: 'TOGGLE_COMMAND_PALETTE' }
  | { type: 'CLOSE_COMMAND_PALETTE' }
  | { type: 'HANDLE_ESCAPE' };

function createInitialWorkspaceState(repo: ErpDataRepository): WorkspaceState {
  const initial = repo.loadWorkspace();
  return {
    openTabs: initial.openTabs,
    activeTabId: initial.activeTabId,
    dirtyTabIds: [],
    entries: repo.loadEntries(),
    activeOverlay: 'none',
    pendingCloseConfirm: null,
    workspaceNotice: null,
  };
}

export function workspaceReducer(
  state: WorkspaceState,
  action: WorkspaceAction
): WorkspaceState {
  switch (action.type) {
    case 'SELECT_TAB': {
      const nextOverlay =
        state.activeOverlay === 'ribbon' || state.activeOverlay === 'shortcut-picker'
          ? 'none'
          : state.activeOverlay;
      if (state.activeTabId === action.tabId && state.activeOverlay === nextOverlay) {
        return state;
      }
      return {
        ...state,
        activeTabId: action.tabId,
        activeOverlay: nextOverlay,
        workspaceNotice: null,
      };
    }

    case 'OPEN_TAB': {
      if (!isRegisteredWindowId(action.rawTabId)) return state;
      const normalized = normalizeWindowId(action.rawTabId);
      if (!normalized) return state;

      const resolved = resolveWorkspaceTab(normalized);
      if (resolved.id === 'overview') {
        return {
          ...state,
          activeTabId: 'overview',
          activeOverlay: 'none',
          workspaceNotice: null,
        };
      }

      const alreadyOpen = state.openTabs.some((t) => t.id === resolved.id);
      if (alreadyOpen) {
        return {
          ...state,
          activeTabId: resolved.id,
          activeOverlay: 'none',
          workspaceNotice: null,
        };
      }

      if (state.openTabs.length < MAX_OPEN_TABS) {
        return {
          ...state,
          openTabs: [...state.openTabs, resolved],
          activeTabId: resolved.id,
          activeOverlay: 'none',
          workspaceNotice: null,
        };
      }

      // Evict oldest clean & inactive tab only — never silently discard unsaved edits
      const dirtySet = new Set(state.dirtyTabIds);
      const evictIdx = state.openTabs.findIndex(
        (t) => t.id !== state.activeTabId && !dirtySet.has(t.id)
      );

      if (evictIdx === -1) {
        return {
          ...state,
          activeOverlay: 'none',
          workspaceNotice: `تم بلوغ الحد الأقصى (${MAX_OPEN_TABS} تبويباً) وجميعها تحتوي على تعديلات غير محفوظة؛ احفظ أو أغلق إحدى النوافذ أولاً.`,
        };
      }

      const nextTabs = [...state.openTabs];
      nextTabs.splice(evictIdx, 1);
      nextTabs.push(resolved);
      return {
        ...state,
        openTabs: nextTabs,
        activeTabId: resolved.id,
        activeOverlay: 'none',
        workspaceNotice: null,
      };
    }

    case 'SET_TAB_DIRTY': {
      const has = state.dirtyTabIds.includes(action.tabId);
      if (has === action.dirty) return state;
      return {
        ...state,
        dirtyTabIds: action.dirty
          ? [...state.dirtyTabIds, action.tabId]
          : state.dirtyTabIds.filter((id) => id !== action.tabId),
      };
    }

    case 'CLOSE_TAB': {
      const targetTab = state.openTabs.find((t) => t.id === action.tabId);
      if (!targetTab) return state;

      if (state.dirtyTabIds.includes(action.tabId)) {
        return {
          ...state,
          pendingCloseConfirm: {
            kind: 'single',
            tabId: action.tabId,
            title: targetTab.title,
          },
          activeOverlay: 'close-confirm',
        };
      }

      const nextTabs = state.openTabs.filter((t) => t.id !== action.tabId);
      const nextActive =
        state.activeTabId === action.tabId
          ? (nextTabs[nextTabs.length - 1]?.id ?? 'overview')
          : state.activeTabId;

      return {
        ...state,
        openTabs: nextTabs,
        activeTabId: nextActive,
        workspaceNotice: null,
      };
    }

    case 'CLOSE_ALL_TABS': {
      if (state.dirtyTabIds.length > 0) {
        return {
          ...state,
          pendingCloseConfirm: {
            kind: 'all',
            dirtyCount: state.dirtyTabIds.length,
          },
          activeOverlay: 'close-confirm',
        };
      }

      return {
        ...state,
        openTabs: [],
        activeTabId: 'overview',
        workspaceNotice: null,
      };
    }

    case 'CONFIRM_PENDING_CLOSE': {
      if (!state.pendingCloseConfirm) return state;
      if (state.pendingCloseConfirm.kind === 'single') {
        const closingId = state.pendingCloseConfirm.tabId;
        const nextTabs = state.openTabs.filter((t) => t.id !== closingId);
        const nextActive =
          state.activeTabId === closingId
            ? (nextTabs[nextTabs.length - 1]?.id ?? 'overview')
            : state.activeTabId;
        return {
          ...state,
          openTabs: nextTabs,
          activeTabId: nextActive,
          dirtyTabIds: state.dirtyTabIds.filter((id) => id !== closingId),
          pendingCloseConfirm: null,
          activeOverlay: 'none',
          workspaceNotice: null,
        };
      }

      return {
        ...state,
        openTabs: [],
        activeTabId: 'overview',
        dirtyTabIds: [],
        pendingCloseConfirm: null,
        activeOverlay: 'none',
        workspaceNotice: null,
      };
    }

    case 'CANCEL_PENDING_CLOSE': {
      return {
        ...state,
        pendingCloseConfirm: null,
        activeOverlay: 'none',
      };
    }

    case 'DISMISS_NOTICE': {
      return state.workspaceNotice === null ? state : { ...state, workspaceNotice: null };
    }

    case 'POST_DRAFT_ENTRY': {
      let changed = false;
      const nextEntries = state.entries.map((entry) => {
        if (entry.id === action.entryId && entry.status === 'DRAFT' && isEntryBalanced(entry)) {
          changed = true;
          return { ...entry, status: 'POSTED' as const };
        }
        return entry;
      });
      return changed ? { ...state, entries: nextEntries } : state;
    }

    case 'REVERSE_ENTRY': {
      let changed = false;
      const nextEntries = state.entries.map((entry) => {
        if (entry.id === action.entryId && entry.status === 'POSTED') {
          changed = true;
          return { ...entry, status: 'REVERSED' as const };
        }
        return entry;
      });
      return changed ? { ...state, entries: nextEntries } : state;
    }

    case 'ADD_JOURNAL_ENTRY': {
      if (!isEntryBalanced(action.entry)) {
        return {
          ...state,
          workspaceNotice: `تعذّر حفظ القيد ${action.entry.entryNumber}: إجمالي المدين يجب أن يساوي إجمالي الدائن.`,
        };
      }
      if (state.entries.some((e) => e.id === action.entry.id)) {
        return state;
      }
      return {
        ...state,
        entries: [action.entry, ...state.entries],
        workspaceNotice: null,
      };
    }

    case 'SYNC_WORKSPACE_FROM_STORAGE': {
      const dirtyTabs = state.openTabs.filter((t) => state.dirtyTabIds.includes(t.id));
      const merged = [...action.openTabs];
      for (const dirty of dirtyTabs) {
        if (!merged.some((t) => t.id === dirty.id)) {
          merged.push(dirty);
        }
      }
      const nextActive =
        action.activeTabId === 'overview' || merged.some((t) => t.id === action.activeTabId)
          ? action.activeTabId
          : state.activeTabId;
      return {
        ...state,
        openTabs: merged,
        activeTabId: nextActive,
      };
    }

    case 'SYNC_ENTRIES_FROM_STORAGE': {
      return {
        ...state,
        entries: action.entries,
      };
    }

    case 'SET_OVERLAY': {
      if (state.activeOverlay === action.overlay) return state;
      return {
        ...state,
        activeOverlay: action.overlay,
        pendingCloseConfirm:
          action.overlay === 'close-confirm' ? state.pendingCloseConfirm : null,
      };
    }

    case 'TOGGLE_COMMAND_PALETTE': {
      return {
        ...state,
        activeOverlay:
          state.activeOverlay === 'command-palette' ? 'none' : 'command-palette',
        pendingCloseConfirm: null,
      };
    }

    case 'CLOSE_COMMAND_PALETTE': {
      return state.activeOverlay === 'command-palette'
        ? { ...state, activeOverlay: 'none' }
        : state;
    }

    case 'HANDLE_ESCAPE': {
      if (state.pendingCloseConfirm) {
        return {
          ...state,
          pendingCloseConfirm: null,
          activeOverlay: 'none',
        };
      }
      if (state.activeOverlay !== 'none') {
        return {
          ...state,
          activeOverlay: 'none',
        };
      }
      return state;
    }
  }
}

export interface ErpWorkspaceStateValue {
  openTabs: WorkspaceTab[];
  activeTabId: WorkspaceTabId;
  activeTabMeta: WorkspaceTab;
  activeTabModuleId: RibbonModuleId;
  dirtyTabIds: ReadonlySet<WorkspaceTabId>;
  entries: JournalEntryPreview[];
  financialState: AdaptiveFinancialState;
  activeOverlay: ActiveOverlayKind;
  commandOpen: boolean;
  pendingCloseConfirm: PendingCloseConfirm;
  workspaceNotice: string | null;
}

export interface ErpWorkspaceActionsValue {
  setActiveOverlay: (overlay: ActiveOverlayKind) => void;
  selectTab: (tabId: WorkspaceTabId) => void;
  openTab: (rawTabId: string) => void;
  setTabDirty: (tabId: WorkspaceTabId, dirty: boolean) => void;
  closeTab: (tabId: WorkspaceTabId) => void;
  closeAllTabs: () => void;
  confirmPendingClose: () => void;
  cancelPendingClose: () => void;
  dismissNotice: () => void;
  postDraftEntry: (entryId: string) => void;
  reverseEntry: (entryId: string) => void;
  addJournalEntry: (entry: JournalEntryPreview) => boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;
}

export type ErpWorkspaceContextValue = ErpWorkspaceStateValue & ErpWorkspaceActionsValue;

const ErpWorkspaceStateContext = createContext<ErpWorkspaceStateValue | null>(null);
const ErpWorkspaceActionsContext = createContext<ErpWorkspaceActionsValue | null>(null);

function isEditableElementFocused(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

interface ErpWorkspaceProviderProps {
  children: ReactNode;
  repository?: ErpDataRepository;
}

export function ErpWorkspaceProvider({
  children,
  repository = localErpRepository,
}: ErpWorkspaceProviderProps) {
  const [state, dispatch] = useReducer(workspaceReducer, repository, createInitialWorkspaceState);

  const activeOverlayRef = useRef<ActiveOverlayKind>(state.activeOverlay);
  const lastSavedWorkspaceSigRef = useRef<string>('');
  const lastSavedEntriesSigRef = useRef<string>('');

  useEffect(() => {
    activeOverlayRef.current = state.activeOverlay;
  }, [state.activeOverlay]);

  useEffect(() => {
    const sig = JSON.stringify({
      ids: state.openTabs.map((t) => t.id),
      activeTabId: state.activeTabId,
    });
    if (sig === lastSavedWorkspaceSigRef.current) return;
    lastSavedWorkspaceSigRef.current = sig;
    repository.saveWorkspace(state.openTabs, state.activeTabId);
  }, [repository, state.openTabs, state.activeTabId]);

  useEffect(() => {
    const sig = JSON.stringify(state.entries.map((e) => `${e.id}:${e.status}`));
    if (sig === lastSavedEntriesSigRef.current) return;
    lastSavedEntriesSigRef.current = sig;
    repository.saveEntries(state.entries);
  }, [repository, state.entries]);

  // Cross-browser-tab synchronization listener
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.workspace) {
        const synced = repository.loadWorkspace();
        lastSavedWorkspaceSigRef.current = JSON.stringify({
          ids: synced.openTabs.map((t) => t.id),
          activeTabId: synced.activeTabId,
        });
        dispatch({
          type: 'SYNC_WORKSPACE_FROM_STORAGE',
          openTabs: synced.openTabs,
          activeTabId: synced.activeTabId,
        });
      } else if (
        e.key === STORAGE_KEYS.entryStatuses ||
        e.key === STORAGE_KEYS.customEntries
      ) {
        const syncedEntries = repository.loadEntries();
        lastSavedEntriesSigRef.current = JSON.stringify(
          syncedEntries.map((entry) => `${entry.id}:${entry.status}`)
        );
        dispatch({
          type: 'SYNC_ENTRIES_FROM_STORAGE',
          entries: syncedEntries,
        });
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [repository]);

  // Protect browser refresh / tab close when unsaved edits exist
  useEffect(() => {
    if (state.dirtyTabIds.length === 0) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [state.dirtyTabIds.length]);

  const activeTabMeta = useMemo(
    () =>
      state.openTabs.find((t) => t.id === state.activeTabId) ??
      resolveWorkspaceTab(state.activeTabId),
    [state.openTabs, state.activeTabId]
  );

  useEffect(() => {
    const title = state.activeTabId === 'overview' ? 'الرئيسية' : activeTabMeta.title;
    document.title = `${title} — ميزان برو`;
  }, [state.activeTabId, activeTabMeta.title]);

  // Single lifetime global keyboard handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
        return;
      }

      if (e.key === 'Escape') {
        if (activeOverlayRef.current !== 'none') {
          e.preventDefault();
          dispatch({ type: 'HANDLE_ESCAPE' });
        }
        return;
      }

      if (activeOverlayRef.current !== 'none' || isEditableElementFocused(e.target)) {
        return;
      }

      const targetTab = matchShortcutCombo(e);
      if (targetTab) {
        e.preventDefault();
        dispatch({ type: 'OPEN_TAB', rawTabId: targetTab });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setActiveOverlay = useCallback(
    (overlay: ActiveOverlayKind) => dispatch({ type: 'SET_OVERLAY', overlay }),
    []
  );
  const selectTab = useCallback(
    (tabId: WorkspaceTabId) => dispatch({ type: 'SELECT_TAB', tabId }),
    []
  );
  const openTab = useCallback(
    (rawTabId: string) => dispatch({ type: 'OPEN_TAB', rawTabId }),
    []
  );
  const setTabDirty = useCallback(
    (tabId: WorkspaceTabId, dirty: boolean) => dispatch({ type: 'SET_TAB_DIRTY', tabId, dirty }),
    []
  );
  const closeTab = useCallback(
    (tabId: WorkspaceTabId) => dispatch({ type: 'CLOSE_TAB', tabId }),
    []
  );
  const closeAllTabs = useCallback(() => dispatch({ type: 'CLOSE_ALL_TABS' }), []);
  const confirmPendingClose = useCallback(
    () => dispatch({ type: 'CONFIRM_PENDING_CLOSE' }),
    []
  );
  const cancelPendingClose = useCallback(
    () => dispatch({ type: 'CANCEL_PENDING_CLOSE' }),
    []
  );
  const dismissNotice = useCallback(() => dispatch({ type: 'DISMISS_NOTICE' }), []);
  const postDraftEntry = useCallback(
    (entryId: string) => dispatch({ type: 'POST_DRAFT_ENTRY', entryId }),
    []
  );
  const reverseEntry = useCallback(
    (entryId: string) => dispatch({ type: 'REVERSE_ENTRY', entryId }),
    []
  );
  const addJournalEntry = useCallback((entry: JournalEntryPreview): boolean => {
    const valid = isEntryBalanced(entry);
    dispatch({ type: 'ADD_JOURNAL_ENTRY', entry });
    return valid;
  }, []);
  const openCommandPalette = useCallback(
    () => dispatch({ type: 'SET_OVERLAY', overlay: 'command-palette' }),
    []
  );
  const closeCommandPalette = useCallback(
    () => dispatch({ type: 'CLOSE_COMMAND_PALETTE' }),
    []
  );
  const toggleCommandPalette = useCallback(
    () => dispatch({ type: 'TOGGLE_COMMAND_PALETTE' }),
    []
  );

  const actionsValue = useMemo<ErpWorkspaceActionsValue>(
    () => ({
      setActiveOverlay,
      selectTab,
      openTab,
      setTabDirty,
      closeTab,
      closeAllTabs,
      confirmPendingClose,
      cancelPendingClose,
      dismissNotice,
      postDraftEntry,
      reverseEntry,
      addJournalEntry,
      openCommandPalette,
      closeCommandPalette,
      toggleCommandPalette,
    }),
    [
      setActiveOverlay,
      selectTab,
      openTab,
      setTabDirty,
      closeTab,
      closeAllTabs,
      confirmPendingClose,
      cancelPendingClose,
      dismissNotice,
      postDraftEntry,
      reverseEntry,
      addJournalEntry,
      openCommandPalette,
      closeCommandPalette,
      toggleCommandPalette,
    ]
  );

  const dirtyTabIdsSet = useMemo<ReadonlySet<WorkspaceTabId>>(
    () => new Set(state.dirtyTabIds),
    [state.dirtyTabIds]
  );

  const financialState = useMemo(
    () =>
      computeAdaptiveFinancialState(
        state.entries,
        repository.getAccountSeeds(),
        repository.getBaselineEntries()
      ),
    [repository, state.entries]
  );

  const stateValue = useMemo<ErpWorkspaceStateValue>(
    () => ({
      openTabs: state.openTabs,
      activeTabId: state.activeTabId,
      activeTabMeta,
      activeTabModuleId: activeTabMeta.moduleId,
      dirtyTabIds: dirtyTabIdsSet,
      entries: state.entries,
      financialState,
      activeOverlay: state.activeOverlay,
      commandOpen: state.activeOverlay === 'command-palette',
      pendingCloseConfirm: state.pendingCloseConfirm,
      workspaceNotice: state.workspaceNotice,
    }),
    [
      state.openTabs,
      state.activeTabId,
      activeTabMeta,
      dirtyTabIdsSet,
      state.entries,
      financialState,
      state.activeOverlay,
      state.pendingCloseConfirm,
      state.workspaceNotice,
    ]
  );

  return (
    <ErpWorkspaceActionsContext.Provider value={actionsValue}>
      <ErpWorkspaceStateContext.Provider value={stateValue}>
        {children}
      </ErpWorkspaceStateContext.Provider>
    </ErpWorkspaceActionsContext.Provider>
  );
}

export function useErpWorkspaceState(): ErpWorkspaceStateValue {
  const ctx = useContext(ErpWorkspaceStateContext);
  if (!ctx) {
    throw new Error('useErpWorkspaceState must be used inside ErpWorkspaceProvider');
  }
  return ctx;
}

export function useErpWorkspaceActions(): ErpWorkspaceActionsValue {
  const ctx = useContext(ErpWorkspaceActionsContext);
  if (!ctx) {
    throw new Error('useErpWorkspaceActions must be used inside ErpWorkspaceProvider');
  }
  return ctx;
}

export function useErpWorkspace(): ErpWorkspaceContextValue {
  return {
    ...useErpWorkspaceState(),
    ...useErpWorkspaceActions(),
  };
}
