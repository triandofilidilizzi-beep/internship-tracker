// Контурная иллюстрация (линия 2px, цвет бордо) для пустых состояний.
export default function EmptyIllustration({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 110"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="22" y="38" width="116" height="62" rx="6" />
      <path d="M22 44l58 36 58-36" />
      <path d="M22 100l42-34M138 100L96 66" />
      <path d="M52 38V14h56v24" />
      <path d="M64 26h32M64 34h20" />
    </svg>
  )
}
