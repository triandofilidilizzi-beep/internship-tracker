export const STATUSES = [
  { value: 'wishlist', label: 'Хочу откликнуться' },
  { value: 'sent', label: 'Отправлено' },
  { value: 'interview', label: 'Собеседование' },
  { value: 'result', label: 'Итог' },
]

export const OUTCOMES = [
  { value: 'offer', label: 'Оффер' },
  { value: 'rejected', label: 'Отказ' },
]

export function statusLabel(app) {
  const base = STATUSES.find((s) => s.value === app.status)?.label ?? app.status
  if (app.status === 'result' && app.outcome) {
    const o = OUTCOMES.find((x) => x.value === app.outcome)
    return o ? `${base}: ${o.label}` : base
  }
  return base
}

// Вариант оформления статуса (см. DESIGN.md, раздел «Статусы»).
export function statusVariant(app) {
  if (app.status === 'result') {
    if (app.outcome === 'offer') return 'offer'
    if (app.outcome === 'rejected') return 'rejected'
    return 'result'
  }
  return app.status
}
