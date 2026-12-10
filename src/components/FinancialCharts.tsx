import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpLeft,
  CheckCircle2,
} from 'lucide-react';
import { CURRENCY_META, FX_RATES, formatMoney } from '../engine/accountingEngine';
import {
  AdaptiveFinancialState,
  AssetBreakdownSegment,
  ComputedAdaptiveAccount,
  CurrencyCode,
  WorkspaceTabId,
} from '../types/erp';
import { ErpEmblemId, ErpEmblemIcon } from './ErpEmblemIcons';

const EMBLEM_BY_ID: Record<string, ErpEmblemId> = {
  cashbox: 'cashbox',
  banks: 'cash',
  checks: 'checks',
  inventory: 'inventory',
  receivables: 'receivables',
  payables: 'payables',
  sales: 'sales',
  equity: 'ledger',
};

const OPERATIONAL_IDS = [
  'cashbox',
  'banks',
  'checks',
  'inventory',
  'receivables',
  'payables',
] as const;
const FLAGSHIP_IDS = ['sales', 'equity'] as const;

function splitMoneyParts(formatted: string): { whole: string; decimal: string } {
  const dotIdx = formatted.lastIndexOf('.');
  if (dotIdx === -1) {
    return { whole: formatted, decimal: '' };
  }
  return {
    whole: formatted.slice(0, dotIdx),
    decimal: formatted.slice(dotIdx),
  };
}

