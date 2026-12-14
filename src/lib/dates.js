// Даты в формате ГГГГ-ММ-ДД сравниваются по местной дате пользователя, а не по UTC
// (см. ARCHITECTURE.md, раздел 10.2): toISOString() ночью по Москве даёт вчерашний день.

const pad = (n) => String(n).padStart(2, '0')

// Сегодняшняя дата по местному времени браузера. now можно передать для проверки.
export function todayLocal(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// Разбор 'ГГГГ-ММ-ДД'. Неверный формат и несуществующие даты (2026-02-30) дают null.
export function parseYmd(value) {
  if (typeof value !== 'string') return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  const t = new Date(Date.UTC(y, mo - 1, d))
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null
  return { y, m: mo, d }
}

// Число календарных дней от from до to (to позже: положительное). Обе даты переводятся
// в UTC-полночь одинаково, поэтому часовой пояс и переход на летнее время не влияют.
// Неверная дата: null.
export function daysBetween(from, to) {
  const a = parseYmd(from)
  const b = parseYmd(to)
  if (!a || !b) return null
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000)
}

// Склонение слова «день» для числа: 1 день, 2 дня, 5 дней, 11 дней, 21 день.
export function pluralDays(n) {
  const abs = Math.abs(n)
  const last = abs % 10
  const lastTwo = abs % 100
  if (last === 1 && lastTwo !== 11) return 'день'
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'дня'
  return 'дней'
}
