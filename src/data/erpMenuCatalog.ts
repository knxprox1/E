import type { PrimaryMenuGroup, RibbonModuleId, WorkspaceTab, WorkspaceTabId } from '../types/erp';

export const MODULE_DISPLAY_LABELS: Record<RibbonModuleId, string> = {
  sysadmin: 'إدارة النظام',
  ledger: 'الأستاذ العام',
  checks: 'الشيكات',
  inventory: 'إدارة المخزون',
  distribution: 'نظام التوزيع',
  trade: 'المشتريات والمبيعات',
  pos: 'نقاط البيع',
  sms: 'الرسائل النصية',
  quickrun: 'التشغيل السريع',
  suites: 'من أنظمتنا',
  security: 'تأمين النظام',
};

export const ERP_MODULE_MENUS = {
  sysadmin: [
    {
      id: 'sysadmin-db',
      title: 'إدارة قواعد البيانات',
      items: [
        { id: 'sysadmin-db-create', title: 'إنشاء قاعدة بيانات' },
        { id: 'sysadmin-db-open', title: 'فتح قاعدة بيانات' },
        { id: 'sysadmin-db-backup', title: 'نسخ احتياطي' },
        { id: 'sysadmin-db-restore', title: 'استعادة قاعدة بيانات' },
        { id: 'sysadmin-db-settings', title: 'إعدادات قاعدة البيانات' },
        { id: 'sysadmin-db-update', title: 'تحديث النظام' },
        { id: 'sysadmin-about', title: 'حول البرنامج' },
      ],
    },
    {
      id: 'sysadmin-security',
      title: 'إدارة الأمان والصلاحيات',
      items: [
        { id: 'sysadmin-user-groups', title: 'دليل مجموعات المستخدمين' },
        { id: 'sysadmin-users', title: 'دليل المستخدمين' },
        { id: 'sysadmin-permissions', title: 'صلاحيات المستخدمين' },
        { id: 'sysadmin-protected-groups', title: 'المجموعات المحمية' },
        { id: 'sysadmin-ops-lock', title: 'قفل العمليات' },
        { id: 'sysadmin-change-password', title: 'تغيير كلمة المرور' },
        { id: 'sysadmin-audit-log', title: 'المحفوظات' },
      ],
    },
    {
      id: 'sysadmin-settings',
      title: 'إدارة إعدادات النظام',
      items: [{ id: 'sysadmin-general-settings', title: 'الإعدادات' }],
    },
    {
      id: 'sysadmin-services',
      title: 'خدمات إضافية',
      items: [
        { id: 'sysadmin-refresh-items', title: 'تحديث قائمة الأصناف', shortcut: 'Shift+F1' },
        { id: 'sysadmin-dictionary', title: 'قاموس الترجمة' },
        { id: 'sysadmin-alerts', title: 'التنبيهات' },
        { id: 'sysadmin-archive', title: 'الأرشيف' },
        { id: 'sysadmin-doc-templates', title: 'تأليفات المستندات' },
        { id: 'sysadmin-base-currency', title: 'تغيير العملة الأساسية' },
        { id: 'sysadmin-global-search', title: 'بحث عام' },
        { id: 'sysadmin-refresh-master', title: 'تحديث البيانات الأساسية' },
      ],
    },
    {
      id: 'sysadmin-posting',
      title: 'إدارة الترحيلات',
      items: [
        { id: 'sysadmin-post-accounting', title: 'ترحيل المستندات المحاسبية' },
        { id: 'sysadmin-post-docs', title: 'ترحيل المستندات' },
        { id: 'sysadmin-unpost-docs', title: 'إلغاء ترحيل المستندات' },
      ],
    },
  ],

  ledger: [
    {
      id: 'ledger-setup',
      title: 'تهيئة الحسابات',
      items: [
        { id: 'ledger-coa', title: 'دليل الحسابات' },
        { id: 'ledger-currencies', title: 'دليل العملات' },
        { id: 'ledger-fx-rates', title: 'دليل أسعار العملات' },
        { id: 'ledger-cashboxes', title: 'دليل الصناديق' },
        { id: 'ledger-groups', title: 'دليل المجموعات' },
        { id: 'ledger-employees', title: 'دليل الموظفين' },
        { id: 'ledger-sub-accounts', title: 'دليل الحسابات الثانوية' },
        { id: 'ledger-cost-centers', title: 'دليل مراكز التكلفة' },
        { id: 'ledger-account-caps', title: 'تسقيف الحسابات' },
        { id: 'ledger-account-caps-prepost', title: 'تسقيف الحسابات قبل الترحيل' },
      ],
    },
    {
      id: 'ledger-ops',
      title: 'العمليات',
      items: [
        { id: 'ledger-receipt-voucher', title: 'سند قبض', shortcut: 'F6' },
        { id: 'ledger-payment-voucher', title: 'سند صرف', shortcut: 'F7' },
        { id: 'ledger-multi-payment', title: 'سند صرف متعدد' },
        { id: 'ledger-simple-entry', title: 'سند قيد بسيط', shortcut: 'F8' },
        { id: 'ledger-compound-entries', title: 'القيود المزدوجة' },
        { id: 'ledger-journal-entries', title: 'القيود اليومية', shortcut: 'Ctrl+F8' },
        { id: 'ledger-advices', title: 'إشعارات دائن ومدين' },
        { id: 'ledger-interbranch', title: 'سندات بين الفروع' },
        { id: 'ledger-reconcile', title: 'مطابقة الحسابات' },
        { id: 'ledger-freeze-accounts', title: 'توقيف الحسابات' },
        { id: 'ledger-cashbox-count', title: 'جرد الصندوق' },
        { id: 'ledger-closings', title: 'الإقفالات' },
        { id: 'ledger-sub-sweep', title: 'إقفال الحسابات الثانوية' },
      ],
    },
    {
      id: 'ledger-reports',
      title: 'التقارير',
      items: [
        { id: 'ledger-statement', title: 'كشف حساب', shortcut: 'F9' },
        { id: 'ledger-statement-prepost', title: 'كشف حساب قبل الترحيل' },
        { id: 'ledger-cash-report', title: 'نقدية الصندوق', shortcut: 'F4' },
        { id: 'ledger-general-journal', title: 'اليومية العامة' },
        { id: 'ledger-fx-diff', title: 'فوارق صرف العملة' },
        { id: 'ledger-cc-reports', title: 'تقارير مراكز التكلفة' },
        { id: 'ledger-aging', title: 'تقرير أعمار الديون' },
        { id: 'ledger-vouchers-report', title: 'تقارير السندات' },
        { id: 'ledger-search', title: 'بحث عام', shortcut: 'Ctrl+F3' },
      ],
    },
    {
      id: 'ledger-statements',
      title: 'القوائم المالية',
      items: [
        { id: 'ledger-trial-balance', title: 'ميزان المراجعة' },
        { id: 'ledger-balance-sheet', title: 'قائمة المركز المالي' },
        { id: 'ledger-income-statement', title: 'قائمة الدخل' },
        { id: 'ledger-capital-summary', title: 'ملخص رأس المال' },
      ],
    },
  ],

  checks: [
    {
      id: 'checks-setup',
      title: 'تهيئة النظام',
      items: [
        { id: 'checks-banks', title: 'دليل البنوك' },
        { id: 'checks-bank-accounts', title: 'دليل الحسابات البنكية' },
        { id: 'checks-books', title: 'دفاتر الشيكات' },
      ],
    },
    {
      id: 'checks-ops',
      title: 'العمليات',
      items: [
        { id: 'checks-incoming', title: 'الشيكات الواردة' },
        { id: 'checks-collect', title: 'تحصيل وتظهير الشيكات الواردة' },
        { id: 'checks-outgoing', title: 'الشيكات الصادرة' },
        { id: 'checks-maturity', title: 'استحقاق الشيكات الصادرة' },
      ],
    },
    {
      id: 'checks-reports',
      title: 'التقارير',
      items: [
        { id: 'checks-overdue', title: 'تقرير الشيكات المتأخرة والمفقودة' },
        { id: 'checks-due-report', title: 'تقرير الشيكات المستحقة' },
        { id: 'checks-movement', title: 'تقرير حركة الشيكات' },
      ],
    },
  ],

  inventory: [
    {
      id: 'inventory-setup',
      title: 'تهيئة النظام',
      items: [
        { id: 'inventory-items', title: 'دليل الأصناف', shortcut: 'Ctrl+F1' },
        { id: 'inventory-categories', title: 'الأصناف الرئيسية' },
        { id: 'inventory-units', title: 'دليل وحدات الأصناف' },
        { id: 'inventory-brands', title: 'دليل الماركات' },
        { id: 'inventory-warehouses', title: 'دليل المخازن' },
        { id: 'inventory-service-accounts', title: 'حسابات الأصناف الخدمية' },
        { id: 'inventory-bom-templates', title: 'نماذج تحويل الأصناف' },
        { id: 'inventory-user-warehouses', title: 'ربط المستخدمين بالمخازن' },
        { id: 'inventory-alt-items', title: 'دليل الأصناف البديلة' },
        { id: 'inventory-item-sizes', title: 'دليل مقاسات الأصناف' },
        { id: 'inventory-branch-pricing', title: 'دليل تسعيرات أصناف الفروع' },
        { id: 'inventory-import', title: 'استيراد الأصناف من ملف' },
      ],
    },
    {
      id: 'inventory-ops',
      title: 'العمليات',
      items: [
        { id: 'inventory-opening-stock', title: 'الأرصدة الافتتاحية للمخزون' },
        { id: 'inventory-transfer', title: 'أمر نقل مخزني' },
        { id: 'inventory-supply-in', title: 'سند توريد مخزني' },
        { id: 'inventory-issue-out', title: 'سند صرف مخزني' },
        { id: 'inventory-branch-send', title: 'إرسال بضاعة بين الفروع' },
        { id: 'inventory-branch-receive', title: 'استلام بضاعة بين الفروع' },
        { id: 'inventory-convert', title: 'تحويل الأصناف' },
        { id: 'inventory-request', title: 'طلب بضاعة' },
        { id: 'inventory-adjust', title: 'تسوية المخزون' },
        { id: 'inventory-freeze-items', title: 'توقيف الأصناف' },
      ],
    },
    {
      id: 'inventory-stocktake',
      title: 'عملية الجرد',
      items: [
        { id: 'inventory-stocktake-setup', title: 'تهيئة الجرد' },
        { id: 'inventory-stocktake-ops', title: 'عمليات وإدخال الجرد' },
        { id: 'inventory-stocktake-audit', title: 'مراجعة واعتماد الجرد' },
        { id: 'inventory-stocktake-reports', title: 'تقارير فوارق وتكرار الجرد' },
      ],
    },
    {
      id: 'inventory-reports',
      title: 'التقارير',
      items: [
        { id: 'inventory-stock-report', title: 'مخزون الأصناف' },
        { id: 'inventory-in-out', title: 'حركة الوارد والمنصرف' },
        { id: 'inventory-expired', title: 'الأصناف المنتهية الصلاحية' },
        { id: 'inventory-compare-warehouses', title: 'مقارنة كميات الأصناف في المخازن' },
        { id: 'inventory-adjust-reports', title: 'تقارير التسويات المخزنية' },
      ],
    },
  ],

  distribution: [
    {
      id: 'dist-setup',
      title: 'تهيئة التوزيع',
      items: [
        { id: 'dist-reps', title: 'دليل مندوبي التوزيع' },
        { id: 'dist-routes', title: 'دليل خطوط السير' },
        { id: 'dist-vans', title: 'عهد السيارات والمخازن المتنقلة' },
      ],
    },
    {
      id: 'dist-ops',
      title: 'العمليات',
      items: [
        { id: 'dist-van-load', title: 'أمر تحميل سيارة مندوب' },
        { id: 'dist-field-invoices', title: 'فواتير التوزيع الميداني' },
        { id: 'dist-custody-settle', title: 'تسوية عهدة ومتحصلات مندوب' },
      ],
    },
    {
      id: 'dist-reports',
      title: 'التقارير',
      items: [
        { id: 'dist-routes-report', title: 'تقرير حركة خطوط السير' },
        { id: 'dist-collections-report', title: 'تقرير متحصلات المناديب' },
        { id: 'dist-van-stock-report', title: 'جرد عهد السيارات' },
      ],
    },
  ],

  trade: [
    {
      id: 'trade-setup',
      title: 'تهيئة النظام',
      items: [
        { id: 'trade-parties', title: 'دليل العملاء والموردين' },
        { id: 'trade-po-templates', title: 'نماذج طلب شراء' },
        { id: 'trade-purchasers', title: 'دليل مندوبي الشراء' },
        { id: 'trade-supplier-link', title: 'ربط الموردين بالعملاء والأصناف' },
      ],
    },
    {
      id: 'trade-ops',
      title: 'العمليات',
      items: [
        { id: 'trade-po', title: 'طلب شراء', shortcut: 'Ctrl+F2' },
        { id: 'trade-grn', title: 'إشعار استلام مخزني' },
        { id: 'trade-purchase-inv', title: 'فاتورة شراء', shortcut: 'F2' },
        { id: 'trade-purchase-ret', title: 'فاتورة مردود مشتريات', shortcut: 'Alt+F2' },
        { id: 'trade-quote', title: 'عرض السعر' },
        { id: 'trade-sale-inv', title: 'فاتورة بيع' },
        { id: 'trade-sale-ret', title: 'فاتورة مردود مبيعات' },
        { id: 'trade-return-req', title: 'طلب إرجاع' },
        { id: 'trade-cost-adjust', title: 'تسوية التكلفة' },
        { id: 'trade-relink-fifo', title: 'إعادة ربط صنف بمورد' },
        { id: 'trade-forgotten', title: 'الأصناف المنسية' },
      ],
    },
    {
      id: 'trade-reports',
      title: 'التقارير',
      items: [
        { id: 'trade-purchase-summary', title: 'خلاصة المشتريات' },
        { id: 'trade-sales-summary', title: 'خلاصة المبيعات' },
        { id: 'trade-sales-profit', title: 'تقرير أرباح المبيعات' },
        { id: 'trade-cost-sell-prices', title: 'تقرير أسعار التكلفة والبيع' },
        { id: 'trade-due-dates', title: 'تقرير تواريخ استحقاق الفواتير' },
        { id: 'trade-contract-rebates', title: 'تقرير خصومات الموردين بالتعاقد' },
        { id: 'trade-price-watch', title: 'تقرير مراقبة ومقارنة أسعار الشراء' },
        { id: 'trade-in-out-prepost', title: 'تقرير الوارد والمنصرف قبل الترحيل', shortcut: 'Ctrl+F10' },
        { id: 'trade-stagnant', title: 'تقرير الأصناف الراكدة' },
      ],
    },
  ],

  pos: [
    {
      id: 'pos-setup',
      title: 'تهيئة النظام',
      items: [
        { id: 'pos-barcodes', title: 'دليل الباركودات' },
        { id: 'pos-shifts', title: 'دليل فترات العمل' },
        { id: 'pos-registers', title: 'دليل نقاط البيع' },
        { id: 'pos-payments', title: 'دليل طرق الدفع' },
        { id: 'pos-blocked-barcodes', title: 'قائمة الباركودات المحظورة' },
      ],
    },
    {
      id: 'pos-ops',
      title: 'العمليات',
      items: [
        { id: 'pos-direct-sale', title: 'فاتورة البيع المباشر' },
        { id: 'pos-direct-return', title: 'فاتورة مردود البيع المباشر' },
        { id: 'pos-edit-prices', title: 'تعديل أسعار البيع' },
        { id: 'pos-return-vouchers', title: 'سند صرف وقبض فواتير مردود' },
        { id: 'pos-review-returns', title: 'مراجعة فواتير المردود' },
      ],
    },
    {
      id: 'pos-tools',
      title: 'العروض والباركود والموازين',
      items: [
        { id: 'pos-promos', title: 'العروض الترويجية' },
        { id: 'pos-barcode-designer', title: 'توليد وتصميم الباركود' },
        { id: 'pos-scales', title: 'نظام الميازين' },
        { id: 'pos-price-checker', title: 'المساعد السعري' },
        { id: 'pos-cards', title: 'نظام البيع بالبطائق' },
        { id: 'pos-draws', title: 'سحوبات المهرجانات' },
      ],
    },
    {
      id: 'pos-posting-reports',
      title: 'عملية الترحيل والتقارير',
      items: [
        { id: 'pos-batch-post', title: 'إنشاء وترحيل إجماليات البيع المباشر' },
        { id: 'pos-cashier-daily', title: 'تقرير يومية الكاشير' },
        { id: 'pos-receipt-search', title: 'البحث عن فاتورة البيع المباشر' },
        { id: 'pos-shift-sales', title: 'تقرير مبيعات فترات العمل' },
      ],
    },
  ],

  sms: [
    {
      id: 'sms-setup',
      title: 'تهيئة الرسائل القصيرة',
      items: [
        { id: 'sms-settings', title: 'إعدادات الرسائل القصيرة' },
        { id: 'sms-accounts', title: 'دليل حسابات الرسائل القصيرة' },
        { id: 'sms-subscriptions', title: 'دليل اشتراك الرسائل القصيرة' },
      ],
    },
    {
      id: 'sms-ops',
      title: 'العمليات والإشعارات',
      items: [
        { id: 'sms-send', title: 'إرسال رسالة قصيرة' },
        { id: 'sms-templates', title: 'قوالب إشعارات الفواتير والسندات' },
        { id: 'sms-log', title: 'سجل الرسائل المرسلة' },
      ],
    },
  ],

  suites: [
    {
      id: 'suites-kpis',
      title: 'مؤشرات الأداء (KPIs)',
      items: [
        { id: 'suites-kpi-stats', title: 'تقرير الإحصائيات' },
        { id: 'suites-kpi-designer', title: 'مصمم التقارير' },
        { id: 'suites-kpi-exec', title: 'مراقبة مؤشرات الإدارة العليا' },
      ],
    },
    {
      id: 'suites-budgets',
      title: 'إدارة الموازنات التقديرية',
      items: [
        { id: 'suites-budget-ops', title: 'إعداد الموازنة السنوية' },
        { id: 'suites-budget-variance', title: 'تقرير الميزانية التقديرية والانحرافات' },
      ],
    },
    {
      id: 'suites-help',
      title: 'المساعدة والأنظمة المتكاملة',
      items: [
        { id: 'suites-notes', title: 'قائمة ملاحظات' },
        { id: 'suites-hotkeys', title: 'دليل المفاتيح الساخنة' },
        { id: 'suites-admin-messages', title: 'الرسائل الإدارية' },
      ],
    },
  ],

  security: [
    {
      id: 'security-license',
      title: 'الترخيص والتفعيل المحلي',
      items: [
        { id: 'security-license-status', title: 'حالة الترخيص الرقمي' },
        { id: 'security-machine-id', title: 'بصمة الجهاز ومفاتيح التفعيل' },
        { id: 'security-audit', title: 'سجل التحقق والتدقيق' },
      ],
    },
    {
      id: 'security-backup',
      title: 'النسخ الاحتياطي والصيانة',
      items: [
        { id: 'security-encrypted-backup', title: 'النسخ الاحتياطي المشفر' },
        { id: 'security-integrity-check', title: 'فحص سلامة قاعدة البيانات' },
      ],
    },
  ],
} as const satisfies Partial<Record<RibbonModuleId, readonly PrimaryMenuGroup[]>>;

