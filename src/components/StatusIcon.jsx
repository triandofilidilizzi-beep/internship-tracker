import { cn } from '@/lib/utils'

// Значок-форма статуса (DESIGN.md): цвет не единственный признак.
export default function StatusIcon({ variant, className }) {
  const common = { 'aria-hidden': true, viewBox: '0 0 16 16', className: cn('shrink-0', className) }
  switch (variant) {
    case 'wishlist':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="8" cy="8" r="6" strokeDasharray="2.4 2.4" />
        </svg>
      )
    case 'sent':
      return (
        <svg {...common} fill="currentColor">
          <rect x="4" y="4" width="8" height="8" rx="1.2" transform="rotate(45 8 8)" />
        </svg>
      )
    case 'interview':
      return (
        <svg {...common} fill="currentColor">
          {Array.from({ length: 8 }, (_, i) => (
            <circle key={i} cx="8" cy="3.6" r="2.3" transform={`rotate(${i * 45} 8 8)`} />
          ))}
          <circle cx="8" cy="8" r="3.6" />
        </svg>
      )
    case 'offer':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="8" r="6.5" />
          <path d="M5 8.2l2.2 2.2L11 6" />
        </svg>
      )
    case 'rejected':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="8" cy="8" r="6.5" />
          <path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4" />
        </svg>
      )
    default: // result: итог не выбран, полукруг
      return (
        <svg {...common} fill="currentColor" stroke="currentColor" strokeWidth="1.5">
          <circle cx="8" cy="8" r="6" fill="none" />
          <path d="M8 2a6 6 0 0 1 0 12z" />
        </svg>
      )
  }
}
