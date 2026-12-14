// Выбранный вид главного экрана: "list" или "kanban", отдельно для каждого пользователя.
// Ключ внутри localStorage: { "<userId>": "list" | "kanban" }. Любая ошибка даёт список.
export const VIEWS = ['list', 'kanban']
const KEY = 'internship-tracker:view:v1'

function need(userId) {
  if (!userId) throw new Error('storage/view: не передан userId')
  return userId
}

function readAll() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export function getView(userId) {
  need(userId)
  const v = readAll()[userId]
  return VIEWS.includes(v) ? v : 'list'
}

export function setView(userId, view) {
  need(userId)
  if (!VIEWS.includes(view)) return
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [userId]: view }))
  } catch {
    // хранилище недоступно: вид просто не запомнится
  }
}