type MenuCatalogMap = typeof ERP_MODULE_MENUS;
export type ErpScreenId = MenuCatalogMap[keyof MenuCatalogMap][number]['items'][number]['id'];

export const MENU_GROUPS_BY_MODULE: Partial<Record<RibbonModuleId, readonly PrimaryMenuGroup[]>> =
  ERP_MODULE_MENUS;

/**
 * Legacy flat IDs preserved strictly for migrating persisted v1 storage or bookmarks.
 */
export const LEGACY_TAB_ALIASES: Record<string, ErpScreenId> = {
  invoice: 'pos-direct-sale',
  ledger: 'ledger-journal-entries',
  license: 'security-license-status',
  sysadmin: 'sysadmin-general-settings',
  checks: 'checks-incoming',
  inventory: 'inventory-stock-report',
  distribution: 'dist-van-load',
  trade: 'trade-sale-inv',
  sms: 'sms-send',
  suites: 'suites-kpi-stats',
};

export interface FlattenedWindowEntry {
  id: ErpScreenId;
  title: string;
  breadcrumb: string;
  moduleId: RibbonModuleId;
  moduleTitle: string;
  primaryGroup: string;
  shortcut?: string;
}

export const ALL_ERP_WINDOWS: FlattenedWindowEntry[] = (() => {
  const list: FlattenedWindowEntry[] = [];
  (Object.keys(ERP_MODULE_MENUS) as RibbonModuleId[]).forEach((moduleId) => {
    const groups = MENU_GROUPS_BY_MODULE[moduleId] ?? [];
    const moduleTitle = MODULE_DISPLAY_LABELS[moduleId];
    groups.forEach((group) => {
      group.items.forEach((item) => {
        list.push({
          id: item.id as ErpScreenId,
          title: item.title,
          breadcrumb: `${moduleTitle} / ${group.title} / ${item.title}`,
          moduleId,
          moduleTitle,
          primaryGroup: group.title,
          shortcut: item.shortcut,
        });
      });
    });
  });
  return list;
})();

