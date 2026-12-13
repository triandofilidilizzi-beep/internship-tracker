import EmptyIllustration from './art/EmptyIllustration'
import { Flower } from './art/Shapes'

// Пустое состояние: размытый градиент + контурная SVG-иллюстрация + рукописная подпись.
export default function EmptyState({ children }) {
  return (
    <div className="relative isolate my-6 overflow-hidden rounded-xl bg-soft p-8 text-center [clip-path:inset(0_round_var(--radius-xl))]">
      {/* Размытый градиент лежит в своей скруглённой обёртке и не выходит за края */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className="absolute -inset-4 bg-[radial-gradient(circle_at_50%_40%,var(--color-secondary),var(--color-background)_70%)] blur-xl" />
      </div>
      <Flower className="absolute -right-3 -top-3 size-16 text-secondary" />
      <div className="relative grid justify-items-center gap-4">
        <EmptyIllustration className="h-24 w-auto text-primary" />
        <p className="font-script text-2xl font-medium text-foreground">{children}</p>
      </div>
    </div>
  )
}
