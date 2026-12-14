import { cn } from '@/lib/utils'

const LABELS = {
  female: 'Силуэт: женский',
  male: 'Силуэт: мужской',
  unspecified: 'Силуэт: нейтральный',
}

// Схематичный контурный силуэт вместо фото (DESIGN.md, «Моя карточка»). Это не фото и не аватар.
export default function Silhouette({ gender = 'unspecified', className }) {
  const g = LABELS[gender] ? gender : 'unspecified'
  return (
    <svg
      role="img"
      aria-label={LABELS[g]}
      viewBox="0 0 80 80"
      className={cn('shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <clipPath id={`silhouette-clip-${g}`}>
          <circle cx="40" cy="40" r="38" />
        </clipPath>
      </defs>
      <circle cx="40" cy="40" r="38" className="fill-soft stroke-tertiary" strokeWidth="1.5" />
      <g clipPath={`url(#silhouette-clip-${g})`} className="stroke-primary">
        <path d="M14 82 C14 62 26 54 40 54 C54 54 66 62 66 82" />
        <circle cx="40" cy="32" r="11" />
        {g === 'female' && (
          <>
            <path d="M29 32 C27 18 34 14 40 14 C46 14 53 18 51 32" />
            <path d="M29 32 C28 42 26 48 22 56" />
            <path d="M51 32 C52 42 54 48 58 56" />
          </>
        )}
        {g === 'male' && <path d="M29 29 C29 19 34 16 40 16 C46 16 51 19 51 29" />}
      </g>
    </svg>
  )
}
