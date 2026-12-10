import {
  AccountSubBucket,
  AdaptiveAccountSeed,
  AdaptiveFinancialState,
  AssetBreakdownSegment,
  ComputedAccountBucket,
  ComputedAdaptiveAccount,
  CurrencyCode,
  JournalEntryPreview,
} from '../types/erp';

export const FX_RATES: Record<CurrencyCode, number> = {
  SAR: 1,
  USD: 3.75,
  EUR: 4.0,
};

export const CURRENCY_META: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; shortLabel: string; color: string }
> = {
  SAR: { code: 'SAR', symbol: 'ر.س', shortLabel: 'ريال', color: '#2563EB' },
  USD: { code: 'USD', symbol: '$', shortLabel: 'دولار', color: '#059669' },
  EUR: { code: 'EUR', symbol: '€', shortLabel: 'يورو', color: '#7C3AED' },
};

export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
  return Math.abs(rounded) < 0.005 ? 0 : rounded;
}

export function formatMoney(amount: number): string {
  const safe = roundMoney(amount);
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function resolveLineRate(currency?: CurrencyCode, fxRate?: number): number {
  if (fxRate !== undefined && Number.isFinite(fxRate) && fxRate > 0) {
    return fxRate;
  }
  return FX_RATES[currency ?? 'SAR'];
}

function accumulateAccountDeltas(
  entries: readonly JournalEntryPreview[]
): Record<string, Partial<Record<CurrencyCode, number>> & { baseSar: number }> {
  const result: Record<string, Partial<Record<CurrencyCode, number>> & { baseSar: number }> = {};

  for (const entry of entries) {
    if (entry.status !== 'POSTED') continue;
    for (const line of entry.lines) {
      const code = line.accountCode;
      const currency: CurrencyCode = line.currency ?? 'SAR';
      const rate = resolveLineRate(currency, line.fxRate);

      // Debit-normal: 1xxx (Assets), 5xxx (Expenses)
      // Credit-normal: 2xxx (Liabilities), 3xxx (Equity), 4xxx (Revenue)
      const isCreditNormal =
        code.startsWith('2') || code.startsWith('3') || code.startsWith('4');
      const netNative = roundMoney(
        isCreditNormal ? line.credit - line.debit : line.debit - line.credit
      );
      const netSar = roundMoney(netNative * rate);

      const bucket = result[code] ?? { baseSar: 0 };
      bucket[currency] = roundMoney((bucket[currency] ?? 0) + netNative);
      bucket.baseSar = roundMoney(bucket.baseSar + netSar);
      result[code] = bucket;
    }
  }

  return result;
}

export function isEntryBalanced(entry: JournalEntryPreview): boolean {
  if (entry.lines.length === 0) return false;
  let sumDebitSar = 0;
  let sumCreditSar = 0;

  for (const line of entry.lines) {
    if (
      !Number.isFinite(line.debit) ||
      !Number.isFinite(line.credit) ||
      line.debit < 0 ||
      line.credit < 0
    ) {
      return false;
    }
    const rate = resolveLineRate(line.currency, line.fxRate);
    sumDebitSar = roundMoney(sumDebitSar + line.debit * rate);
    sumCreditSar = roundMoney(sumCreditSar + line.credit * rate);
  }

  return (
    Math.abs(sumDebitSar - sumCreditSar) < 0.01 &&
    sumDebitSar > 0 &&
    Math.abs(sumDebitSar - roundMoney(entry.totalDebit)) < 0.02 &&
    Math.abs(sumCreditSar - roundMoney(entry.totalCredit)) < 0.02
  );
}

/**
 * Largest-remainder rounding so percentage segments always sum strictly to 100.0%.
 */
function allocateRoundedPercents(amounts: readonly number[]): number[] {
  const positives = amounts.map((a) => Math.max(0, roundMoney(a)));
  const total = positives.reduce((s, v) => s + v, 0);
  if (total <= 0) return positives.map(() => 0);

  const exactTenths = positives.map((v) => (v / total) * 1000);
  const floored = exactTenths.map((v) => Math.floor(v));
  const remainders = exactTenths.map((v, i) => ({
    index: i,
    rem: v - (floored[i] ?? 0),
  }));

  let deficit = 1000 - floored.reduce((s, v) => s + v, 0);
  remainders.sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < deficit && i < remainders.length; i++) {
    const target = remainders[i];
    if (target) {
      floored[target.index] = (floored[target.index] ?? 0) + 1;
    }
  }
  deficit = 0;
  void deficit;

  return floored.map((tenths) => Number((tenths / 10).toFixed(1)));
}

function applyNativeDeltasToBuckets(
  rawBuckets: AccountSubBucket[],
  delta: (Partial<Record<CurrencyCode, number>> & { baseSar: number }) | undefined
): void {
  if (!delta) return;
  for (const currency of ['SAR', 'USD', 'EUR'] as const) {
    const amount = delta[currency] ?? 0;
    if (amount === 0) continue;
    const match = rawBuckets.find((b) => b.currency === currency);
    if (match) {
      match.nativeAmount = roundMoney(match.nativeAmount + amount);
    } else if (rawBuckets[0]) {
      rawBuckets[0].nativeAmount = roundMoney(
        rawBuckets[0].nativeAmount + (amount * FX_RATES[currency]) / FX_RATES[rawBuckets[0].currency]
      );
    }
  }
}

