export type ErpEmblemId =
  | 'sales'
  | 'cash'
  | 'cashbox'
  | 'receivables'
  | 'payables'
  | 'inventory'
  | 'ledger'
  | 'checks'
  | 'distribution'
  | 'trade'
  | 'sms'
  | 'suites'
  | 'sysadmin'
  | 'license'
  | 'backup';

interface ErpEmblemIconProps {
  id: ErpEmblemId;
  className?: string;
}

export function ErpEmblemIcon({ id, className = 'w-5 h-5' }: ErpEmblemIconProps) {
  switch (id) {
    case 'sales':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M5.5 3.5H18.5C19.3 3.5 20 4.2 20 5V20.5L17 18.8L14.5 20.5L12 18.8L9.5 20.5L7 18.8L4 20.5V5C4 4.2 4.7 3.5 5.5 3.5Z"
            fill="#D1FAE5"
            stroke="#059669"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M8 8.5H16" stroke="#059669" strokeWidth="1.65" strokeLinecap="round" />
          <path d="M8 12.2H13.5" stroke="#10B981" strokeWidth="1.65" strokeLinecap="round" />
          <circle cx="16" cy="14" r="1.5" fill="#059669" />
        </svg>
      );

    case 'cash':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M3.5 9L12 4L20.5 9H3.5Z"
            fill="#BFDBFE"
            stroke="#1D4ED8"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <rect x="4" y="18" width="16" height="2.5" rx="1" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.4" />
          <path d="M7 9V18M12 9V18M17 9V18" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );

    case 'cashbox':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="14" rx="2.6" fill="#D1FAE5" stroke="#059669" strokeWidth="1.65" />
          <rect x="6.5" y="8" width="11" height="8" rx="1.4" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.4" />
          <circle cx="12" cy="12" r="2.1" fill="#059669" />
          <path d="M16 12H17.5" stroke="#059669" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'payables':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4.5" width="16" height="15" rx="2.5" fill="#FFE4E6" stroke="#E11D48" strokeWidth="1.65" />
          <path d="M8 9.5H16" stroke="#BE123C" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 13.5H12.5" stroke="#E11D48" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M14.5 14.5L17 17M17 14.5L14.5 17" stroke="#BE123C" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'receivables':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.65" />
          <circle cx="12" cy="12" r="5.5" fill="#FFFFFF" fillOpacity="0.65" />
          <path
            d="M12 7.8V12.2L15 14"
            stroke="#B45309"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'inventory':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
            fill="#E0E7FF"
            stroke="#4338CA"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M4 7.5L12 12L20 7.5" stroke="#4338CA" strokeWidth="1.55" strokeLinejoin="round" />
          <path d="M12 12V21" stroke="#4F46E5" strokeWidth="1.55" />
          <path d="M8 5.2L16 9.8" stroke="#6366F1" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'ledger':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 4V20" stroke="#1D4ED8" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8 20H16" stroke="#1D4ED8" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M5 7.5H19" stroke="#2563EB" strokeWidth="1.65" strokeLinecap="round" />
          <path
            d="M5 7.5L2.8 13.5H7.2L5 7.5Z"
            fill="#DBEAFE"
            stroke="#1D4ED8"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M19 7.5L16.8 13.5H21.2L19 7.5Z"
            fill="#D1FAE5"
            stroke="#059669"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'checks':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="5.5" width="18" height="13" rx="2.6" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.65" />
          <rect x="3" y="9" width="18" height="3" fill="#2563EB" fillOpacity="0.25" />
          <path d="M6.5 14.5H12.5" stroke="#1D4ED8" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="16.5" cy="14.5" r="1.8" fill="#F59E0B" />
        </svg>
      );

    case 'distribution':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="2.5" y="6" width="12.5" height="10" rx="2" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.65" />
          <path
            d="M15 9H18.8L21.5 12.2V16H15V9Z"
            fill="#BAE6FD"
            stroke="#0284C7"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="7" cy="17.5" r="2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.65" />
          <circle cx="17.5" cy="17.5" r="2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.65" />
        </svg>
      );

    case 'trade':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M5.5 8H18.5L19.6 19.5C19.7 20.1 19.2 20.5 18.6 20.5H5.4C4.8 20.5 4.3 20.1 4.4 19.5L5.5 8Z"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 8V6.5C8.5 4.6 10.1 3 12 3C13.9 3 15.5 4.6 15.5 6.5V8"
            stroke="#B45309"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path d="M9 12.5H15" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'sms':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M4 6.5C4 5.1 5.1 4 6.5 4H17.5C18.9 4 20 5.1 20 6.5V14.5C20 15.9 18.9 17 17.5 17H10.5L6 20.5V17H6.5C5.1 17 4 15.9 4 14.5V6.5Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M8 9.2H16" stroke="#0369A1" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 12.5H13" stroke="#0284C7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'suites':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2" fill="#BFDBFE" stroke="#1D4ED8" strokeWidth="1.55" />
          <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.55" />
          <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2" fill="#D1FAE5" stroke="#059669" strokeWidth="1.55" />
          <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.55" />
        </svg>
      );

    case 'sysadmin':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3.5L13.7 5.1L16 4.8L16.7 7L18.9 7.8L18.5 10.1L20.1 12L18.5 13.9L18.9 16.2L16.7 17L16 19.2L13.7 18.9L12 20.5L10.3 18.9L8 19.2L7.3 17L5.1 16.2L5.5 13.9L3.9 12L5.5 10.1L5.1 7.8L7.3 7L8 4.8L10.3 5.1L12 3.5Z"
            fill="#DBEAFE"
            stroke="#1D4ED8"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3.2" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.65" />
        </svg>
      );

    case 'license':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="8.5" cy="12" r="4.5" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.65" />
          <circle cx="8.5" cy="12" r="1.5" fill="#1D4ED8" />
          <path d="M13 12H20.5V15" stroke="#1D4ED8" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.5 12V14.2" stroke="#2563EB" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'backup':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4.5" width="16" height="6.2" rx="2" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.6" />
          <rect x="4" y="13.3" width="16" height="6.2" rx="2" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.6" />
          <circle cx="16.5" cy="7.6" r="1.1" fill="#10B981" />
          <circle cx="16.5" cy="16.4" r="1.1" fill="#2563EB" />
        </svg>
      );
  }
}
