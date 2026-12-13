import { claimLocalApplications } from './index.js'

const SESSION_KEY = 'internship-tracker:demo-session:v1'
const profileId = (email) => `demo:${email}`

export function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY))
    if (typeof session?.email === 'string' && session.email && session.userId === profileId(session.email)) {
      return session
    }
  } catch {
    // Если сессия недоступна, показываем форму входа.
  }
  return null
}

export function signIn(email) {
  const normalizedEmail = email.trim().toLowerCase()
  const session = { email: normalizedEmail, userId: profileId(normalizedEmail) }

  // Если запись сессии не удалась, тот же адрес сможет войти повторно:
  // перенос уже записанных откликов не повторяется.
  claimLocalApplications(session.userId)
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY)
}
