import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, AppWindow, LayoutDashboard, Search } from 'lucide-react';
import { ALL_ERP_WINDOWS } from '../data/erpMenuCatalog';
import { WorkspaceTabId } from '../types/erp';

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  onOpenTab: (tabId: WorkspaceTabId) => void;
}

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

function CommandPaletteDialog({
  onClose,
  onOpenTab,
}: {
  onClose: () => void;
  onOpenTab: (tabId: WorkspaceTabId) => void;
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      window.clearTimeout(timer);
      previousFocus?.focus();
    };
  }, []);

  const commands: CommandItem[] = useMemo(() => {
    const homeCmd: CommandItem = {
      id: 'cmd-overview',
      title: 'الرئيسية — منصة القيادة المالية',
      subtitle: 'العودة إلى واجهة الرئيسية والبطاقة التنفيذية',
      icon: LayoutDashboard,
      action: () => {
        onOpenTab('overview');
        onClose();
      },
    };

    const windowCommands: CommandItem[] = ALL_ERP_WINDOWS.map((win) => ({
      id: win.id,
      title: win.title,
      subtitle: `${win.moduleTitle} / ${win.primaryGroup}`,
      shortcut: win.shortcut,
      icon: AppWindow,
      action: () => {
        onOpenTab(win.id);
        onClose();
      },
    }));

    return [homeCmd, ...windowCommands];
  }, [onClose, onOpenTab]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 24);
    return commands
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          (c.shortcut && c.shortcut.toLowerCase().includes(q))
      )
      .slice(0, 30);
  }, [commands, query]);

  useEffect(() => {
    itemRefs.current.length = filtered.length;
    if (filtered.length === 0) return;
    const clampedIdx = Math.min(selectedIndex, filtered.length - 1);
    itemRefs.current[clampedIdx]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, filtered.length]);

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusables = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>(
        'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (focusables.length === 0) return;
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

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelectedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSelectedIndex(filtered.length - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[Math.min(selectedIndex, filtered.length - 1)];
      target?.action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-slate-900/24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="لوحة الأوامر والبحث السريع في الشاشات"
    >
      <div
        ref={dialogRef}
        onKeyDown={handleDialogKeyDown}
        className="w-full max-w-[660px] rounded-2xl border border-[#BFD3EE] bg-white shadow-[0_26px_60px_-14px_rgba(15,23,42,0.24)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 erp-panel-header flex items-center gap-3">
          <Search className="w-4 h-4 text-[#1D4ED8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="ابحث عن أي نافذة أولية أو ثانوية في النظام أو اختصار..."
            className="flex-1 bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="font-mono-num text-xs font-bold px-2.5 py-0.5 erp-asym-btn-sm erp-btn-secondary transition-colors cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#475569]">
              لا توجد شاشة مطابقة لبحثك.
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isHighlighted = idx === selectedIndex;
              return (
                <button
                  key={cmd.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={cmd.action}
                  className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer group ${
                    isHighlighted ? 'bg-[#EFF6FF]' : 'hover:bg-[#F5F8FF]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 erp-asym-btn-sm border flex items-center justify-center text-[#1D4ED8] shrink-0 transition-colors ${
                        isHighlighted
                          ? 'bg-white border-[#93C5FD]'
                          : 'bg-[#F4F8FF] border-[#CFE0F8]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`text-[13px] font-bold truncate ${
                          isHighlighted
                            ? 'text-[#1D4ED8]'
                            : 'text-[#0F172A] group-hover:text-[#1D4ED8]'
                        }`}
                      >
                        {cmd.title}
                      </div>
                      <div className="text-xs text-[#475569] truncate">
                        {cmd.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {cmd.shortcut && (
                      <span
                        className="font-mono-num text-xs font-semibold text-[#1E3A8A]"
                        dir="ltr"
                      >
                        {cmd.shortcut}
                      </span>
                    )}
                    <ArrowLeft
                      className={`w-3.5 h-3.5 transition-colors ${
                        isHighlighted
                          ? 'text-[#1D4ED8]'
                          : 'text-slate-400 group-hover:text-[#1D4ED8]'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#D7E2F3] bg-[#F8FAFF] flex items-center justify-between text-xs text-[#475569]">
          <span>فهرس جميع النوافذ الأولية والثانوية ({ALL_ERP_WINDOWS.length} نافذة)</span>
          <div className="flex items-center gap-3 font-mono-num">
            <span>↑↓ للتنقل</span>
            <span>·</span>
            <span>Enter للفتح</span>
            <span>·</span>
            <span>Esc للإغلاق</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CommandPaletteModal({
  open,
  onClose,
  onOpenTab,
}: CommandPaletteModalProps) {
  if (!open) return null;
  return <CommandPaletteDialog onClose={onClose} onOpenTab={onOpenTab} />;
}
