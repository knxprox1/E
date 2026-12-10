import { RibbonModuleId } from '../types/erp';

interface ErpModuleIconProps {
  id: RibbonModuleId;
}

export function ErpModuleIcon({ id }: ErpModuleIconProps) {
  switch (id) {
    case 'sysadmin':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-sys" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#3730A3" />
            </linearGradient>
          </defs>
          <path
            d="M20 5.5 L22.9 8.1 L26.7 7.4 L28 11.1 L31.6 12.6 L30.9 16.4 L33.4 19.5 L30.8 22.6 L31.5 26.4 L27.8 27.8 L26.3 31.4 L22.5 30.8 L20 33.3 L16.9 30.7 L13.1 31.3 L11.8 27.6 L8.2 26.1 L8.9 22.3 L6.4 19.2 L9 16.1 L8.3 12.3 L12 10.9 L13.5 7.3 L17.3 7.9 Z"
            fill="url(#fg-sys)"
          />
          <circle cx="19.9" cy="19.4" r="6.8" fill="#EFF6FF" />
          <circle cx="19.9" cy="19.4" r="4.5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.2" />
          <circle cx="19.9" cy="19.4" r="2.1" fill="#1D4ED8" />
        </svg>
      );

    case 'ledger':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-led" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect x="7" y="5.5" width="24" height="27.5" rx="4" fill="url(#fg-led)" />
          <rect x="7" y="5.5" width="5.5" height="27.5" rx="2" fill="#1D4ED8" />
          <rect x="15.5" y="11" width="11.5" height="2.6" rx="1.3" fill="#FFFFFF" />
          <rect x="15.5" y="16.8" width="9" height="2.4" rx="1.2" fill="#93C5FD" />
          <rect x="15.5" y="22.4" width="11" height="2.4" rx="1.2" fill="#93C5FD" />
          <circle cx="29.5" cy="28" r="6" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.8" />
          <path
            d="M27.1 28 L28.8 29.7 L32.2 26.2"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );

    case 'checks':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-chk" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          <rect
            x="4.5"
            y="9.5"
            width="31"
            height="21"
            rx="4"
            fill="#FFFFFF"
            stroke="url(#fg-chk)"
            strokeWidth="2.1"
          />
          <rect x="4.5" y="14.5" width="31" height="4.8" fill="url(#fg-chk)" />
          <rect x="8.5" y="22.8" width="13.5" height="2.4" rx="1.2" fill="#7DD3FC" />
          <circle cx="29.2" cy="24.2" r="3.4" fill="#F59E0B" />
        </svg>
      );

    case 'inventory':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-inv" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <path d="M20 5 L33.5 12.2 L20 19.4 L6.5 12.2 Z" fill="#34D399" />
          <path d="M6.5 12.2 L20 19.4 L20 35 L6.5 27.8 Z" fill="url(#fg-inv)" />
          <path d="M33.5 12.2 L20 19.4 L20 35 L33.5 27.8 Z" fill="#065F46" />
          <path d="M13.2 8.6 L26.8 15.8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'distribution':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-dst" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <rect x="4.5" y="10.5" width="20" height="16" rx="3" fill="url(#fg-dst)" />
          <path d="M24.5 14.5 H31.5 L35.5 19.8 V26.5 H24.5 Z" fill="#38BDF8" />
          <rect x="26.5" y="16.6" width="5.5" height="3.6" rx="1" fill="#FFFFFF" />
          <circle cx="11.5" cy="28.2" r="4" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.6" />
          <circle cx="29.5" cy="28.2" r="4" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.6" />
          <rect x="8.5" y="14.5" width="9.5" height="2" rx="1" fill="#BAE6FD" />
        </svg>
      );

    case 'trade':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-trd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect x="16.5" y="6" width="11" height="5.2" rx="1.6" fill="#10B981" />
          <path d="M11 12.5 H33.5 L30.8 25 H13.8 Z" fill="url(#fg-trd)" />
          <path
            d="M5.5 8.5 H10 L13.2 25 H30.5"
            stroke="#92400E"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="15.5" cy="30.5" r="3.1" fill="#0F172A" />
          <circle cx="28.5" cy="30.5" r="3.1" fill="#0F172A" />
        </svg>
      );

    case 'pos':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-pos" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <rect
            x="8"
            y="5"
            width="24"
            height="30"
            rx="3.5"
            fill="#FFFFFF"
            stroke="url(#fg-pos)"
            strokeWidth="2.2"
          />
          <rect x="12.5" y="10.5" width="15" height="3.2" rx="1.4" fill="url(#fg-pos)" />
          <rect x="12.5" y="16.8" width="2.6" height="9" rx="0.8" fill="#0F172A" />
          <rect x="17" y="16.8" width="1.6" height="9" rx="0.6" fill="#0F172A" />
          <rect x="20.2" y="16.8" width="3" height="9" rx="0.8" fill="#0F172A" />
          <rect x="25" y="16.8" width="2.5" height="9" rx="0.8" fill="#0F172A" />
          <path d="M10.5 29.5 H29.5" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'sms':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-sms" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <path
            d="M6.5 10.5 C6.5 8.3 8.3 6.5 10.5 6.5 H29.5 C31.7 6.5 33.5 8.3 33.5 10.5 V24.5 C33.5 26.7 31.7 28.5 29.5 28.5 H16 L9 34 V28.5 H10.5 C8.3 28.5 6.5 26.7 6.5 24.5 Z"
            fill="url(#fg-sms)"
          />
          <rect x="12" y="13.5" width="15.5" height="2.6" rx="1.3" fill="#FFFFFF" />
          <rect x="12" y="19" width="10.5" height="2.6" rx="1.3" fill="#BAE6FD" />
          <circle cx="32" cy="9" r="5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.8" />
        </svg>
      );

    case 'quickrun':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-qr" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <path
            d="M22.5 4.5 L9.5 22 H19 L16.8 35.5 L30.5 18 H21 Z"
            fill="url(#fg-qr)"
            stroke="#92400E"
            strokeOpacity="0.25"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'suites':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-sui" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect x="6.5" y="6.5" width="12" height="12" rx="3.2" fill="url(#fg-sui)" />
          <rect x="21.5" y="6.5" width="12" height="12" rx="3.2" fill="#0EA5E9" />
          <rect x="6.5" y="21.5" width="12" height="12" rx="3.2" fill="#10B981" />
          <rect
            x="21.5"
            y="21.5"
            width="12"
            height="12"
            rx="3.2"
            fill="#FFFFFF"
            stroke="url(#fg-sui)"
            strokeWidth="2.3"
          />
        </svg>
      );

    case 'security':
      return (
        <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]" aria-hidden="true">
          <defs>
            <linearGradient id="fg-sec" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <path
            d="M20 5 L32 9.6 V19 C32 26.8 26.8 32.8 20 35 C13.2 32.8 8 26.8 8 19 V9.6 Z"
            fill="url(#fg-sec)"
          />
          <path
            d="M14.8 19.6 L18.5 23.4 L25.6 16"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      );
  }
}
