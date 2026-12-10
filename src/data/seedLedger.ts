import { AdaptiveAccountSeed, JournalEntryPreview } from '../types/erp';

/**
 * Reconciled Opening Balances (SAR Equivalent):
 * Assets:
 *   - 1101 Cashbox:      24,150.00
 *   - 1102 Banks:        72,300.50
 *   - 1105 Checks:       47,900.00
 *   - 1104 Inventory:   318,640.00
 *   - 1103 Receivables:  42,180.00
 *   - 1200 Fixed/Equip:  90,000.00
 *   TOTAL ASSETS = 595,170.50 SAR
 *
 * Liabilities + Equity:
 *   - 2101 Payables:    112,410.00
 *   - 3100 Equity:      482,760.50 (300,000.00 + 114,240.50 + 68,520.00)
 *   TOTAL L + E  = 595,170.50 SAR
 */
export const ADAPTIVE_ACCOUNT_SEEDS: AdaptiveAccountSeed[] = [
  {
    id: 'cashbox',
    accountCode: '1101',
    label: 'إجمالي رصيد الصندوق',
    kind: 'ASSET',
    delta: '+8.4%',
    sublabel: 'خزينة متعددة العملات',
    actionHint: 'دفتر الصندوق',
    targetTab: 'ledger-cash-report',
    bars: [54, 58, 62, 60, 68, 74, 80],
    accentHex: '#059669',
    buckets: [
      { id: 'cb-sar', label: 'خزينة الريال (SAR)', shortLabel: 'SAR', currency: 'SAR', nativeAmount: 15400.0, color: '#2563EB' },
      { id: 'cb-usd', label: 'خزينة الدولار (USD)', shortLabel: 'USD', currency: 'USD', nativeAmount: 2000.0, color: '#059669' },
      { id: 'cb-eur', label: 'خزينة اليورو (EUR)', shortLabel: 'EUR', currency: 'EUR', nativeAmount: 312.5, color: '#7C3AED' },
    ],
  },
  {
    id: 'banks',
    accountCode: '1102',
    label: 'إجمالي الأرصدة البنكية',
    kind: 'ASSET',
    delta: '+5.1%',
    sublabel: 'حسابات بنكية متعددة العملات',
    actionHint: 'حسابات البنوك',
    targetTab: 'checks-bank-accounts',
    bars: [60, 64, 61, 69, 75, 81, 88],
    accentHex: '#2563EB',
    buckets: [
      { id: 'bk-sar', label: 'البنك الأهلي الجاري', shortLabel: 'الأهلي SAR', currency: 'SAR', nativeAmount: 48300.5, color: '#2563EB' },
      { id: 'bk-usd', label: 'الراجحي دولاري', shortLabel: 'الراجحي USD', currency: 'USD', nativeAmount: 6400.0, color: '#059669' },
    ],
  },
  {
    id: 'checks',
    accountCode: '1105',
    label: 'الشيكات تحت التحصيل',
    kind: 'ASSET',
    delta: '+2.6%',
    sublabel: 'أوراق قبض جارية',
    actionHint: 'حافظة الشيكات',
    targetTab: 'checks-incoming',
    bars: [48, 52, 55, 51, 59, 63, 67],
    accentHex: '#0284C7',
    buckets: [
      { id: 'chk-sar', label: 'شيكات محلية (5)', shortLabel: 'SAR (5)', currency: 'SAR', nativeAmount: 32900.0, color: '#2563EB', metaNote: '5 شيكات' },
      { id: 'chk-usd', label: 'شيكات دولارية (2)', shortLabel: 'USD (2)', currency: 'USD', nativeAmount: 4000.0, color: '#059669', metaNote: 'شيكان' },
    ],
  },
  {
    id: 'inventory',
    accountCode: '1104',
    label: 'إجمالي قيمة المخزون',
    kind: 'ASSET',
    delta: '+3.1%',
    sublabel: '214 صنفاً · 3 مستودعات',
    actionHint: 'جرد المستودع',
    targetTab: 'inventory-stock-report',
    bars: [74, 76, 79, 77, 81, 84, 86],
    accentHex: '#4F46E5',
    buckets: [
      { id: 'inv-ryd', label: 'مستودع الرياض الرئيسي', shortLabel: 'الرياض', currency: 'SAR', nativeAmount: 214200.0, color: '#2563EB', metaNote: '142 صنفاً' },
      { id: 'inv-jed', label: 'مستودع جدة اللوجستي', shortLabel: 'جدة', currency: 'SAR', nativeAmount: 68940.0, color: '#0EA5E9', metaNote: '48 صنفاً' },
      { id: 'inv-pos', label: 'معرض نقاط البيع', shortLabel: 'المعرض', currency: 'SAR', nativeAmount: 35500.0, color: '#6366F1', metaNote: '24 صنفاً' },
    ],
  },
  {
    id: 'receivables',
    accountCode: '1103',
    label: 'إجمالي أرصدة العملاء',
    kind: 'ASSET',
    delta: '-8.4%',
    sublabel: '11 عميلاً · ذمم مدينة',
    actionHint: 'كشف العملاء',
    targetTab: 'trade-parties',
    bars: [88, 82, 75, 70, 64, 58, 52],
    accentHex: '#D97706',
    buckets: [
      { id: 'ar-sar', label: 'عملاء محليون (8)', shortLabel: 'محلي SAR', currency: 'SAR', nativeAmount: 29055.0, color: '#2563EB', metaNote: '8 عملاء' },
      { id: 'ar-usd', label: 'عملاء تصدير (3)', shortLabel: 'تصدير USD', currency: 'USD', nativeAmount: 3500.0, color: '#059669', metaNote: '3 عملاء' },
    ],
  },
  {
    id: 'payables',
    accountCode: '2101',
    label: 'إجمالي أرصدة الموردين',
    kind: 'LIABILITY',
    delta: '-4.2%',
    sublabel: '7 موردين · ذمم دائنة',
    actionHint: 'كشف الموردين',
    targetTab: 'trade-parties',
    bars: [82, 79, 76, 74, 69, 66, 62],
    accentHex: '#E11D48',
    buckets: [
      { id: 'ap-sar', label: 'موردون محليون (4)', shortLabel: 'محلي SAR', currency: 'SAR', nativeAmount: 52410.0, color: '#2563EB', metaNote: '4 موردين' },
      { id: 'ap-usd', label: 'موردون دوليون (2)', shortLabel: 'دولي USD', currency: 'USD', nativeAmount: 12000.0, color: '#059669', metaNote: 'موردان' },
      { id: 'ap-eur', label: 'مورد أوروبي (1)', shortLabel: 'أوروبي EUR', currency: 'EUR', nativeAmount: 3750.0, color: '#7C3AED', metaNote: 'مورد واحد' },
    ],
  },
  {
    id: 'sales',
    accountCode: '4101',
    label: 'إجمالي المبيعات التراكمي',
    kind: 'REVENUE',
    delta: '+14.8%',
    sublabel: 'المبيعات المعتمدة للسنة المالية',
    actionHint: 'محطة الفوترة',
    targetTab: 'pos-direct-sale',
    bars: [42, 55, 59, 66, 74, 86, 96],
    accentHex: '#059669',
    buckets: [
      { id: 'sl-sar', label: 'مبيعات محلية (SAR)', shortLabel: 'محلي SAR', currency: 'SAR', nativeAmount: 1563920.0, color: '#2563EB' },
      { id: 'sl-usd', label: 'مبيعات تصدير (USD)', shortLabel: 'تصدير USD', currency: 'USD', nativeAmount: 70000.0, color: '#059669' },
    ],
  },
  {
    id: 'equity',
    accountCode: '3100',
    label: 'صافي الحقوق والأرباح',
    kind: 'EQUITY',
    delta: '+21.4%',
    sublabel: 'الرصيد الختامي لحقوق الملكية',
    actionHint: 'ميزان المراجعة',
    targetTab: 'ledger-trial-balance',
    bars: [50, 56, 63, 68, 76, 84, 93],
    accentHex: '#1D4ED8',
    buckets: [
      { id: 'eq-cap', label: 'رأس المال المدفوع', shortLabel: 'رأس المال', currency: 'SAR', nativeAmount: 300000.0, color: '#1E3A8A' },
      { id: 'eq-ret', label: 'الأرباح المبقاة', shortLabel: 'مبقاة', currency: 'SAR', nativeAmount: 114240.5, color: '#2563EB' },
      { id: 'eq-net', label: 'صافي ربح الفترة', shortLabel: 'ربح الفترة', currency: 'SAR', nativeAmount: 68520.0, color: '#10B981' },
    ],
  },
];

