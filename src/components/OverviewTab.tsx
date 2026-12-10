import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
} from 'lucide-react';
import { formatMoney } from '../engine/accountingEngine';
import {
  AdaptiveFinancialState,
  EntryStatus,
  JournalEntryPreview,
  WorkspaceTabId,
} from '../types/erp';
import {
  ExecutiveBalancesMatrix,
  LiquidityAllocationPanel,
} from './FinancialCharts';

interface OverviewTabProps {
  entries: readonly JournalEntryPreview[];
  financialState: AdaptiveFinancialState;
  onPostDraft: (entryId: string) => void;
  onOpenTab: (tabId: WorkspaceTabId) => void;
}

export function OverviewTab({
  entries,
  financialState,
  onPostDraft,
  onOpenTab,
}: OverviewTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | EntryStatus>('ALL');
  const [inspectedId, setInspectedId] = useState<string>(entries[0]?.id ?? '');

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesStatus = statusFilter === 'ALL' || entry.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        entry.entryNumber.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.sourceLabel.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [entries, searchQuery, statusFilter]);

  const inspectedEntry =
    entries.find((e) => e.id === inspectedId) ?? filteredEntries[0] ?? entries[0];

  const renderStatusText = (status: EntryStatus) => {
    if (status === 'POSTED') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>مرحّل</span>
        </span>
      );
    }
    if (status === 'DRAFT') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>مسودة</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600">
        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
        <span>معكوس</span>
      </span>
    );
  };

  return (
    <div className="space-y-3 max-w-[1640px] mx-auto w-full">
      {/* Row 1: Adaptive Multi-Currency & Live-Coupled Executive Deck */}
      <div className="grid grid-cols-12 gap-3 items-stretch">
        <ExecutiveBalancesMatrix
          financialState={financialState}
          onOpenTab={onOpenTab}
        />
      </div>

      {/* Row 2: Live Operational Ledger + Inline Double-Entry Strip (8 cols) & Asset Dial (4 cols) */}
      <div className="grid grid-cols-12 gap-3 items-stretch">
        <section className="col-span-8 erp-panel rounded-2xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-5 py-2.5 erp-panel-header flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-sm font-bold text-[#0F172A]">
                  سجل الحركات والقيود اليومية الحية
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  اختر أي حركة لمعاينة طرفي القيد في الأسفل أو ترحيل المسودات مباشرة
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="بحث سريع..."
                    className="w-48 pr-8 pl-2.5 py-1.5 text-xs erp-asym-input border border-[#D4E0F1] bg-white text-[#0F172A] placeholder:text-slate-400 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] focus:outline-none focus:border-[#2563EB] transition-colors"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 erp-well erp-asym-btn-sm">
                  {(
                    [
                      { key: 'ALL', label: 'الكل' },
                      { key: 'POSTED', label: 'مرحّل' },
                      { key: 'DRAFT', label: 'مسودة' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-2.5 py-1 text-xs erp-asym-btn-sm transition-all cursor-pointer whitespace-nowrap ${
                        statusFilter === tab.key
                          ? 'bg-gradient-to-b from-[#3B82F6] to-[#2563EB] text-white font-bold border border-[#1D4ED8] shadow-[0_2px_8px_rgba(37,99,235,0.28)]'
                          : 'bg-white text-[#334155] border border-[#DCE5F3] hover:border-[#60A5FA] hover:text-[#1D4ED8] font-medium'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              {filteredEntries.length === 0 ? (
                <div className="py-12 px-6 text-center space-y-2.5">
                  <p className="text-xs font-medium text-[#475569]">
                    لا توجد قيود مطابقة لمعايير البحث أو التصفية الحالية.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('ALL');
                    }}
                    className="px-3.5 py-1.5 text-xs font-semibold erp-asym-btn-sm border border-slate-300 bg-white hover:bg-[#EFF6FF] text-[#0F172A] transition-colors cursor-pointer"
                  >
                    إعادة ضبط البحث
                  </button>
                </div>
              ) : (
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-[#D7E2F3] bg-[#F2F6FD] text-xs font-bold text-[#1E293B]">
                      <th className="py-2 px-5 whitespace-nowrap">رقم القيد</th>
                      <th className="py-2 px-3 whitespace-nowrap">التاريخ</th>
                      <th className="py-2 px-3 whitespace-nowrap">المصدر</th>
                      <th className="py-2 px-3">البيان</th>
                      <th className="py-2 px-3 text-left whitespace-nowrap">القيمة</th>
                      <th className="py-2 px-5 whitespace-nowrap">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EBF7] text-xs">
                    {filteredEntries.slice(0, 6).map((entry) => {
                      const isSelected = entry.id === inspectedEntry?.id;
                      return (
                        <tr
                          key={entry.id}
                          onClick={() => setInspectedId(entry.id)}
                          className={`h-[33px] cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#EBF2FE]'
                              : 'bg-white even:bg-[#F8FAFE] hover:bg-[#EFF5FF]'
                          }`}
                        >
                          <td className="py-1 px-5 font-mono-num font-bold text-[#1D4ED8] whitespace-nowrap border-l border-[#E6EDF8]">
                            {entry.entryNumber}
                          </td>
                          <td className="py-1 px-3 font-mono-num font-medium text-[#475569] whitespace-nowrap border-l border-[#E6EDF8]">
                            {entry.date}
                          </td>
                          <td className="py-1 px-3 font-semibold text-[#1E293B] whitespace-nowrap border-l border-[#E6EDF8]">
                            {entry.sourceLabel}
                          </td>
                          <td className="py-1 px-3 font-semibold text-[#0F172A] max-w-[270px] truncate border-l border-[#E6EDF8]">
                            {entry.description}
                          </td>
                          <td className="py-1 px-3 text-left font-mono-num font-bold text-[#0F172A] whitespace-nowrap border-l border-[#E6EDF8]">
                            {formatMoney(entry.totalDebit)}
                          </td>
                          <td className="py-1 px-5 whitespace-nowrap">
                            {renderStatusText(entry.status)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Docked Bottom High-Contrast Double-Entry Quick Inspector */}
          {inspectedEntry && (
            <div className="border-t border-[#D7E2F3] bg-gradient-to-b from-[#F8FAFF] to-[#F1F6FE] px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 text-xs">
                <span className="font-mono-num font-bold text-[#1D4ED8] shrink-0">
                  {inspectedEntry.entryNumber}
                </span>
                <span className="h-4 w-px bg-slate-300 shrink-0" aria-hidden="true" />
                <div className="flex items-center gap-2 flex-wrap">
                  {inspectedEntry.lines.map((line, i) => (
                    <span
                      key={`${inspectedEntry.id}-${line.accountCode}-${i}`}
                      className="inline-flex items-center gap-1 text-xs text-[#475569] whitespace-nowrap"
                    >
                      <span className="font-mono-num text-slate-500">{line.accountCode}</span>
                      <span className="font-medium text-[#1E293B]">{line.accountName}</span>
                      <span
                        className={`font-mono-num font-bold ${
                          line.debit > 0 ? 'text-emerald-700' : 'text-[#1D4ED8]'
                        }`}
                      >
                        {line.debit > 0
                          ? `مدين ${formatMoney(line.debit)}`
                          : `دائن ${formatMoney(line.credit)}`}
                      </span>
                      {i < inspectedEntry.lines.length - 1 && (
                        <span className="text-slate-300 mr-0.5">|</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {inspectedEntry.status === 'DRAFT' && (
                  <button
                    type="button"
                    onClick={() => onPostDraft(inspectedEntry.id)}
                    className="px-3.5 py-1.5 text-xs font-bold erp-asym-btn-sm erp-btn-primary transition-all cursor-pointer whitespace-nowrap"
                  >
                    اعتماد وترحيل
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenTab('ledger-journal-entries')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold erp-asym-btn-sm erp-btn-secondary transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>فتح في الدفتر</span>
                  <ArrowLeft className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="col-span-4">
          <LiquidityAllocationPanel
            assetAllocation={financialState.assetAllocation}
            isBalanced={financialState.isBalanced}
          />
        </div>
      </div>
    </div>
  );
}