export const WINDOW_BY_ID: Record<string, FlattenedWindowEntry> = Object.fromEntries(
  ALL_ERP_WINDOWS.map((w) => [w.id, w])
);

/**
 * Safe, non-browser-destructive global keyboard shortcuts mapped strictly to real ERP screens.
 */
export const GLOBAL_SHORTCUT_BINDINGS: Record<string, ErpScreenId> = {
  F2: 'trade-purchase-inv',
  'Ctrl+F2': 'trade-po',
  'Alt+F2': 'trade-purchase-ret',
  'Shift+F1': 'sysadmin-refresh-items',
  'Ctrl+F1': 'inventory-items',
  'Ctrl+F3': 'ledger-search',
  F4: 'ledger-cash-report',
  F6: 'ledger-receipt-voucher',
  F7: 'ledger-payment-voucher',
  F8: 'ledger-simple-entry',
  'Ctrl+F8': 'ledger-journal-entries',
  F9: 'ledger-statement',
  'Ctrl+F10': 'trade-in-out-prepost',
};

export function matchShortcutCombo(e: KeyboardEvent): ErpScreenId | undefined {
  const fnMatch = /^F([1-9]|1[0-2])$/i.exec(e.key);
  if (!fnMatch) return undefined;
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  parts.push(`F${fnMatch[1]}`);
  return GLOBAL_SHORTCUT_BINDINGS[parts.join('+')];
}

