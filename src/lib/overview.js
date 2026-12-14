import { STATUSES } from '../constants.js'
import { daysBetween, pluralDays } from './dates.js'

// Расчёты для блока «Обзор». Только чтение: из откликов текущего пользователя,
// без новых полей и без обращения к хранилищу (см. ARCHITECTURE.md, раздел 10.2).

// Статистика по ТЕКУЩИМ статусам. Истории переходов нет, поэтому воронки здесь нет.
export function computeStats(applications) {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s.value, 0]))
  let offer = 0
  let rejected = 0
  let undecided = 0
  for (const a of applications) {
    if (Object.hasOwn(byStatus, a.status)) byStatus[a.status] += 1
    if (a.status === 'result') {
      if (a.outcome === 'offer') offer += 1
      else if (a.outcome === 'rejected') rejected += 1
      else undecided += 1
    }
  }
  const finished = offer + rejected
  return {
    total: applications.length,
    byStatus,
    offer,
    rejected,
    undecided,
    finished,
    // Целый процент; null, если завершённых нет (тогда «0 %» не показываем).
    offerShare: finished > 0 ? Math.round((offer / finished) * 100) : null,
  }
}

export const DEADLINE_HORIZON_DAYS = 14

// Пометка дедлайна. null, если дедлайн не актуален: статус «Итог», пусто, неверная дата.
// today: 'ГГГГ-ММ-ДД' (todayLocal()).
export function deadlineInfo(app, today) {
  if (!app || app.status === 'result') return null
  const days = daysBetween(today, app.deadline)
  if (days === null) return null
  if (days < 0) {
    const n = -days
    return { days, kind: 'overdue', label: `Просрочен на ${n} ${pluralDays(n)}` }
  }
  if (days === 0) return { days, kind: 'today', label: 'Дедлайн сегодня' }
  if (days === 1) return { days, kind: 'tomorrow', label: 'Дедлайн завтра' }
  return { days, kind: 'soon', label: `Дедлайн через ${days} ${pluralDays(days)}` }
}

// Для блока «Ближайшие дедлайны»: просроченные (самые давние первыми) и 0…horizon дней вперёд.
export function groupDeadlines(applications, today, horizon = DEADLINE_HORIZON_DAYS) {
  const overdue = []
  const upcoming = []
  for (const app of applications) {
    const info = deadlineInfo(app, today)
    if (!info) continue
    if (info.days < 0) overdue.push({ app, info })
    else if (info.days <= horizon) upcoming.push({ app, info })
  }
  const byDate = (x, y) =>
    x.app.deadline.localeCompare(y.app.deadline) || x.app.company.localeCompare(y.app.company, 'ru')
  overdue.sort(byDate)
  upcoming.sort(byDate)
  return { overdue, upcoming }
}
