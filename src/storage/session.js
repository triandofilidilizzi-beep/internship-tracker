import { DEMO_USER_ID } from '../data/seed.js'
import { LOCAL_USER_ID, hasApplicationsFor } from './index.js'
import { hasProfilesFor, hasStoredProfile } from './profile.js'

const PREVIOUS_SESSION_KEY = 'internship-tracker:demo-session:v1'
const OWNER_PREFIX = 'demo:'

export const previousOwnerId = (email) => `${OWNER_PREFIX}${email}`

export function recoveredUser(userId) {
  if (userId === LOCAL_USER_ID) return { id: userId, name: 'Отклики ИДЗ1', email: '' }
  if (typeof userId !== 'string' || !userId.startsWith(OWNER_PREFIX)) return null
  const email = userId.slice(OWNER_PREFIX.length)
  // Прежняя форма type=email допускала адреса без точки в домене.
  if (!/^[^\s@]+@[^\s@]+$/.test(email) || email !== email.toLowerCase()) return null
  return { id: userId, name: 'Прежний демо-профиль', email }
}

export function readPreviousSession() {
  const session = JSON.parse(localStorage.getItem(PREVIOUS_SESSION_KEY))
  const user = recoveredUser(session?.userId)
  return user?.email && user.email === session.email ? user : null
}

export function clearPreviousSession() {
  localStorage.removeItem(PREVIOUS_SESSION_KEY)
}

export function canRecover(userId) {
  return hasStoredProfile(userId) || hasApplicationsFor((ownerId) => ownerId === userId)
}

export function previousDataAvailability() {
  const hasDataFor = (matchesOwner) => hasProfilesFor(matchesOwner) || hasApplicationsFor(matchesOwner)
  return {
    idz1: hasDataFor((id) => id === LOCAL_USER_ID),
    originalDemo: hasDataFor((id) => id === DEMO_USER_ID),
    previousDemo: hasDataFor((id) => Boolean(recoveredUser(id)?.email)),
  }
}
