import type { ErpScreenId } from '../data/erpMenuCatalog';

export type RegisteredScreenId = ErpScreenId;
export type WorkspaceTabId = 'overview' | RegisteredScreenId;

export type RibbonModuleId =
  | 'sysadmin'
  | 'ledger'
  | 'checks'
  | 'inventory'
  | 'distribution'
  | 'trade'
  | 'pos'
  | 'sms'
  | 'quickrun'
  | 'suites'
  | 'security';

export interface RibbonModuleConfig {
  id: RibbonModuleId;
  label: string;
  opensCommandPalette?: boolean;
}

export interface WorkspaceTab {
  id: WorkspaceTabId;
  title: string;
  breadcrumb: string;
  moduleId: RibbonModuleId;
  primaryGroup?: string;
  shortcut?: string;
  closable: boolean;
}

export interface SecondaryMenuItem {
  readonly id: string;
  readonly title: string;
  readonly shortcut?: string;
}

export interface PrimaryMenuGroup {
  readonly id: string;
  readonly title: string;
  readonly items: readonly SecondaryMenuItem[];
}

export type EntryStatus = 'POSTED' | 'DRAFT' | 'REVERSED';

export type CurrencyCode = 'SAR' | 'USD' | 'EUR';

export interface JournalLinePreview {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  memo: string;
  currency?: CurrencyCode;
  fxRate?: number;
}

export interface JournalEntryPreview {
  id: string;
  entryNumber: string;
  date: string;
  sourceLabel: string;
  description: string;
  totalDebit: number;
  totalCredit: number;
  status: EntryStatus;
  lines: JournalLinePreview[];
}

export interface AccountSubBucket {
  id: string;
  label: string;
  shortLabel: string;
  currency: CurrencyCode;
  nativeAmount: number;
  color: string;
  metaNote?: string;
}

export interface AdaptiveAccountSeed {
  id: string;
  accountCode: string;
  label: string;
  kind: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE';
  delta: string;
  sublabel: string;
  actionHint: string;
  targetTab: WorkspaceTabId;
  bars: number[];
  accentHex: string;
  buckets: AccountSubBucket[];
}

export interface ComputedAccountBucket extends AccountSubBucket {
  baseSarAmount: number;
  sharePercent: number;
}

export interface ComputedAdaptiveAccount extends Omit<AdaptiveAccountSeed, 'buckets'> {
  buckets: ComputedAccountBucket[];
  totalBaseSar: number;
  byCurrencyNative: Record<CurrencyCode, number>;
  distinctCurrencyCount: number;
}

export interface AssetBreakdownSegment {
  id: string;
  label: string;
  accountCode: string;
  amount: number;
  percent: number;
  color: string;
}

export interface AdaptiveFinancialState {
  accounts: ComputedAdaptiveAccount[];
  accountsById: Record<string, ComputedAdaptiveAccount>;
  totalAssetsSar: number;
  totalLiabilitiesSar: number;
  totalEquitySar: number;
  fixedAssetsSar: number;
  liquidCashSar: number;
  checksTotalSar: number;
  liveDeltaCount: number;
  isBalanced: boolean;
  assetAllocation: AssetBreakdownSegment[];
}

export type ActiveOverlayKind =
  | 'none'
  | 'ribbon'
  | 'shortcut-picker'
  | 'command-palette'
  | 'close-confirm';
