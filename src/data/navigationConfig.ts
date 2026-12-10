import { RibbonModuleConfig } from '../types/erp';

export const RIBBON_MODULES: RibbonModuleConfig[] = [
  { id: 'sysadmin', label: 'إدارة النظام' },
  { id: 'ledger', label: 'الأستاذ العام' },
  { id: 'checks', label: 'الشيكات' },
  { id: 'inventory', label: 'إدارة المخزون' },
  { id: 'distribution', label: 'نظام التوزيع' },
  { id: 'trade', label: 'المشتريات والمبيعات' },
  { id: 'pos', label: 'نقاط البيع' },
  { id: 'sms', label: 'الرسائل النصية' },
  { id: 'quickrun', label: 'التشغيل السريع', opensCommandPalette: true },
  { id: 'suites', label: 'من أنظمتنا' },
  { id: 'security', label: 'تأمين النظام' },
];
