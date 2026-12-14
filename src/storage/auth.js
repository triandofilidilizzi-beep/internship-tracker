// Учебные аккаунты и сессии существуют только в браузере.
import { DEMO_USER_ID } from '../data/seed.js'
import { LOCAL_USER_ID, newId } from './index.js'
import { canRecover, clearPreviousSession, previousOwnerId, readPreviousSession, recoveredUser } from './session.js'

const USERS_KEY = 'internship-tracker:users:v1'
const SESSION_KEY = 'internship-tracker:session:v1'
export const DEMO_EMAIL = 'demo@example.com'
export const MIN_PASSWORD_LENGTH = 6

const demoUser = { id: DEMO_USER_ID, name: 'Демо', email: DEMO_EMAIL }

const ERRORS = {
  badCredentials: 'Неверный email или пароль.',
  emailTaken: 'Аккаунт с таким email уже есть. Войдите или используйте другой email.',
  invalidFields: 'Укажите имя, корректный email и учебный пароль от 6 символов.',
  storage: 'Не удалось сохранить данные в браузере.',
  noCrypto: 'Хэширование недоступно: откройте приложение на localhost или по HTTPS.',
}

export const normalizeEmail = (email) => String(email ?? '').trim().toLowerCase()
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  return toHex(await crypto.subtle.digest('SHA-256', data))
}

function readUsers() {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]')
  if (!Array.isArray(users) || users.some((user) => !user || typeof user.id !== 'string' || typeof user.email !== 'string')) {
    throw new Error('Invalid users storage')
  }
  return users
}

const toPublic = ({ id, name, email }) => ({ id, name, email })
const failure = (error) => ({ ok: false, error })

function writeSession(userId) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }))
}

function openSession(user) {
  clearPreviousSession()
  writeSession(user.id)
  return { ok: true, user: toPublic(user) }
}

export function getSessionUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw !== null) {
      const session = JSON.parse(raw)
      const id = session?.userId
      if (id === DEMO_USER_ID) return demoUser
      const recovered = recoveredUser(id)
      if (recovered) return recovered
      const user = readUsers().find((entry) => entry.id === id)
      return user ? toPublic(user) : null
    }

    // Переносим только факт входа. Записи и профили остаются под прежними ID.
    const previous = readPreviousSession()
    if (previous) {
      writeSession(previous.id)
      clearPreviousSession()
    }
    return previous
  } catch {
    return null
  }
}

export async function register({ name, email, password }) {
  const normalized = normalizeEmail(email)
  const displayName = String(name ?? '').trim()
  if (!displayName || !isValidEmail(normalized) || typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return failure(ERRORS.invalidFields)
  }
  if (normalized === DEMO_EMAIL) return failure(ERRORS.emailTaken)
  let salt
  let passwordHash
  try {
    salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
    passwordHash = await hashPassword(password, salt)
  } catch {
    return failure(ERRORS.noCrypto)
  }
  try {
    const users = readUsers()
    if (users.some((user) => user.email === normalized)) return failure(ERRORS.emailTaken)
    const user = {
      id: newId(),
      name: displayName,
      email: normalized,
      passwordHash,
      salt,
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]))
    return openSession(user)
  } catch {
    return failure(ERRORS.storage)
  }
}

export async function login({ email, password }) {
  const normalized = normalizeEmail(email)
  if (normalized === DEMO_EMAIL) return failure(ERRORS.badCredentials)
  let user
  try {
    user = readUsers().find((entry) => entry.email === normalized)
  } catch {
    return failure(ERRORS.storage)
  }
  let hash
  try {
    hash = await hashPassword(password, user?.salt ?? '')
  } catch {
    return failure(ERRORS.noCrypto)
  }
  if (!user || user.passwordHash !== hash) return failure(ERRORS.badCredentials)
  try {
    return openSession(user)
  } catch {
    return failure(ERRORS.storage)
  }
}

export function loginDemo() {
  try {
    return openSession(demoUser)
  } catch {
    return failure(ERRORS.storage)
  }
}

export function recoverPrevious({ email, fromIdz1 = false }) {
  const userId = fromIdz1 ? LOCAL_USER_ID : previousOwnerId(normalizeEmail(email))
  const user = recoveredUser(userId)
  try {
    if (!user || !canRecover(userId)) return failure('В этом браузере нет данных указанного прежнего профиля.')
    return openSession(user)
  } catch {
    return failure(ERRORS.storage)
  }
}

export function hasUnassignedApplications() {
  try {
    return canRecover(LOCAL_USER_ID)
  } catch {
    return false
  }
}

export function logout() {
  clearPreviousSession()
  localStorage.removeItem(SESSION_KEY)
}