export const SAMPLE_JOURNAL_ENTRIES: JournalEntryPreview[] = [
  {
    id: 'je-1042',
    entryNumber: 'JV-2026-0142',
    date: '2026-12-08',
    sourceLabel: 'فاتورة مبيعات',
    description: 'فاتورة مبيعات نقدية رقم INV-1041 — شركة الأفق للتجارة',
    totalDebit: 14375.0,
    totalCredit: 14375.0,
    status: 'POSTED',
    lines: [
      { accountCode: '1101', accountName: 'الصندوق الرئيسي', debit: 14375.0, credit: 0, memo: 'تحصيل نقدي فاتورة INV-1041' },
      { accountCode: '4101', accountName: 'مبيعات البضاعة', debit: 0, credit: 12500.0, memo: 'صافي قيمة المبيعات' },
      { accountCode: '2104', accountName: 'ضريبة القيمة المضافة المستحقة 15%', debit: 0, credit: 1875.0, memo: 'ضريبة مخرجات 15%' },
    ],
  },
  {
    id: 'je-1041',
    entryNumber: 'JV-2026-0141',
    date: '2026-12-08',
    sourceLabel: 'تكلفة مبيعات',
    description: 'قيد إثبات تكلفة البضاعة المباعة للفاتورة INV-1041',
    totalDebit: 8920.0,
    totalCredit: 8920.0,
    status: 'POSTED',
    lines: [
      { accountCode: '5101', accountName: 'تكلفة البضاعة المباعة', debit: 8920.0, credit: 0, memo: 'متوسط مرجح مستودع الرياض' },
      { accountCode: '1104', accountName: 'مخزون البضاعة', debit: 0, credit: 8920.0, memo: 'صرف مخزني INV-1041' },
    ],
  },
  {
    id: 'je-1040',
    entryNumber: 'JV-2026-0140',
    date: '2026-12-07',
    sourceLabel: 'فاتورة مشتريات',
    description: 'توريد بضاعة آجل من مؤسسة النخبة للتوريدات — فاتورة PUR-309',
    totalDebit: 27600.0,
    totalCredit: 27600.0,
    status: 'POSTED',
    lines: [
      { accountCode: '1104', accountName: 'مخزون البضاعة', debit: 24000.0, credit: 0, memo: 'توريد 40 وحدة لمستودع الرياض' },
      { accountCode: '1106', accountName: 'ضريبة مدخلات قابلة للاسترداد 15%', debit: 3600.0, credit: 0, memo: 'ضريبة مشتريات PUR-309' },
      { accountCode: '2101', accountName: 'موردون — مؤسسة النخبة', debit: 0, credit: 27600.0, memo: 'استحقاق آجل 30 يوماً' },
    ],
  },
  {
    id: 'je-1039',
    entryNumber: 'JV-2026-0139',
    date: '2026-12-07',
    sourceLabel: 'سند صرف',
    description: 'سداد إيجار المعرض لشهر ديسمبر — تحويل بنكي',
    totalDebit: 9500.0,
    totalCredit: 9500.0,
    status: 'POSTED',
    lines: [
      { accountCode: '5202', accountName: 'مصروف إيجارات', debit: 9500.0, credit: 0, memo: 'إيجار شهر ديسمبر 2026' },
      { accountCode: '1102', accountName: 'البنك الأهلي — حساب جاري', debit: 0, credit: 9500.0, memo: 'حوالة رقم TR-88412' },
    ],
  },
  {
    id: 'je-1038',
    entryNumber: 'JV-2026-0138',
    date: '2026-12-06',
    sourceLabel: 'قيد يدوي',
    description: 'قيد تسوية مصروفات نثرية — بانتظار اعتماد المحاسب',
    totalDebit: 1240.0,
    totalCredit: 1240.0,
    status: 'DRAFT',
    lines: [
      { accountCode: '5208', accountName: 'مصروفات تشغيلية ونثرية', debit: 1240.0, credit: 0, memo: 'قرطاسية ومستلزمات مكتبية' },
      { accountCode: '1101', accountName: 'الصندوق الرئيسي', debit: 0, credit: 1240.0, memo: 'عهدة الصندوق الفرعي' },
    ],
  },
  {
    id: 'je-1037',
    entryNumber: 'JV-2026-0137',
    date: '2026-12-05',
    sourceLabel: 'قيد عكسي',
    description: 'عكس فاتورة مبيعات ملغاة INV-1036 — عميل تجزئة',
    totalDebit: 3450.0,
    totalCredit: 3450.0,
    status: 'REVERSED',
    lines: [
      { accountCode: '4102', accountName: 'مردودات المبيعات', debit: 3000.0, credit: 0, memo: 'إشعار دائن رقم CN-019' },
      { accountCode: '2104', accountName: 'ضريبة القيمة المضافة المستحقة 15%', debit: 450.0, credit: 0, memo: 'عكس ضريبة المخرجات' },
      { accountCode: '1101', accountName: 'الصندوق الرئيسي', debit: 0, credit: 3450.0, memo: 'رد مبلغ للعميل' },
    ],
  },
];
