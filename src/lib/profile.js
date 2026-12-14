// Логика профиля («Моя карточка», этап 7): лимиты, очистка, мягкие проверки.
// Без доступа к localStorage и без зависимостей от React: файл можно запускать в Node.
// Внутри src относительные импорты с .js нужны только для проверки в Node.

export const GENDERS = ['unspecified', 'female', 'male']

export const LIMITS = {
  name: 80,
  role: 80,
  about: 600,
  email: 120,
  phone: 40,
  telegram: 64,
  linkLabel: 60,
  linkUrl: 500,
  links: 20,
  resumes: 20,
  skill: 40,
  skills: 30,
  answerTitle: 80,
  answerText: 2000,
  answers: 30,
}

export function emptyProfile() {
  return {
    name: '',
    role: '',
    about: '',
    gender: 'unspecified',
    email: '',
    phone: '',
    telegram: '',
    links: [],
    resumes: [],
    skills: { hard: [], soft: [] },
    answers: [],
    updatedAt: '',
  }
}

export function makeId() {
  return globalThis.crypto.randomUUID()
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// Строка: не-строка превращается в "", края обрезаются, длина ограничивается.
function str(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

function cleanLinks(list, max) {
  if (!Array.isArray(list)) return []
  const out = []
  for (const item of list) {
    if (!isObj(item)) continue
    const label = str(item.label, LIMITS.linkLabel)
    const url = str(item.url, LIMITS.linkUrl)
    if (!label && !url) continue // пустой элемент не сохраняем
    out.push({ id: typeof item.id === 'string' && item.id ? item.id : makeId(), label, url })
    if (out.length >= max) break
  }
  return out
}

function cleanSkills(list) {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const out = []
  for (const item of list) {
    const tag = str(item, LIMITS.skill)
    const key = tag.toLowerCase()
    if (!tag || seen.has(key)) continue // пустые и дубли (без учёта регистра) не сохраняем
    seen.add(key)
    out.push(tag)
    if (out.length >= LIMITS.skills) break
  }
  return out
}

function cleanAnswers(list) {
  if (!Array.isArray(list)) return []
  const out = []
  for (const item of list) {
    if (!isObj(item)) continue
    const title = str(item.title, LIMITS.answerTitle)
    const text = str(item.text, LIMITS.answerText)
    if (!title && !text) continue
    out.push({ id: typeof item.id === 'string' && item.id ? item.id : makeId(), title, text })
    if (out.length >= LIMITS.answers) break
  }
  return out
}

// Приводит любое значение к корректному профилю. Используется и при чтении (повреждённые
// данные не ломают экран), и при сохранении (обрезка, пустые элементы, дубли навыков).
export function cleanProfile(raw) {
  const src = isObj(raw) ? raw : {}
  const skills = isObj(src.skills) ? src.skills : {}
  return {
    name: str(src.name, LIMITS.name),
    role: str(src.role, LIMITS.role),
    about: str(src.about, LIMITS.about),
    gender: GENDERS.includes(src.gender) ? src.gender : 'unspecified',
    email: str(src.email, LIMITS.email),
    phone: str(src.phone, LIMITS.phone),
    telegram: str(src.telegram, LIMITS.telegram),
    links: cleanLinks(src.links, LIMITS.links),
    resumes: cleanLinks(src.resumes, LIMITS.resumes),
    skills: { hard: cleanSkills(skills.hard), soft: cleanSkills(skills.soft) },
    answers: cleanAnswers(src.answers),
    updatedAt: typeof src.updatedAt === 'string' ? src.updatedAt.slice(0, 40) : '',
  }
}

export function isEmailLike(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export function isHttpUrl(v) {
  try {
    const u = new URL(v)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

// Мягкие предупреждения о формате: сохранение они не блокируют.
// Возвращают { email?: строка, urls: { [id]: строка } }.
export function profileWarnings(draft) {
  const d = isObj(draft) ? draft : {}
  const out = { urls: {} }
  const email = typeof d.email === 'string' ? d.email.trim() : ''
  if (email && !isEmailLike(email)) out.email = 'Похоже, в email опечатка: проверьте адрес.'
  for (const list of [d.links, d.resumes]) {
    if (!Array.isArray(list)) continue
    for (const item of list) {
      const url = isObj(item) && typeof item.url === 'string' ? item.url.trim() : ''
      if (url && !isHttpUrl(url)) out.urls[item.id] = 'Адрес лучше начинать с https://'
    }
  }
  return out
}

// Добавление навыка в список для редактора: { list, status }.
// status: added | empty | duplicate | limit.
export function addSkill(list, value) {
  const tag = str(value, LIMITS.skill)
  if (!tag) return { list, status: 'empty' }
  if (list.some((s) => s.toLowerCase() === tag.toLowerCase())) return { list, status: 'duplicate' }
  if (list.length >= LIMITS.skills) return { list, status: 'limit' }
  return { list: [...list, tag], status: 'added' }
}

// Текст блока «О себе» для копирования.
export function aboutText(profile) {
  return [profile.name, profile.role, profile.about].filter(Boolean).join('\n')
}
