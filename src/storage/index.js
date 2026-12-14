// Единственный слой доступа к данным откликов. Позже localStorage можно заменить на API,
// не меняя экраны. Все функции требуют userId (id вошедшего пользователя).
// Пользователи и сессия лежат отдельно, в ./auth.js.
import { DEMO_USER_ID, seedApplications } from '../data/seed.js'

// Старые отклики ИДЗ1 остаются в отдельном локальном профиле.
export const LOCAL_USER_ID = 'local'
const KEY = 'internship-tracker:v1'
function readAll(withSeed = true) {
  const raw = localStorage.getItem(KEY)
  if (raw === null) return withSeed ? seedApplications : []
  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed) || parsed.some((item) => !item || typeof item.userId !== 'string' || typeof item.id !== 'string')) {
    throw new Error('Invalid applications storage')
  }
  return parsed
}

function writeAll(items) {
  localStorage.setItem(KEY, JSON.stringify(items))
}

function newId() {
  return crypto.randomUUID()
}

// Забытый userId должен давать ошибку, а не молча попадать в чужие или «пустые» записи.
function need(userId) {
  if (!userId) throw new Error('storage: не передан userId')
  return userId
}

export function list(userId) {
  need(userId)
  return readAll().filter((a) => a.userId === userId)
}

export function hasApplicationsFor(matchesOwner) {
  try {
    return readAll(false).some(({ userId }) => matchesOwner(userId))
  } catch {
    return false
  }
}

export function get(id, userId) {
  return list(userId).find((a) => a.id === id) ?? null
}

export function create(data, userId) {
  need(userId)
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
  writeAll([...readAll(userId === DEMO_USER_ID), item])
  return item
}

export function update(id, patch, userId) {
  need(userId)
  let updated = null
  const items = readAll().map((a) => {
    if (a.id === id && a.userId === userId) {
      updated = { ...a, ...patch, id: a.id, userId: a.userId, updatedAt: new Date().toISOString() }
      return updated
    }
    return a
  })
  if (updated) writeAll(items)
  return updated
}

export function remove(id, userId) {
  need(userId)
  const items = readAll()
  const remaining = items.filter((a) => !(a.id === id && a.userId === userId))
  if (remaining.length === items.length) return false
  writeAll(remaining)
  return true
}

export { newId }