function buildSmoothSplinePath(points: { x: number; y: number }[]): string {
  const first = points[0];
  if (!first) return '';
  if (points.length === 1) return `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  let d = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    if (!p0 || !p1) continue;
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function formatWhisperAmount(
  amount: number,
  currency: CurrencyCode,
  compactLarge: boolean
): string {
  const sym = CURRENCY_META[currency].symbol;
  if (compactLarge && Math.abs(amount) >= 100000) {
    const k = (amount / 1000).toLocaleString('en-US', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return currency === 'SAR' ? `${k}K ${sym}` : `${sym}${k}K`;
  }
  const hasFraction = Math.abs(amount % 1) > 0.001;
  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return currency === 'SAR' ? `${formatted} ${sym}` : `${sym}${formatted}`;
}

interface ExecutiveBalancesMatrixProps {
  financialState: AdaptiveFinancialState;
  onOpenTab: (tabId: WorkspaceTabId) => void;
}

export function ExecutiveBalancesMatrix({
  financialState,
  onOpenTab,
}: ExecutiveBalancesMatrixProps) {
  const [hoveredAccountId, setHoveredAccountId] = useState<string | null>(null);

  const {
    accountsById,
    totalAssetsSar,
    totalLiabilitiesSar,
    totalEquitySar,
    liquidCashSar,
    liveDeltaCount,
    isBalanced,
  } = financialState;

  const hoveredAccount = hoveredAccountId ? accountsById[hoveredAccountId] : undefined;

  const renderPolishedCell = (
    account: ComputedAdaptiveAccount,
    isFlagship: boolean
  ) => {
    const formattedVal = formatMoney(account.totalBaseSar);
    const { whole, decimal } = splitMoneyParts(formattedVal);
    const isNegativeTrend = account.delta.startsWith('-');
    const isNamedNodeAccount = account.id === 'inventory' || account.id === 'equity';

    const visibleBuckets = account.buckets.slice(0, 3);
    const overflowCount = Math.max(0, account.buckets.length - 3);
    const showDots = account.buckets.length > 1;

    // Spline geometry for Flagship Wing
    const minVal = account.bars.length > 0 ? Math.min(...account.bars) : 0;
    const maxVal = account.bars.length > 0 ? Math.max(...account.bars) : 1;
    const span = Math.max(1, maxVal - minVal);
    const splinePoints = account.bars.map((v, bIdx) => ({
      x: 4 + (bIdx / Math.max(1, account.bars.length - 1)) * 102,
      y: 28 - ((v - minVal) / span) * 21,
    }));
    const splinePath = buildSmoothSplinePath(splinePoints);
    const splineArea = splinePath ? `${splinePath} L 106 32 L 4 32 Z` : '';
    const lastSplinePoint = splinePoints[splinePoints.length - 1];

    return (
      <>
        {/* Tapered Jewel-Facet Top Beam on Hover */}
        <span
          aria-hidden="true"
          className="absolute top-0 inset-x-3 h-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${account.accentHex} 50%, transparent 100%)`,
          }}
        />

        {/* Line 1: Identity + Glide-In Action Arrow | Clean Delta */}
        <div className="flex items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <ErpEmblemIcon
              id={EMBLEM_BY_ID[account.id] ?? 'sales'}
              className="w-[19px] h-[19px] shrink-0 transition-transform duration-150 group-hover:scale-110"
            />
            <span className="text-[13px] font-bold text-[#1E293B] group-hover:text-[#1D4ED8] transition-colors truncate">
              {account.label}
            </span>
            <ArrowLeft className="w-3 h-3 text-[#2563EB] opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shrink-0" />
          </div>

          <span
            className={`inline-flex items-center gap-0.5 font-mono-num text-xs font-bold shrink-0 ${
              account.id === 'receivables' || account.id === 'payables'
                ? 'text-[#0F766E]'
                : isNegativeTrend
                ? 'text-amber-700'
                : 'text-emerald-700'
            }`}
          >
            {isNegativeTrend ? (
              <ArrowDownLeft className="w-3 h-3" />
            ) : (
              <ArrowUpLeft className="w-3 h-3" />
            )}
            <span dir="ltr">{account.delta}</span>
          </span>
        </div>

        {/* Line 2: Authoritative Split-Decimal Hero Readout (+ Architectural Spline in Flagship Wing) */}
        <div className="my-2.5 flex items-center justify-between gap-3 w-full">
          <div className="flex items-baseline gap-1.5">
            <span
              dir="ltr"
              className={`font-mono-num leading-none font-bold tracking-tight text-[#0F172A] inline-flex items-baseline ${
                isFlagship ? 'text-[26px]' : 'text-[23px]'
              }`}
            >
              <span>{whole}</span>
              {decimal && (
                <span
                  className={`font-semibold text-[#64748B] ${
                    isFlagship ? 'text-[15px]' : 'text-[14px]'
                  }`}
                >
                  {decimal}
                </span>
              )}
            </span>
            <span className="text-xs font-semibold text-[#475569]">ر.س</span>
          </div>

          {isFlagship && (
            <svg
              width="110"
              height="34"
              viewBox="0 0 110 34"
              className="shrink-0 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`flagship-area-${account.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={account.accentHex} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={account.accentHex} stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <line
                x1="4"
                y1="14"
                x2="106"
                y2="14"
                stroke="#E2E8F0"
                strokeDasharray="2 3"
                strokeWidth="0.75"
              />
              <line
                x1="4"
                y1="28"
                x2="106"
                y2="28"
                stroke="#CBD5E1"
                strokeDasharray="2 3"
                strokeWidth="0.8"
              />
              {splineArea && <path d={splineArea} fill={`url(#flagship-area-${account.id})`} />}
              {splinePath && (
                <path
                  d={splinePath}
                  fill="none"
                  stroke={account.accentHex}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )}
              {lastSplinePoint && (
                <>
                  <circle
                    cx={lastSplinePoint.x}
                    cy={lastSplinePoint.y}
                    r="5.5"
                    fill={account.accentHex}
                    fillOpacity="0.16"
                  />
                  <circle
                    cx={lastSplinePoint.x}
                    cy={lastSplinePoint.y}
                    r="2.8"
                    fill={account.accentHex}
                    stroke="#FFFFFF"
                    strokeWidth="1.25"
                  />
                </>
              )}
            </svg>
          )}
        </div>

        {/* Line 3: Whisper-Clean Proportional Composition & Native Values */}
        <div className="w-full space-y-1.5">
          <div className="h-[3px] w-full rounded-full bg-[#EDF2FA] overflow-hidden flex gap-[2px]">
            {account.buckets.map((bucket) => (
              <div
                key={bucket.id}
                className="h-full rounded-full opacity-75 group-hover:opacity-100 transition-opacity duration-200"
                style={{
                  width: `${Math.max(4, bucket.sharePercent)}%`,
                  backgroundColor: bucket.color,
                }}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
            <div className="flex items-center gap-1.5 truncate">
              {visibleBuckets.map((bucket, bIdx) => (
                <React.Fragment key={bucket.id}>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    {showDots && (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0 opacity-85"
                        style={{ backgroundColor: bucket.color }}
                      />
                    )}
                    {isNamedNodeAccount ? (
                      <>
                        <span className="font-medium text-[#475569]">{bucket.shortLabel}</span>
                        <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                          {formatWhisperAmount(
                            bucket.nativeAmount,
                            bucket.currency,
                            true
                          ).replace(' ر.س', '')}
                        </span>
                      </>
                    ) : (
                      <span dir="ltr" className="font-mono-num font-semibold text-[#0F172A]">
                        {formatWhisperAmount(bucket.nativeAmount, bucket.currency, isFlagship)}
                      </span>
                    )}
                  </span>
                  {bIdx < visibleBuckets.length - 1 && (
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                  )}
                </React.Fragment>
              ))}
              {overflowCount > 0 && (
                <span className="text-[11px] font-bold text-[#2563EB] whitespace-nowrap">
                  +{overflowCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <section
      aria-label="المركز المالي والأرصدة النهائية المعتمدة"
      className="col-span-12 erp-totals-shell overflow-hidden"
    >
      {/* 1. Midnight-Sapphire Crown Anchor with Fine Geometric Filigree & Balanced Equation */}
      <div className="relative px-5 py-2.5 erp-executive-anchor flex items-center justify-between gap-4 text-white overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 180 48"
          className="pointer-events-none absolute right-0 top-0 h-full w-44 opacity-[0.06]"
          fill="none"
        >
          <path d="M12 24 L24 12 L36 24 L24 36 Z" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M54 24 L66 12 L78 24 L66 36 Z" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="106" cy="24" r="10" stroke="#38BDF8" strokeWidth="1" />
        </svg>

        {/* Right: Title & Dynamic Reconciliation Status */}
        <div className="relative z-10 flex items-center gap-2.5 min-w-0">
          <h1 className="font-display text-[15px] font-bold text-white whitespace-nowrap">
            المركز المالي والأرصدة النهائية المعتمدة
          </h1>
          <span className="text-sky-300/45" aria-hidden="true">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
              isBalanced ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {isBalanced ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{isBalanced ? 'متوازن آلياً' : 'قيد التسوية'}</span>
          </span>
          {liveDeltaCount > 0 && (
            <span className="text-xs font-mono-num text-sky-200 whitespace-nowrap">
              · +{liveDeltaCount} مرحّل
            </span>
          )}
        </div>

        {/* Left: Machined 3-Pillar Reconciled Accounting Equation */}
        <div className="relative z-10 flex items-center gap-3.5 font-mono-num text-xs whitespace-nowrap">
          <span className="inline-flex items-baseline gap-1.5">
            <span className="font-sans text-xs text-blue-100/80">الأصول</span>
            <strong dir="ltr" className="text-sm text-white font-bold">
              {formatMoney(totalAssetsSar)}
            </strong>
          </span>
          <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
          <span className="inline-flex items-baseline gap-1.5">
            <span className="font-sans text-xs text-blue-100/80">الالتزامات</span>
            <strong dir="ltr" className="text-sm text-rose-200 font-bold">
              {formatMoney(totalLiabilitiesSar)}
            </strong>
          </span>
          <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
          <span className="inline-flex items-baseline gap-1.5">
            <span className="font-sans text-xs text-blue-100/80">صافي الحقوق</span>
            <strong dir="ltr" className="text-sm text-emerald-300 font-bold">
              {formatMoney(totalEquitySar)}
            </strong>
            <span className="text-[11px] font-sans text-sky-300/90">ر.س</span>
          </span>
        </div>
      </div>

      {/* 2. Spacious 12-Column Asymmetric Architectural Deck (8 Cols Operational + 4 Cols Flagship) */}
      <div className="relative grid grid-cols-12 items-stretch bg-white">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 translate-x-1/2 z-20 w-2.5 h-2.5 rotate-45 bg-white border border-[#60A5FA] shadow-[0_0_0_2px_rgba(255,255,255,0.95)]"
          style={{ right: '66.6667%' }}
        />

        {/* RIGHT WING (8 Cols in RTL): 3x2 Clean Operational Grid */}
        <div className="col-span-8 grid grid-cols-3 grid-rows-2 border-l border-[#D2E0F3]">
          {OPERATIONAL_IDS.map((id, idx) => {
            const account = accountsById[id];
            if (!account) return null;

            const colIdx = idx % 3;
            const borderClasses = [
              colIdx < 2 ? 'border-l border-[#E6EEF8]' : '',
              idx < 3 ? 'border-b border-[#E6EEF8]' : '',
            ].join(' ');

            return (
              <button
                key={account.id}
                type="button"
                onClick={() => onOpenTab(account.targetTab)}
                onMouseEnter={() => setHoveredAccountId(account.id)}
                onMouseLeave={() => setHoveredAccountId(null)}
                className={`relative px-5 py-3 text-right flex flex-col justify-between transition-colors duration-150 group cursor-pointer bg-white hover:bg-[#F7FAFF] ${borderClasses}`}
              >
                {renderPolishedCell(account, false)}
              </button>
            );
          })}
        </div>

        {/* LEFT WING (4 Cols in RTL): Luminous Flagship Executive Sales & Equity Pillar */}
        <div className="col-span-4 flex flex-col divide-y divide-[#D6E3F4] erp-flagship-wing">
          {FLAGSHIP_IDS.map((id) => {
            const account = accountsById[id];
            if (!account) return null;

            return (
              <button
                key={account.id}
                type="button"
                onClick={() => onOpenTab(account.targetTab)}
                onMouseEnter={() => setHoveredAccountId(account.id)}
                onMouseLeave={() => setHoveredAccountId(null)}
                className="relative flex-1 px-5 py-3 text-right flex flex-col justify-between group cursor-pointer hover:bg-white/65 transition-colors overflow-hidden"
              >
                {renderPolishedCell(account, true)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Precision Magnifier Strip */}
      <div className="px-5 py-1.5 bg-[#F8FAFE] border-t border-[#DFEAFA] flex items-center justify-between gap-4 text-xs text-[#475569]">
        {hoveredAccount ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0 overflow-hidden">
              <span className="font-bold text-[#1E3A8A] whitespace-nowrap shrink-0">
                {hoveredAccount.label}:
              </span>
              <div className="flex items-center gap-2.5 truncate">
                {hoveredAccount.buckets.map((b, bIdx) => (
                  <React.Fragment key={b.id}>
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: b.color }}
                      />
                      <span className="text-[#475569]">{b.label}</span>
                      <span dir="ltr" className="font-mono-num font-bold text-[#0F172A]">
                        {formatMoney(b.nativeAmount)} {CURRENCY_META[b.currency].symbol}
                      </span>
                      {b.currency !== 'SAR' && (
                        <span className="text-[11px] font-mono-num text-[#64748B]">
                          ({formatMoney(b.baseSarAmount)} ر.س)
                        </span>
                      )}
                      <span className="font-mono-num text-[11px] font-semibold text-[#1D4ED8]">
                        {b.sharePercent}%
                      </span>
                    </span>
                    {bIdx < hoveredAccount.buckets.length - 1 && (
                      <span className="text-slate-300" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
            <span className="font-semibold text-[#2563EB] whitespace-nowrap shrink-0">
              فتح {hoveredAccount.actionHint} ←
            </span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 whitespace-nowrap">
              <span>
                السيولة المتاحة:{' '}
                <strong dir="ltr" className="font-mono-num font-bold text-[#0F172A]">
                  {formatMoney(liquidCashSar)}
                </strong>{' '}
                ر.س
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span dir="ltr" className="font-mono-num">
                1 USD = {FX_RATES.USD.toFixed(2)} SAR · 1 EUR = {FX_RATES.EUR.toFixed(2)} SAR
              </span>
            </div>

            <span className="text-[#475569] whitespace-nowrap">
              مرّر المؤشر فوق أي بطاقة لمعاينة تفصيل العملات والمستودعات
            </span>
          </>
        )}
      </div>
    </section>
  );
}

interface LiquidityAllocationPanelProps {
  assetAllocation: readonly AssetBreakdownSegment[];
  isBalanced: boolean;
}

export function LiquidityAllocationPanel({
  assetAllocation,
  isBalanced,
}: LiquidityAllocationPanelProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const totalAssets = assetAllocation.reduce((sum, s) => sum + s.amount, 0);
  const activeSegment = assetAllocation.find((s) => s.id === hoveredId);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segmentsWithOffsets = assetAllocation.reduce<
    Array<AssetBreakdownSegment & { dashLength: number; dashOffset: number }>
  >((acc, seg) => {
    const prevPercent = acc.reduce((sum, item) => sum + item.percent, 0);
    acc.push({
      ...seg,
      dashLength: (seg.percent / 100) * circumference,
      dashOffset: -((prevPercent / 100) * circumference),
    });
    return acc;
  }, []);

  const ticks = Array.from({ length: 48 }, (_, i) => i * 7.5);

  return (
    <section className="h-full erp-panel rounded-2xl overflow-hidden flex flex-col justify-between">
      <div className="px-5 py-2.5 erp-panel-header flex items-center justify-between">
        <div>
          <h2 className="font-display text-sm font-bold text-[#0F172A]">هيكل الأصول والسيولة</h2>
          <p className="text-xs text-[#475569] mt-0.5">توزيع الأصول طبقاً لميزان المراجعة</p>
        </div>
        <span
          className={`inline-flex items-center gap-1 font-mono-num text-xs font-bold ${
            isBalanced ? 'text-emerald-700' : 'text-amber-600'
          }`}
        >
          {isBalanced ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5" />
          )}
          <span>{isBalanced ? 'متوازن 100%' : 'قيد التسوية'}</span>
        </span>
      </div>

      <div className="px-4 py-2.5 flex-1 flex flex-col justify-between">
        <div className="flex items-center justify-center relative">
          <svg width="132" height="132" viewBox="0 0 156 156" className="-rotate-90">
            {ticks.map((deg, i) => {
              const isCardinal = i % 12 === 0;
              const isMajor = i % 4 === 0;
              const rad = (deg * Math.PI) / 180;
              const r1 = isCardinal ? 66.5 : isMajor ? 68.5 : 70.5;
              const r2 = 74.5;
              return (
                <line
                  key={deg}
                  x1={78 + Math.cos(rad) * r1}
                  y1={78 + Math.sin(rad) * r1}
                  x2={78 + Math.cos(rad) * r2}
                  y2={78 + Math.sin(rad) * r2}
                  stroke={isCardinal ? '#1D4ED8' : isMajor ? '#64748B' : '#CBD5E1'}
                  strokeWidth={isCardinal ? '2.1' : isMajor ? '1.3' : '0.95'}
                  strokeLinecap="round"
                />
              );
            })}

            <circle cx="78" cy="78" r={radius} fill="none" stroke="#E4ECF8" strokeWidth="13" />
            <circle cx="78" cy="78" r={41} fill="#FFFFFF" stroke="#D3E0F4" strokeWidth="1.2" />
            <circle cx="78" cy="78" r={36.5} fill="none" stroke="#E8EFFB" strokeWidth="0.9" />

            {segmentsWithOffsets.map((seg) => {
              const isActive = hoveredId === seg.id;
              const isDimmed = hoveredId !== null && !isActive;
              return (
                <circle
                  key={seg.id}
                  cx="78"
                  cy="78"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeOpacity={isDimmed ? 0.34 : 1}
                  strokeWidth={isActive ? 17 : 13}
                  strokeDasharray={`${Math.max(0, seg.dashLength - 2.5)} ${circumference}`}
                  strokeDashoffset={seg.dashOffset}
                  onMouseEnter={() => setHoveredId(seg.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="cursor-pointer transition-all duration-150"
                />
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-3">
            <span className="text-[11px] font-semibold text-[#475569]">
              {activeSegment ? activeSegment.label : 'إجمالي الأصول'}
            </span>
            <span className="font-mono-num text-[13px] font-bold tracking-tight text-[#0F172A] mt-0.5">
              {formatMoney(activeSegment ? activeSegment.amount : totalAssets)}
            </span>
            {activeSegment && (
              <span className="font-mono-num text-[11px] font-bold text-[#1D4ED8]">
                {activeSegment.percent}%
              </span>
            )}
          </div>
        </div>

        <div className="space-y-1 pt-1">
          {assetAllocation.map((seg) => {
            const isActive = hoveredId === seg.id;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`px-2.5 py-1 erp-asym-btn-sm border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EFF5FF] border-[#3B82F6] shadow-[0_2px_8px_-3px_rgba(29,78,216,0.22)]'
                    : 'bg-white border-[#DCE5F3] hover:border-[#93C5FD]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="font-bold text-[#0F172A] truncate">{seg.label}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-num shrink-0">
                    <span className="text-xs font-semibold text-[#475569]">{seg.percent}%</span>
                    <span className="font-bold text-[#0F172A]">{formatMoney(seg.amount)}</span>
                  </div>
                </div>
                <div className="mt-1 h-1.5 w-full rounded-full bg-[#DCE6F7] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${seg.percent}%`,
                      backgroundColor: seg.color,
                      opacity: isActive ? 1 : 0.92,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
