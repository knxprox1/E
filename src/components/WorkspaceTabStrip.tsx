import { useEffect, useRef } from 'react';
import { Home, X } from 'lucide-react';
import { WorkspaceTab, WorkspaceTabId } from '../types/erp';

interface WorkspaceTabStripProps {
  openTabs: readonly WorkspaceTab[];
  activeTabId: WorkspaceTabId;
  dirtyTabIds: ReadonlySet<WorkspaceTabId>;
  onSelectTab: (tabId: WorkspaceTabId) => void;
  onCloseTab: (tabId: WorkspaceTabId) => void;
  onCloseAllTabs: () => void;
}

export function WorkspaceTabStrip({
  openTabs,
  activeTabId,
  dirtyTabIds,
  onSelectTab,
  onCloseTab,
  onCloseAllTabs,
}: WorkspaceTabStripProps) {
  const tabItemRefs = useRef<Map<WorkspaceTabId, HTMLElement>>(new Map());

  useEffect(() => {
    const activeEl = tabItemRefs.current.get(activeTabId);
    activeEl?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }, [activeTabId, openTabs.length]);

  const setTabRef = (tabId: WorkspaceTabId) => (el: HTMLElement | null) => {
    if (el) {
      tabItemRefs.current.set(tabId, el);
    } else {
      tabItemRefs.current.delete(tabId);
    }
  };

  return (
    <div className="relative z-20 h-[27px] px-6 erp-tab-rail border-b border-[#CBD5E1] shrink-0">
      <div className="relative z-10 h-full max-w-[1640px] mx-auto flex items-end justify-between gap-2">
        <div className="h-full flex items-end gap-1.5 overflow-x-auto min-w-0 flex-1">
          <button
            ref={setTabRef('overview')}
            type="button"
            onClick={() => onSelectTab('overview')}
            className={`inline-flex items-center gap-1.5 h-[23px] px-3 rounded-tl-[10px] rounded-tr-[3px] border border-b-0 text-xs leading-none transition-colors whitespace-nowrap shrink-0 cursor-pointer font-display ${
              activeTabId === 'overview'
                ? 'bg-white border-[#93C5FD] border-t-2 border-t-[#2563EB] text-[#1E3A8A] font-bold shadow-[0_-2px_8px_rgba(29,78,216,0.08)]'
                : 'bg-[#FCFDFF] border-[#D7E1EF] text-[#475569] hover:bg-white hover:text-[#0F172A] font-medium'
            }`}
          >
            <Home className="w-3 h-3 text-[#2563EB]" />
            <span>الرئيسية</span>
          </button>

          {openTabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const isDirty = dirtyTabIds.has(tab.id);
            return (
              <div
                key={tab.id}
                ref={setTabRef(tab.id)}
                onAuxClick={(e) => {
                  if (e.button === 1) {
                    e.preventDefault();
                    onCloseTab(tab.id);
                  }
                }}
                className={`inline-flex items-center gap-1 h-[23px] pr-2.5 pl-1 rounded-tl-[10px] rounded-tr-[3px] border border-b-0 text-xs leading-none transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white border-[#93C5FD] border-t-2 border-t-[#2563EB] text-[#1E3A8A] font-bold shadow-[0_-2px_8px_rgba(29,78,216,0.08)]'
                    : 'bg-[#FCFDFF] border-[#D7E1EF] text-[#475569] hover:bg-white hover:text-[#0F172A] font-medium'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className="h-full inline-flex items-center gap-1.5 cursor-pointer font-display"
                >
                  {isDirty && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"
                      title="تعديلات غير محفوظة"
                    />
                  )}
                  <span>{tab.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCloseTab(tab.id)}
                  aria-label={`إغلاق ${tab.title}`}
                  className="p-0.5 rounded hover:bg-rose-100 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            );
          })}
        </div>

        {openTabs.length > 1 && (
          <button
            type="button"
            onClick={onCloseAllTabs}
            className="h-[21px] mb-0.5 px-2 rounded text-[11px] font-semibold text-[#64748B] hover:text-rose-600 hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            إغلاق الكل
          </button>
        )}
      </div>
    </div>
  );
}