export function normalizeWindowId(rawId: string): WorkspaceTabId | null {
  if (rawId === 'overview') return 'overview';
  const aliasTarget = LEGACY_TAB_ALIASES[rawId];
  if (aliasTarget && WINDOW_BY_ID[aliasTarget]) return aliasTarget;
  if (WINDOW_BY_ID[rawId]) return rawId as ErpScreenId;
  return null;
}

export function isRegisteredWindowId(rawTabId: string): boolean {
  return normalizeWindowId(rawTabId) !== null;
}

export function resolveWorkspaceTab(rawTabId: string): WorkspaceTab {
  const normalized = normalizeWindowId(rawTabId);
  if (normalized === 'overview' || normalized === null) {
    return {
      id: 'overview',
      title: 'الرئيسية',
      breadcrumb: 'الرئيسية / منصة القيادة المالية',
      moduleId: 'sysadmin',
      closable: false,
    };
  }

  const found = WINDOW_BY_ID[normalized];
  if (!found) {
    return {
      id: 'overview',
      title: 'الرئيسية',
      breadcrumb: 'الرئيسية / منصة القيادة المالية',
      moduleId: 'sysadmin',
      closable: false,
    };
  }

  return {
    id: found.id,
    title: found.title,
    breadcrumb: found.breadcrumb,
    moduleId: found.moduleId,
    primaryGroup: found.primaryGroup,
    shortcut: found.shortcut,
    closable: true,
  };
}