/**
 * Pure double-entry financial state projection engine.
 * - Uses penny-accurate rounding to prevent IEEE-754 drift.
 * - Preserves Assets === Liabilities + Equity without clamping negative balances.
 * - Supports multi-currency lines, check accounts (1105), and baseline reversals.
 */
export function computeAdaptiveFinancialState(
  entries: readonly JournalEntryPreview[],
  seeds: readonly AdaptiveAccountSeed[],
  baselineEntries: readonly JournalEntryPreview[]
): AdaptiveFinancialState {
  const baselinePosted = accumulateAccountDeltas(baselineEntries);
  const currentPosted = accumulateAccountDeltas(entries);

  const allCodes = new Set([
    ...Object.keys(baselinePosted),
    ...Object.keys(currentPosted),
  ]);

  const deltaByCode: Record<string, Partial<Record<CurrencyCode, number>> & { baseSar: number }> =
    {};

  for (const code of allCodes) {
    const base = baselinePosted[code];
    const curr = currentPosted[code];
    const netBaseSar = roundMoney((curr?.baseSar ?? 0) - (base?.baseSar ?? 0));
    const entryDelta: Partial<Record<CurrencyCode, number>> & { baseSar: number } = {
      baseSar: netBaseSar,
    };
    let hasNonZero = Math.abs(netBaseSar) >= 0.01;
    for (const c of ['SAR', 'USD', 'EUR'] as const) {
      const netNative = roundMoney((curr?.[c] ?? 0) - (base?.[c] ?? 0));
      if (Math.abs(netNative) >= 0.01) {
        entryDelta[c] = netNative;
        hasNonZero = true;
      }
    }
    if (hasNonZero) {
      deltaByCode[code] = entryDelta;
    }
  }

  let otherLiabilitiesSar = 0;
  let otherAssetsSar = 0;
  let directEquitySar = 0;
  let salesSar = 0;
  let expenseSar = 0;

  for (const [code, val] of Object.entries(deltaByCode)) {
    if (code.startsWith('1')) {
      if (!['1101', '1102', '1103', '1104', '1105'].includes(code)) {
        otherAssetsSar = roundMoney(otherAssetsSar + val.baseSar);
      }
    } else if (code.startsWith('2')) {
      if (code !== '2101' && code !== '2104') {
        otherLiabilitiesSar = roundMoney(otherLiabilitiesSar + val.baseSar);
      }
    } else if (code.startsWith('3')) {
      directEquitySar = roundMoney(directEquitySar + val.baseSar);
    } else if (code.startsWith('4')) {
      salesSar = roundMoney(salesSar + val.baseSar);
    } else if (code.startsWith('5')) {
      expenseSar = roundMoney(expenseSar + val.baseSar);
    }
  }

  const profitDeltaSar = roundMoney(salesSar - expenseSar);
  const vatDeltaSar = deltaByCode['2104']?.baseSar ?? 0;

  const accounts: ComputedAdaptiveAccount[] = seeds.map((seed) => {
    const rawBuckets: AccountSubBucket[] = seed.buckets.map((b) => ({ ...b }));

    if (seed.id === 'cashbox') {
      applyNativeDeltasToBuckets(rawBuckets, deltaByCode['1101']);
    } else if (seed.id === 'banks') {
      applyNativeDeltasToBuckets(rawBuckets, deltaByCode['1102']);
    } else if (seed.id === 'receivables') {
      applyNativeDeltasToBuckets(rawBuckets, deltaByCode['1103']);
    } else if (seed.id === 'inventory') {
      applyNativeDeltasToBuckets(rawBuckets, deltaByCode['1104']);
    } else if (seed.id === 'checks') {
      applyNativeDeltasToBuckets(rawBuckets, deltaByCode['1105']);
    } else if (seed.id === 'payables') {
      applyNativeDeltasToBuckets(rawBuckets, deltaByCode['2101']);
      if (Math.abs(vatDeltaSar) >= 0.01) {
        rawBuckets.push({
          id: 'ap-vat',
          label: 'صافي ضريبة القيمة المضافة',
          shortLabel: 'ضريبة 15%',
          currency: 'SAR',
          nativeAmount: vatDeltaSar,
          color: '#F43F5E',
          metaNote: 'التزام ضريبي',
        });
      }
      if (Math.abs(otherLiabilitiesSar) >= 0.01) {
        rawBuckets.push({
          id: 'ap-other',
          label: 'التزامات أخرى مرحّلة',
          shortLabel: 'التزامات أخرى',
          currency: 'SAR',
          nativeAmount: otherLiabilitiesSar,
          color: '#EC4899',
        });
      }
    } else if (seed.id === 'sales') {
      // Aggregate all 4xxx accounts cleanly into revenue buckets
      for (const [code, val] of Object.entries(deltaByCode)) {
        if (code.startsWith('4')) {
          applyNativeDeltasToBuckets(rawBuckets, val);
        }
      }
    } else if (seed.id === 'equity') {
      const sarBucket = rawBuckets.find((b) => b.currency === 'SAR') ?? rawBuckets[0];
      if (sarBucket && directEquitySar !== 0) {
        sarBucket.nativeAmount = roundMoney(sarBucket.nativeAmount + directEquitySar);
      }
      const netBucket = rawBuckets[rawBuckets.length - 1];
      if (netBucket && profitDeltaSar !== 0) {
        netBucket.nativeAmount = roundMoney(netBucket.nativeAmount + profitDeltaSar);
      }
    }

    const byCurrencyNative: Record<CurrencyCode, number> = { SAR: 0, USD: 0, EUR: 0 };
    const preComputed = rawBuckets.map((b) => {
      const baseSarAmount = roundMoney(b.nativeAmount * FX_RATES[b.currency]);
      byCurrencyNative[b.currency] = roundMoney(byCurrencyNative[b.currency] + b.nativeAmount);
      return { ...b, baseSarAmount };
    });

    const totalBaseSar = roundMoney(
      preComputed.reduce((sum, b) => sum + b.baseSarAmount, 0)
    );
    const sharePercents = allocateRoundedPercents(
      preComputed.map((b) => Math.abs(b.baseSarAmount))
    );

    const buckets: ComputedAccountBucket[] = preComputed.map((b, i) => ({
      ...b,
      sharePercent: sharePercents[i] ?? 0,
    }));

    const distinctCurrencyCount = (['SAR', 'USD', 'EUR'] as CurrencyCode[]).filter(
      (c) => Math.abs(byCurrencyNative[c]) > 0.005
    ).length;

    return {
      ...seed,
      buckets,
      totalBaseSar,
      byCurrencyNative,
      distinctCurrencyCount,
    };
  });

  const accountsById: Record<string, ComputedAdaptiveAccount> = Object.fromEntries(
    accounts.map((a) => [a.id, a])
  );

  const cashTotal = accountsById['cashbox']?.totalBaseSar ?? 0;
  const banksTotal = accountsById['banks']?.totalBaseSar ?? 0;
  const checksTotal = accountsById['checks']?.totalBaseSar ?? 0;
  const invTotal = accountsById['inventory']?.totalBaseSar ?? 0;
  const arTotal = accountsById['receivables']?.totalBaseSar ?? 0;
  const fixedAndOtherAssetsSar = roundMoney(90000.0 + otherAssetsSar);

  const totalAssetsSar = roundMoney(
    cashTotal + banksTotal + checksTotal + invTotal + arTotal + fixedAndOtherAssetsSar
  );
  const totalLiabilitiesSar = accountsById['payables']?.totalBaseSar ?? 0;
  const totalEquitySar = accountsById['equity']?.totalBaseSar ?? 0;
  const liquidCashSar = roundMoney(cashTotal + banksTotal);

  const baselineIds = new Set(
    baselineEntries.filter((e) => e.status === 'POSTED').map((e) => e.id)
  );
  const liveDeltaCount = entries.filter(
    (e) => e.status === 'POSTED' && !baselineIds.has(e.id)
  ).length;

  const rawSegments = [
    {
      id: 'inventory',
      label: 'مخزون البضاعة',
      accountCode: '1104',
      amount: invTotal,
      color: '#2563EB',
    },
    {
      id: 'cash',
      label: 'الخزينة والبنوك',
      accountCode: '1101',
      amount: liquidCashSar,
      color: '#0EA5E9',
    },
    {
      id: 'fixed',
      label: 'الأصول والمعدات',
      accountCode: '1200',
      amount: fixedAndOtherAssetsSar,
      color: '#10B981',
    },
    {
      id: 'checks',
      label: 'الشيكات تحت التحصيل',
      accountCode: '1105',
      amount: checksTotal,
      color: '#0284C7',
    },
    {
      id: 'ar',
      label: 'ذمم العملاء',
      accountCode: '1103',
      amount: arTotal,
      color: '#F59E0B',
    },
  ];

  const allocationPercents = allocateRoundedPercents(rawSegments.map((s) => s.amount));
  const assetAllocation: AssetBreakdownSegment[] = rawSegments.map((seg, i) => ({
    ...seg,
    percent: allocationPercents[i] ?? 0,
  }));

  const isBalanced = Math.abs(totalAssetsSar - totalLiabilitiesSar - totalEquitySar) < 0.02;

  return {
    accounts,
    accountsById,
    totalAssetsSar,
    totalLiabilitiesSar,
    totalEquitySar,
    fixedAssetsSar: fixedAndOtherAssetsSar,
    liquidCashSar,
    checksTotalSar: checksTotal,
    liveDeltaCount,
    isBalanced,
    assetAllocation,
  };
}
