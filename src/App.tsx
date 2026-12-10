/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { DesktopShell } from './components/DesktopShell';
import { EmptyWindowShell } from './components/EmptyWindowShell';
import { OverviewTab } from './components/OverviewTab';
import { WindowErrorBoundary } from './components/WindowErrorBoundary';
import {
  ErpWorkspaceProvider,
  useErpWorkspaceActions,
  useErpWorkspaceState,
} from './context/ErpWorkspaceContext';
import { getRegisteredWindowComponent } from './data/windowRegistry';

function CloseConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = window.setTimeout(() => cancelBtnRef.current?.focus(), 10);
    return () => {
      window.clearTimeout(timer);
      previousFocus?.focus();
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/28 px-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        ref={dialogRef}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] erp-panel rounded-2xl overflow-hidden bg-white"
      >
        <div className="px-5 py-3 erp-panel-header flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </span>
          <h2 className="font-display text-sm font-bold text-[#0F172A]">{title}</h2>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-[#334155] leading-relaxed">{message}</p>

          <div className="flex items-center justify-end gap-2">
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={onCancel}
              className="px-3.5 py-1.5 text-xs font-semibold erp-asym-btn-sm erp-btn-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              إلغاء والبقاء
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-3.5 py-1.5 text-xs font-bold erp-asym-btn-sm bg-rose-600 hover:bg-rose-700 text-white border border-rose-700 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              إغلاق وتجاهل التعديلات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CloseConfirmModal() {
  const { pendingCloseConfirm } = useErpWorkspaceState();
  const { confirmPendingClose, cancelPendingClose } = useErpWorkspaceActions();
  if (!pendingCloseConfirm) return null;

  const message =
    pendingCloseConfirm.kind === 'single'
      ? `تحتوي نافذة «${pendingCloseConfirm.title}» على إدخالات غير محفوظة. هل تريد إغلاقها وتجاهل التعديلات؟`
      : `توجد تعديلات غير محفوظة في ${pendingCloseConfirm.dirtyCount} نوافذ مفتوحة. هل تريد إغلاق جميع التبويبات وتجاهل التعديلات؟`;

  return (
    <CloseConfirmDialog
      title="تأكيد الإغلاق مع وجود تعديلات"
      message={message}
      onConfirm={confirmPendingClose}
      onCancel={cancelPendingClose}
    />
  );
}

function WorkspaceNoticeBanner() {
  const { workspaceNotice } = useErpWorkspaceState();
  const { dismissNotice } = useErpWorkspaceActions();
  if (!workspaceNotice) return null;

  return (
    <div
      role="status"
      className="mx-4 mt-2.5 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs flex items-center justify-between gap-3 shrink-0 shadow-sm"
    >
      <div className="flex items-center gap-2 min-w-0">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
        <span className="font-semibold truncate">{workspaceNotice}</span>
      </div>
      <button
        type="button"
        onClick={dismissNotice}
        aria-label="إغلاق التنبيه"
        className="p-1 rounded hover:bg-amber-200/60 text-amber-800 cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function ErpWorkspaceView() {
  const {
    openTabs,
    activeTabId,
    activeTabModuleId,
    dirtyTabIds,
    entries,
    financialState,
    activeOverlay,
    commandOpen,
  } = useErpWorkspaceState();

  const {
    setActiveOverlay,
    selectTab,
    openTab,
    setTabDirty,
    closeTab,
    closeAllTabs,
    postDraftEntry,
    openCommandPalette,
    closeCommandPalette,
  } = useErpWorkspaceActions();

  return (
    <>
      <DesktopShell
        openTabs={openTabs}
        activeTabId={activeTabId}
        activeTabModuleId={activeTabModuleId}
        dirtyTabIds={dirtyTabIds}
        activeOverlay={activeOverlay}
        onOverlayChange={setActiveOverlay}
        onSelectTab={selectTab}
        onOpenTab={openTab}
        onCloseTab={closeTab}
        onCloseAllTabs={closeAllTabs}
        onOpenCommandPalette={openCommandPalette}
      >
        <WorkspaceNoticeBanner />

        <div
          className={
            activeTabId === 'overview'
              ? 'flex-1 min-h-0 overflow-y-auto px-4 py-3 flex flex-col'
              : 'hidden'
          }
          aria-hidden={activeTabId !== 'overview'}
        >
          <OverviewTab
            entries={entries}
            financialState={financialState}
            onPostDraft={postDraftEntry}
            onOpenTab={openTab}
          />
        </div>

        {openTabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          const LazyScreen = getRegisteredWindowComponent(tab.id);
          return (
            <div
              key={tab.id}
              className={
                isActive
                  ? 'flex-1 min-h-0 overflow-y-auto px-4 py-3 flex flex-col'
                  : 'hidden'
              }
              aria-hidden={!isActive}
            >
              <WindowErrorBoundary
                windowTitle={tab.title}
                onCloseWindow={() => closeTab(tab.id)}
              >
                <Suspense
                  fallback={
                    <div className="w-full max-w-[1640px] mx-auto flex-1 flex items-center justify-center text-xs text-[#64748B]">
                      جارٍ تهيئة النافذة...
                    </div>
                  }
                >
                  {LazyScreen ? (
                    <LazyScreen
                      tab={tab}
                      onGoHome={() => selectTab('overview')}
                      onCloseWindow={closeTab}
                      onDirtyChange={setTabDirty}
                    />
                  ) : (
                    <EmptyWindowShell
                      tab={tab}
                      onGoHome={() => selectTab('overview')}
                      onCloseWindow={closeTab}
                    />
                  )}
                </Suspense>
              </WindowErrorBoundary>
            </div>
          );
        })}
      </DesktopShell>

      <CommandPaletteModal
        open={commandOpen}
        onClose={closeCommandPalette}
        onOpenTab={openTab}
      />

      <CloseConfirmModal />
    </>
  );
}

export default function App() {
  return (
    <ErpWorkspaceProvider>
      <ErpWorkspaceView />
    </ErpWorkspaceProvider>
  );
}
