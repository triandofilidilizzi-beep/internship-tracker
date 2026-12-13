// Единственный слой доступа к данным. Позже localStorage можно заменить на API,
// не меняя экраны. Все операции с откликами учитывают userId.
import { seedApplications } from '../data/seed.js'

export const LOCAL_USER_ID = 'local'
const KEY = 'internship-tracker:v1'

function readAll() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === null) {
      writeAll(seedApplications)
      return [...seedApplications]
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeAll(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // хранилище недоступно (приватный режим, переполнение): работаем без сохранения
  }
}

export function claimLocalApplications(userId) {
  // При переносе ошибки должны дойти до формы входа. Повреждённые данные
  // нельзя заменять пустым массивом.
  const raw = localStorage.getItem(KEY)
  const items = raw === null ? seedApplications : JSON.parse(raw)
  if (!Array.isArray(items)) throw new Error('Invalid applications storage')
  if (raw !== null && !items.some((item) => item.userId === LOCAL_USER_ID)) return

  const migrated = items.map((item) =>
    item.userId === LOCAL_USER_ID ? { ...item, userId } : item,
  )
  localStorage.setItem(KEY, JSON.stringify(migrated))
}

function newId() {
  return crypto.randomUUID()
}

export function list(userId = LOCAL_USER_ID) {
  return readAll().filter((a) => a.userId === userId)
}

export function get(id, userId = LOCAL_USER_ID) {
  return list(userId).find((a) => a.id === id) ?? null
}

export function create(data, userId = LOCAL_USER_ID) {
  const now = new Date().toISOString()
  const item = {
    outcome: '',
    url: '',
    notes: '',
    deadline: '',
    questions: [],
    contacts: [],
    ...data,
    id: newId(),
    userId,
    createdAt: now,
    updatedAt: now,
  }
  writeAll([...readAll(), item])
  return item
}

export function update(id, patch, userId = LOCAL_USER_ID) {
  let updated = null
  const items = readAll().map((a) => {
    if (a.id === id && a.userId === userId) {
      updated = { ...a, ...patch, id: a.id, userId: a.userId, updatedAt: new Date().toISOString() }
      return updated
    }
    return a
  })
  writeAll(items)
  return updated
}

export function remove(id, userId = LOCAL_USER_ID) {
  writeAll(readAll().filter((a) => !(a.id === id && a.userId === userId)))
}

export { newId }
