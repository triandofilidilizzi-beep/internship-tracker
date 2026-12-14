// Профили пользователей («Моя карточка»). Ключ внутри localStorage:
// { "<userId>": Профиль }. Один пользователь не читает и не пишет чужую запись.
// Отклики (internship-tracker:v1) этот файл не трогает.
import { cleanProfile, emptyProfile } from '../lib/profile.js'

const KEY = 'internship-tracker:profile:v1'
const BACKUP_KEY = 'internship-tracker:profile:v1:backup'

function need(userId) {
  if (!userId) throw new Error('storage/profile: не передан userId')
  return userId
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// Читает весь ключ. error: 'unavailable' (хранилище недоступно) | 'corrupt' (не объект) | null.
function readAll() {
  let raw
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    return { map: {}, raw: null, error: 'unavailable' }
  }
  if (raw === null) return { map: {}, raw, error: null }
  try {
    const parsed = JSON.parse(raw)
    if (isObj(parsed)) return { map: parsed, raw, error: null }
  } catch {
    // ниже: данные повреждены
  }
  return { map: {}, raw, error: 'corrupt' }
}

export function hasProfilesFor(matchesOwner) {
  const { map, error } = readAll()
  return !error && Object.keys(map).some(matchesOwner)
}

export function hasStoredProfile(userId) {
  need(userId)
  const { map, error } = readAll()
  return !error && Object.hasOwn(map, userId)
}

// Профиль пользователя и признак проблемы. Профиль всегда корректный (при проблеме пустой).
export function getProfile(userId) {
  need(userId)
  const { map, error } = readAll()
  if (error) return { profile: emptyProfile(), error }
  const entry = Object.hasOwn(map, userId) ? map[userId] : null
  return { profile: cleanProfile(entry), error: null }
}

// Сохраняет профиль пользователя. Возвращает { ok, error, profile }.
// error: 'unavailable' | 'backup' (не удалось сделать копию, запись не выполнялась) | 'write'.
export function saveProfile(userId, profile) {
  need(userId)
  const { map, raw, error } = readAll()
  if (error === 'unavailable') return { ok: false, error }
  if (error === 'corrupt') {
    // Повреждённый текст сначала уходит в копию, иначе запись затёрла бы профили всех.
    try {
      const backup = localStorage.getItem(BACKUP_KEY)
      if (backup !== null && backup !== raw) return { ok: false, error: 'backup' }
      if (backup === null) localStorage.setItem(BACKUP_KEY, raw)
    } catch {
      return { ok: false, error: 'backup' }
    }
  }
  const saved = { ...cleanProfile(profile), updatedAt: new Date().toISOString() }
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...map, [userId]: saved }))
  } catch {
    return { ok: false, error: 'write' }
  }
  return { ok: true, error: null, profile: saved }
}
