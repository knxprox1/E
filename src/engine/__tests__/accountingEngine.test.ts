import { describe, expect, it } from 'vitest';
import { ADAPTIVE_ACCOUNT_SEEDS, SAMPLE_JOURNAL_ENTRIES } from '../../data/seedLedger';
import { computeAdaptiveFinancialState, isEntryBalanced } from '../accountingEngine';
import { JournalEntryPreview } from '../../types/erp';

describe('Accounting Engine & Double-Entry Integrity', () => {
  it('reconciles opening balance sheet including checks under collection (1105)', () => {
    const state = computeAdaptiveFinancialState(
      SAMPLE_JOURNAL_ENTRIES,
      ADAPTIVE_ACCOUNT_SEEDS,
      SAMPLE_JOURNAL_ENTRIES
    );

    expect(state.checksTotalSar).toBeCloseTo(47900, 2);
    expect(state.totalAssetsSar).toBeCloseTo(595170.5, 2);
    expect(state.totalLiabilitiesSar).toBeCloseTo(112410, 2);
    expect(state.totalEquitySar).toBeCloseTo(482760.5, 2);
    expect(state.totalAssetsSar).toBeCloseTo(
      state.totalLiabilitiesSar + state.totalEquitySar,
      2
    );
    expect(state.isBalanced).toBe(true);

    const allocationSum = state.assetAllocation.reduce((sum, seg) => sum + seg.amount, 0);
    expect(allocationSum).toBeCloseTo(state.totalAssetsSar, 2);
    expect(state.assetAllocation.some((s) => s.id === 'checks')).toBe(true);
  });

  it('validates every seed journal entry obeys debit === credit', () => {
    for (const entry of SAMPLE_JOURNAL_ENTRIES) {
      expect(isEntryBalanced(entry)).toBe(true);
    }
  });

  it('keeps Assets === Liabilities + Equity when posting draft entry je-1038', () => {
    const updated = SAMPLE_JOURNAL_ENTRIES.map((e) =>
      e.id === 'je-1038' ? { ...e, status: 'POSTED' as const } : e
    );

    const state = computeAdaptiveFinancialState(
      updated,
      ADAPTIVE_ACCOUNT_SEEDS,
      SAMPLE_JOURNAL_ENTRIES
    );

    expect(state.accountsById['cashbox']?.totalBaseSar).toBeCloseTo(24150 - 1240, 2);
    expect(state.totalEquitySar).toBeCloseTo(482760.5 - 1240, 2);
    expect(state.liveDeltaCount).toBe(1);
    expect(state.isBalanced).toBe(true);
  });

  it('handles reversing a baseline POSTED entry without breaking equilibrium', () => {
    const reversed = SAMPLE_JOURNAL_ENTRIES.map((e) =>
      e.id === 'je-1042' ? { ...e, status: 'REVERSED' as const } : e
    );

    const state = computeAdaptiveFinancialState(
      reversed,
      ADAPTIVE_ACCOUNT_SEEDS,
      SAMPLE_JOURNAL_ENTRIES
    );

    expect(state.totalAssetsSar).toBeCloseTo(595170.5 - 14375, 2);
    expect(state.totalLiabilitiesSar).toBeCloseTo(112410 - 1875, 2);
    expect(state.totalEquitySar).toBeCloseTo(482760.5 - 12500, 2);
    expect(state.isBalanced).toBe(true);
  });

  it('keeps totalAssetsSar balanced when transferring receivable (1103) to check (1105)', () => {
    const checkReceipt: JournalEntryPreview = {
      id: 'je-test-check',
      entryNumber: 'JV-2026-9901',
      date: '2026-12-10',
      sourceLabel: 'تحصيل شيك',
      description: 'استلام شيك من عميل',
      totalDebit: 10000,
      totalCredit: 10000,
      status: 'POSTED',
      lines: [
        { accountCode: '1105', accountName: 'الشيكات', debit: 10000, credit: 0, memo: 'شيك' },
        { accountCode: '1103', accountName: 'العملاء', debit: 0, credit: 10000, memo: 'سداد' },
      ],
    };

    const state = computeAdaptiveFinancialState(
      [...SAMPLE_JOURNAL_ENTRIES, checkReceipt],
      ADAPTIVE_ACCOUNT_SEEDS,
      SAMPLE_JOURNAL_ENTRIES
    );

    expect(state.checksTotalSar).toBeCloseTo(47900 + 10000, 2);
    expect(state.accountsById['receivables']?.totalBaseSar).toBeCloseTo(42180 - 10000, 2);
    expect(state.totalAssetsSar).toBeCloseTo(595170.5, 2);
    expect(state.isBalanced).toBe(true);
  });

  it('does not clamp negative account deltas so balance sheet equation always holds', () => {
    const largePayment: JournalEntryPreview = {
      id: 'je-test-overdraft',
      entryNumber: 'JV-2026-9902',
      date: '2026-12-10',
      sourceLabel: 'سداد مورد',
      description: 'سداد يتجاوز رصيد الصندوق المحلي',
      totalDebit: 30000,
      totalCredit: 30000,
      status: 'POSTED',
      lines: [
        { accountCode: '2101', accountName: 'الموردون', debit: 30000, credit: 0, memo: 'سداد' },
        { accountCode: '1101', accountName: 'الصندوق', debit: 0, credit: 30000, memo: 'صرف' },
      ],
    };

    const state = computeAdaptiveFinancialState(
      [...SAMPLE_JOURNAL_ENTRIES, largePayment],
      ADAPTIVE_ACCOUNT_SEEDS,
      SAMPLE_JOURNAL_ENTRIES
    );

    expect(state.totalAssetsSar).toBeCloseTo(595170.5 - 30000, 2);
    expect(state.totalLiabilitiesSar).toBeCloseTo(112410 - 30000, 2);
    expect(state.isBalanced).toBe(true);
  });

  it('converts multi-currency USD lines at FX 3.75 and keeps balance sheet & buckets exact', () => {
    const usdDeposit: JournalEntryPreview = {
      id: 'je-test-usd',
      entryNumber: 'JV-2026-9903',
      date: '2026-12-10',
      sourceLabel: 'إيداع بنكي بالدولار',
      description: 'تحصيل عميل 1,000 دولار في البنك',
      totalDebit: 3750,
      totalCredit: 3750,
      status: 'POSTED',
      lines: [
        {
          accountCode: '1102',
          accountName: 'البنوك',
          currency: 'USD',
          debit: 1000,
          credit: 0,
          memo: 'تحصيل USD',
        },
        {
          accountCode: '1103',
          accountName: 'العملاء',
          currency: 'SAR',
          debit: 0,
          credit: 3750,
          memo: 'تسوية ذمة',
        },
      ],
    };

    expect(isEntryBalanced(usdDeposit)).toBe(true);

    const state = computeAdaptiveFinancialState(
      [...SAMPLE_JOURNAL_ENTRIES, usdDeposit],
      ADAPTIVE_ACCOUNT_SEEDS,
      SAMPLE_JOURNAL_ENTRIES
    );

    expect(state.accountsById['banks']?.byCurrencyNative.USD).toBeCloseTo(6400 + 1000, 2);
    expect(state.accountsById['banks']?.totalBaseSar).toBeCloseTo(72300.5 + 3750, 2);
    expect(state.accountsById['receivables']?.totalBaseSar).toBeCloseTo(42180 - 3750, 2);
    expect(state.totalAssetsSar).toBeCloseTo(595170.5, 2);
    expect(state.isBalanced).toBe(true);
  });

  it('prevents IEEE-754 floating-point drift (0.1 + 0.2) and guarantees exact 100.0% allocation sum', () => {
    const centEntry: JournalEntryPreview = {
      id: 'je-test-cents',
      entryNumber: 'JV-2026-9904',
      date: '2026-12-10',
      sourceLabel: 'قيد كسور هللة',
      description: 'اختبار دقة الكسور العشرية',
      totalDebit: 0.3,
      totalCredit: 0.3,
      status: 'POSTED',
      lines: [
        { accountCode: '1101', accountName: 'الصندوق', debit: 0.1, credit: 0, memo: 'جزء 1' },
        { accountCode: '1101', accountName: 'الصندوق', debit: 0.2, credit: 0, memo: 'جزء 2' },
        { accountCode: '4101', accountName: 'المبيعات', debit: 0, credit: 0.3, memo: 'مقابل' },
      ],
    };

    expect(isEntryBalanced(centEntry)).toBe(true);

    const state = computeAdaptiveFinancialState(
      [...SAMPLE_JOURNAL_ENTRIES, centEntry],
      ADAPTIVE_ACCOUNT_SEEDS,
      SAMPLE_JOURNAL_ENTRIES
    );

    expect(state.accountsById['cashbox']?.totalBaseSar).toBe(24150.3);
    expect(state.isBalanced).toBe(true);

    const percentSum = Number(
      state.assetAllocation.reduce((acc, seg) => acc + seg.percent, 0).toFixed(1)
    );
    expect(percentSum).toBe(100);
  });
});
