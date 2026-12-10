import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppWindow,
  BookOpen,
  FileSpreadsheet,
  KeyRound,
  Layers,
  MessageSquare,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Truck,
  WalletCards,
  X,
} from 'lucide-react';
import {
  ALL_ERP_WINDOWS,
  WINDOW_BY_ID,
  resolveWorkspaceTab,
} from '../data/erpMenuCatalog';
import { ActiveOverlayKind, RibbonModuleId, WorkspaceTabId } from '../types/erp';
import { localErpRepository } from '../services/erpRepository';
import { SLOTS_COUNT, STORAGE_KEYS } from '../utils/storage';

interface UserShortcutOption {
  id: string;
  label: string;
  subtitle?: string;
  targetTab?: WorkspaceTabId;
  opensCommandPalette?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

const MODULE_ICON_MAP: Record<RibbonModuleId, React.ComponentType<{ className?: string }>> = {
  sysadmin: Settings,
  ledger: BookOpen,
  checks: WalletCards,
  inventory: Package,
  distribution: Truck,
  trade: ShoppingBag,
  pos: FileSpreadsheet,
  sms: MessageSquare,
  quickrun: Search,
  suites: Layers,
  security: KeyRound,
};

const PRESET_SHORTCUTS: UserShortcutOption[] = [
  { id: 'sc-invoice', label: 'البيع المباشر', targetTab: 'pos-direct-sale', icon: FileSpreadsheet },
  { id: 'sc-ledger', label: 'القيود اليومية', targetTab: 'ledger-journal-entries', icon: BookOpen },
  { id: 'sc-coa', label: 'دليل الحسابات', targetTab: 'ledger-coa', icon: BookOpen },
  { id: 'sc-checks', label: 'الشيكات الواردة', targetTab: 'checks-incoming', icon: WalletCards },
  { id: 'sc-inventory', label: 'مخزون الأصناف', targetTab: 'inventory-stock-report', icon: Package },
  { id: 'sc-trade', label: 'فاتورة بيع', targetTab: 'trade-sale-inv', icon: ShoppingBag },
  { id: 'sc-distribution', label: 'تحميل التوزيع', targetTab: 'dist-van-load', icon: Truck },
  { id: 'sc-sms', label: 'الرسائل القصيرة', targetTab: 'sms-send', icon: MessageSquare },
  { id: 'sc-sysadmin', label: 'إعدادات النظام', targetTab: 'sysadmin-general-settings', icon: Settings },
  { id: 'sc-suites', label: 'مؤشرات الأداء', targetTab: 'suites-kpi-stats', icon: Layers },
  { id: 'sc-license', label: 'الترخيص المحلي', targetTab: 'security-license-status', icon: KeyRound },
  { id: 'sc-search', label: 'بحث سريع', opensCommandPalette: true, icon: Search },
];

const PRESET_SHORTCUT_IDS = new Set(PRESET_SHORTCUTS.map((p) => p.id));

function resolveSlotShortcut(assignedId: string | null): UserShortcutOption | undefined {
  if (!assignedId) return undefined;
  const preset = PRESET_SHORTCUTS.find((s) => s.id === assignedId);
  if (preset) return preset;

  const catalogWindow = WINDOW_BY_ID[assignedId];
  if (!catalogWindow) return undefined;

  return {
    id: catalogWindow.id,
    label: catalogWindow.title,
    subtitle: catalogWindow.moduleTitle,
    targetTab: catalogWindow.id,
    icon: MODULE_ICON_MAP[catalogWindow.moduleId] ?? AppWindow,
  };
}

interface ShortcutRailProps {
  activeTabId: WorkspaceTabId;
  activeOverlay: ActiveOverlayKind;
  onOverlayChange: (overlay: ActiveOverlayKind) => void;
  onOpenTab: (tabId: WorkspaceTabId) => void;
  onOpenCommandPalette: () => void;
}

export function ShortcutRail({
  activeTabId,
  activeOverlay,
  onOverlayChange,
  onOpenTab,
  onOpenCommandPalette,
}: ShortcutRailProps) {
  const [slots, setSlots] = useState<(string | null)[]>(() =>
    localErpRepository.loadShortcutSlots(PRESET_SHORTCUT_IDS)
  );

  const [activePickerSlot, setActivePickerSlot] = useState<number | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const ribbonSlotsRef = useRef<HTMLDivElement>(null);
  const lastSavedSlotsJsonRef = useRef<string>('');

  const effectivePickerSlot =
    activeOverlay === 'shortcut-picker' ? activePickerSlot : null;

  useEffect(() => {
    const serialized = JSON.stringify(slots);
    if (serialized === lastSavedSlotsJsonRef.current) return;
    lastSavedSlotsJsonRef.current = serialized;
    localErpRepository.saveShortcutSlots(slots);
  }, [slots]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEYS.shortcutSlots) return;
      const synced = localErpRepository.loadShortcutSlots(PRESET_SHORTCUT_IDS);
      lastSavedSlotsJsonRef.current = JSON.stringify(synced);
      setSlots(synced);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (effectivePickerSlot === null) return;

    const handleOutside = (e: MouseEvent) => {
      if (ribbonSlotsRef.current && !ribbonSlotsRef.current.contains(e.target as Node)) {
        setActivePickerSlot(null);
        onOverlayChange('none');
      }
    };

    window.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
    };
  }, [effectivePickerSlot, onOverlayChange]);

  const pickerOptions = useMemo<UserShortcutOption[]>(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return PRESET_SHORTCUTS;

    const searchCmd: UserShortcutOption = {
      id: 'sc-search',
      label: 'بحث سريع',
      subtitle: 'لوحة الأوامر السريعة',
      opensCommandPalette: true,
      icon: Search,
    };

    const windowMatches: UserShortcutOption[] = ALL_ERP_WINDOWS.filter(
      (win) =>
        win.title.toLowerCase().includes(q) ||
        win.moduleTitle.toLowerCase().includes(q) ||
        win.primaryGroup.toLowerCase().includes(q)
    )
      .slice(0, 24)
      .map((win) => ({
        id: win.id,
        label: win.title,
        subtitle: `${win.moduleTitle} · ${win.primaryGroup}`,
        targetTab: win.id,
        icon: MODULE_ICON_MAP[win.moduleId] ?? AppWindow,
      }));

    if ('بحث سريع'.includes(q)) {
      return [searchCmd, ...windowMatches];
    }
    return windowMatches;
  }, [pickerQuery]);

  const handleAssignSlot = (slotIdx: number, shortcutId: string) => {
    setSlots((prev) => prev.map((val, idx) => (idx === slotIdx ? shortcutId : val)));
    setActivePickerSlot(null);
    onOverlayChange('none');
  };

  const handleClearSlot = (slotIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSlots((prev) => prev.map((val, idx) => (idx === slotIdx ? null : val)));
  };

  const handleTogglePicker = (slotIdx: number) => {
    if (effectivePickerSlot === slotIdx) {
      setActivePickerSlot(null);
      onOverlayChange('none');
      return;
    }
    setPickerQuery('');
    setActivePickerSlot(slotIdx);
    onOverlayChange('shortcut-picker');
  };

  return (
    <div
      ref={ribbonSlotsRef}
      className="relative z-30 px-6 py-1.5 erp-shortcut-rail border-b border-[#E2E8F0] shrink-0"
    >
      <div
        aria-label="شريط خانات الاختصارات القابلة للتخصيص"
        className="max-w-[1640px] mx-auto grid grid-cols-11 gap-2.5"
      >
        {slots.map((assignedId, idx) => {
          const shortcut = resolveSlotShortcut(assignedId);
          const isPickerHere = effectivePickerSlot === idx;
          const resolvedShortcutTabId = shortcut?.targetTab
            ? resolveWorkspaceTab(shortcut.targetTab).id
            : undefined;
          const isSelected =
            resolvedShortcutTabId !== undefined && activeTabId === resolvedShortcutTabId;

          const popoverAlignClass = idx >= SLOTS_COUNT - 2 ? 'left-0' : 'right-0';

          return (
            <div key={`slot-${idx}`} className="relative">
              {shortcut ? (
                <div
                  className={`group relative h-[34px] px-2 erp-asym-btn border flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#93C5FD] text-[#1D4ED8] shadow-[0_1px_4px_rgba(29,78,216,0.12)]'
                      : 'bg-gradient-to-b from-[#FFFFFF] to-[#FCFDFF] border-[#CBD7EB] text-[#0F172A] shadow-[0_1px_3px_rgba(15,23,42,0.05)] hover:border-[#3B82F6] hover:to-[#F7FAFF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (shortcut.opensCommandPalette) {
                        onOpenCommandPalette();
                      } else if (shortcut.targetTab) {
                        onOpenTab(shortcut.targetTab);
                      }
                    }}
                    className="w-full h-full flex items-center justify-center gap-1.5 cursor-pointer min-w-0"
                  >
                    <shortcut.icon className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                    <span className="font-display text-xs font-bold leading-none whitespace-nowrap truncate">
                      {shortcut.label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleClearSlot(idx, e)}
                    aria-label={`إزالة ${shortcut.label}`}
                    className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 absolute -top-1.5 -left-1 w-4 h-4 rounded-full bg-white border border-slate-300 shadow-sm flex items-center justify-center text-slate-600 hover:text-rose-600 hover:border-rose-300 transition-opacity cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleTogglePicker(idx)}
                  aria-label={`إضافة اختصار في الخانة ${idx + 1}`}
                  className={`group w-full h-[34px] erp-asym-btn border flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                    isPickerHere
                      ? 'bg-gradient-to-b from-[#FFFFFF] to-[#F7FAFF] border-[#2563EB] text-[#1D4ED8] shadow-[inset_0_1px_3px_rgba(29,78,216,0.12)]'
                      : 'bg-gradient-to-b from-[#FFFFFF] to-[#FCFDFF] border-[#D7E1EF] text-[#475569] shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:to-[#F8FBFF] hover:border-[#60A5FA] hover:text-[#1D4ED8]'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full border border-dashed border-[#93B4E8] bg-white group-hover:border-[#2563EB] flex items-center justify-center transition-colors">
                    <Plus className="w-3 h-3" />
                  </span>
                </button>
              )}

              {isPickerHere && (
                <div
                  className={`absolute ${popoverAlignClass} top-[40px] z-50 w-[268px] bg-white border border-[#BFD3EE] erp-asym-btn shadow-[0_20px_44px_-12px_rgba(37,99,235,0.2)] overflow-hidden`}
                >
                  <div className="px-3 py-2 erp-panel-header space-y-1.5">
                    <div className="font-display text-xs font-bold text-[#0F172A]">
                      تثبيت شاشة في الخانة
                    </div>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={pickerQuery}
                        onChange={(e) => setPickerQuery(e.target.value)}
                        placeholder="ابحث من كل الشاشات..."
                        autoFocus
                        className="w-full pr-7 pl-2 py-1 text-xs rounded-md border border-[#CBD7EB] bg-white text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>
                  <div className="max-h-[268px] overflow-y-auto divide-y divide-slate-100 p-1.5">
                    {pickerOptions.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[#64748B]">
                        لا توجد شاشة مطابقة
                      </div>
                    ) : (
                      pickerOptions.map((opt) => {
                        const Icon = opt.icon;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleAssignSlot(idx, opt.id)}
                            className="w-full px-2.5 py-2 rounded-lg flex items-center gap-2.5 text-right text-xs font-semibold text-[#1E293B] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                          >
                            <span className="w-6 h-6 rounded-lg bg-[#F8FAFF] border border-[#DBEAFE] flex items-center justify-center shrink-0">
                              <Icon className="w-3.5 h-3.5 text-[#2563EB]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate">{opt.label}</span>
                              {opt.subtitle && (
                                <span className="block text-[11px] font-normal text-[#64748B] truncate">
                                  {opt.subtitle}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
