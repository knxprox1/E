import { ArrowRight, X } from 'lucide-react';
import { MODULE_DISPLAY_LABELS } from '../data/erpMenuCatalog';
import { WorkspaceTab, WorkspaceTabId } from '../types/erp';
import { ErpEmblemIcon } from './ErpEmblemIcons';
import { ErpModuleIcon } from './ErpRibbonIcons';

interface EmptyWindowShellProps {
  tab: WorkspaceTab;
  onGoHome: () => void;
  onCloseWindow: (tabId: WorkspaceTabId) => void;
}

export function EmptyWindowShell({
  tab,
  onGoHome,
  onCloseWindow,
}: EmptyWindowShellProps) {
  const moduleLabel = MODULE_DISPLAY_LABELS[tab.moduleId];
  const emblemId =
    tab.moduleId === 'pos'
      ? 'pos'
      : tab.moduleId === 'security'
      ? 'license'
      : tab.moduleId === 'quickrun'
      ? 'sysadmin'
      : tab.moduleId;

  return (
    <div className="w-full max-w-[1640px] mx-auto flex-1 flex flex-col min-h-full">
      <section className="erp-panel rounded-2xl overflow-hidden flex-1 flex flex-col">
        {/* Subtle Luminous Sapphire Top Edge */}
        <div
          aria-hidden="true"
          className="h-[2.5px] w-full bg-gradient-to-l from-[#0EA5E9] via-[#2563EB] to-[#4F46E5]"
        />

        {/* Clean Porcelain Window Header */}
        <header className="px-6 py-3.5 erp-panel-header flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 erp-asym-btn-sm bg-white border border-[#BFD5F5] shadow-[inset_0_1px_0_#FFFFFF,0_2px_6px_-2px_rgba(29,78,216,0.14)] flex items-center justify-center shrink-0">
              {emblemId === 'pos' ? (
                <ErpModuleIcon id="pos" />
              ) : (
                <ErpEmblemIcon id={emblemId} className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-display text-base font-bold text-[#0F172A]">
                  {tab.title}
                </h1>
                {tab.shortcut && (
                  <span
                    className="font-mono-num text-xs font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-1.5 py-px rounded"
                    dir="ltr"
                  >
                    {tab.shortcut}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#475569] mt-0.5 truncate">
                <span>{moduleLabel}</span>
                {tab.primaryGroup && (
                  <>
                    <span className="text-slate-400" aria-hidden="true">
                      /
                    </span>
                    <span>{tab.primaryGroup}</span>
                  </>
                )}
                <span className="text-slate-400" aria-hidden="true">
                  /
                </span>
                <span className="text-[#0F172A] font-semibold">{tab.title}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold erp-asym-btn-sm erp-btn-secondary cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>الرئيسية</span>
            </button>
            <button
              type="button"
              onClick={() => onCloseWindow(tab.id)}
              aria-label={`إغلاق نافذة ${tab.title}`}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold erp-asym-btn-sm erp-btn-secondary hover:text-rose-600 hover:border-rose-300 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>إغلاق</span>
            </button>
          </div>
        </header>

        {/* Expansive Clean Empty Workspace Frame (Ready for Future Components) */}
        <div className="flex-1 bg-white p-5 flex">
          <div className="flex-1 erp-blueprint-grid rounded-xl border border-[#E5EEF9] flex items-center justify-center">
            <p className="text-xs font-medium text-[#64748B] bg-white/95 px-4 py-2 rounded-lg border border-[#E2E8F0]">
              مساحة النافذة فارغة حالياً — جاهزة لبناء حقول ومكوّنات الشاشة
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
