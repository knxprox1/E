import React, { useMemo } from 'react';
import {
  ActiveOverlayKind,
  RibbonModuleId,
  WorkspaceTab,
  WorkspaceTabId,
} from '../types/erp';
import { RibbonMenuBar } from './RibbonMenuBar';
import { ShortcutRail } from './ShortcutRail';
import { WorkspaceTabStrip } from './WorkspaceTabStrip';

interface DesktopShellProps {
  openTabs: readonly WorkspaceTab[];
  activeTabId: WorkspaceTabId;
  activeTabModuleId?: RibbonModuleId;
  dirtyTabIds: ReadonlySet<WorkspaceTabId>;
  activeOverlay: ActiveOverlayKind;
  onOverlayChange: (overlay: ActiveOverlayKind) => void;
  onSelectTab: (tabId: WorkspaceTabId) => void;
  onOpenTab: (tabId: string) => void;
  onCloseTab: (tabId: WorkspaceTabId) => void;
  onCloseAllTabs: () => void;
  onOpenCommandPalette: () => void;
  children: React.ReactNode;
}

export function DesktopShell({
  openTabs,
  activeTabId,
  activeTabModuleId,
  dirtyTabIds,
  activeOverlay,
  onOverlayChange,
  onSelectTab,
  onOpenTab,
  onCloseTab,
  onCloseAllTabs,
  onOpenCommandPalette,
  children,
}: DesktopShellProps) {
  const openTabIds = useMemo(() => new Set(openTabs.map((t) => t.id)), [openTabs]);

  return (
    <div className="h-screen min-w-[1140px] flex flex-col overflow-hidden erp-canvas text-[#0F172A]">
      {/* Luminous Crown Prism Rim */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-l from-[#0EA5E9] via-[#2563EB] to-[#4F46E5] shrink-0"
      />

      {/* Row 1: Top Ribbon + Cohesive Cursor-Aligned Cascading Menus */}
      <RibbonMenuBar
        activeTabId={activeTabId}
        activeTabModuleId={activeTabModuleId}
        openTabIds={openTabIds}
        activeOverlay={activeOverlay}
        onOverlayChange={onOverlayChange}
        onOpenWindow={onOpenTab}
        onOpenCommandPalette={onOpenCommandPalette}
      />

      {/* Luminous Sapphire-Sky Filigree Joinery Rule */}
      <div className="relative h-px w-full erp-filigree-rule shrink-0" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-2 bg-white rounded-full flex items-center justify-center">
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
            <path
              d="M8 1 L10.2 4.5 L14 6 L10.2 7.5 L8 11 L5.8 7.5 L2 6 L5.8 4.5 Z"
              fill="#EFF5FF"
              stroke="#2563EB"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
            <circle cx="8" cy="6" r="1.4" fill="#1D4ED8" />
          </svg>
        </div>
      </div>

      {/* Row 2: Searchable & Customizable 11-Slot Quick-Access Rail */}
      <ShortcutRail
        activeTabId={activeTabId}
        activeOverlay={activeOverlay}
        onOverlayChange={onOverlayChange}
        onOpenTab={onOpenTab}
        onOpenCommandPalette={onOpenCommandPalette}
      />

      {/* Row 3: Slim Pure White Open Tabs Track */}
      <WorkspaceTabStrip
        openTabs={openTabs}
        activeTabId={activeTabId}
        dirtyTabIds={dirtyTabIds}
        onSelectTab={onSelectTab}
        onCloseTab={onCloseTab}
        onCloseAllTabs={onCloseAllTabs}
      />

      {/* Main Pure-White Workspace Viewport (Per-Tab Scroll Isolation Happens Inside Children) */}
      <main className="flex-1 min-h-0 overflow-hidden flex flex-col">{children}</main>

      {/* Unified Pure-White Daylight Footer */}
      <footer className="h-[26px] px-6 bg-white border-t border-[#E2E8F0] text-xs text-[#475569] shrink-0">
        <div className="h-full max-w-[1640px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-semibold text-[#0F172A]">مؤسسة المدار التجارية</span>
            <span className="text-[#93C5FD]" aria-hidden="true">
              ·
            </span>
            <span>السنة المالية 2026</span>
          </div>
          <div className="flex items-center gap-3 font-mono-num whitespace-nowrap">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-px text-[11px] rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]">
                F2
              </kbd>
              <span className="font-sans">فاتورة شراء</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-px text-[11px] rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]">
                F4
              </kbd>
              <span className="font-sans">نقدية الصندوق</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-px text-[11px] rounded bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]">
                Ctrl+K
              </kbd>
              <span className="font-sans">بحث الشاشات</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
