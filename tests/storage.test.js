import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import * as storage from '../src/storage/index.js'
import { getSessionUser, login, logout, recoverPrevious, register } from '../src/storage/auth.js'
import { previousDataAvailability } from '../src/storage/session.js'
import { getProfile, saveProfile } from '../src/storage/profile.js'
import { statusPatch } from '../src/constants.js'
import { computeStats, groupDeadlines } from '../src/lib/overview.js'
import { todayLocal } from '../src/lib/dates.js'
import { safeVacancyUrl } from '../src/lib/vacancy-url.js'

const key = 'internship-tracker:v1'
const oldSession = 'internship-tracker:demo-session:v1'
const sessionKey = 'internship-tracker:session:v1'
const usersKey = 'internship-tracker:users:v1'
const draft = { name: 'Учебный пользователь', email: 'demo-user@example.com', password: 'учебный-вход' }
let values

beforeEach(() => {
  values = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (name) => values.get(name) ?? null,
      setItem: (name, value) => values.set(name, value),
      removeItem: (name) => values.delete(name),
    },
  })
})

test('мигрирует активную сессию ИДЗ2 и сохраняет запись целиком', () => {
  const email = 'earlier@example.com'
  const userId = `demo:${email}`
  const record = storage.create({
    company: 'Учебная компания', status: 'result', outcome: 'offer',
    notes: 'Тестовая заметка',
    questions: [{ id: 'q', text: 'Тестовый вопрос' }],
    contacts: [{ id: 'c', name: 'Демо-контакт' }],
  }, userId)
  values.set(oldSession, JSON.stringify({ email, userId }))
  const before = values.get(key)
  assert.equal(getSessionUser().id, userId)
  assert.equal(values.has(oldSession), false)
  assert.deepEqual(JSON.parse(values.get(sessionKey)), { userId })
  assert.equal(getSessionUser().id, userId)
  assert.equal(values.get(key), before)
  logout()
  assert.equal(getSessionUser(), null)
  assert.equal(recoverPrevious({ email }).ok, true)
  assert.deepEqual(storage.get(record.id, userId), record)
  assert.equal(storage.list(userId).length, 1)
})

test('аккаунт с тем же email не получает отклики прежнего демо-профиля', async () => {
  const former = `demo:${draft.email}`
  const record = storage.create({ company: 'Прежний отклик' }, former)
  const { user, ok } = await register(draft)
  assert.equal(ok, true)
  assert.notEqual(user.id, former)
  assert.deepEqual(storage.list(user.id), [])
  assert.equal(storage.get(record.id, user.id), null)
  assert.equal(storage.update(record.id, { company: 'Чужое имя' }, user.id), null)
  assert.equal(storage.remove(record.id, user.id), false)
  assert.deepEqual(storage.get(record.id, former), record)
  storage.update(record.id, { status: 'interview' }, former)
  assert.equal(storage.get(record.id, former).status, 'interview')
  assert.equal(storage.remove(record.id, former), true)
  assert.equal(storage.get(record.id, former), null)
})

test('сохраняет исходных владельцев при явном открытии откликов ИДЗ1', () => {
  const local = storage.create({ company: 'ИДЗ1' }, 'local')
  const former = storage.create({ company: 'Чужой отклик' }, 'demo:earlier@example.com')
  assert.equal(storage.get(local.id, 'user-demo'), null)
  const recovered = recoverPrevious({ fromIdz1: true })
  assert.equal(recovered.user.id, 'local')
  assert.deepEqual(storage.list(recovered.user.id), [local])
  assert.deepEqual(storage.get(former.id, former.userId), former)
})

test('регистрация, вход, выход, неверный пароль и дубликат email', async () => {
  const registered = await register({ ...draft, email: ' DEMO-USER@EXAMPLE.COM ' })
  assert.equal(registered.ok, true)
  const { user } = registered
  assert.deepEqual(getSessionUser(), user)
  assert.equal(Object.hasOwn(user, 'passwordHash'), false)
  assert.equal(values.get(usersKey).includes(draft.password), false)
  assert.equal((await register(draft)).ok, false)
  logout()
  assert.equal((await login({ ...draft, password: 'другое учебное значение' })).ok, false)
  assert.equal(getSessionUser(), null)
  assert.deepEqual((await login(draft)).user, user)
  assert.equal((await login({ ...draft, email: 'demo@example.com' })).ok, false)
})

test('восстанавливает оригинальную сессию и не заменяет профиль владельца', async () => {
  const { user } = await register(draft)
  const saved = saveProfile(user.id, { name: 'Карточка', skills: { hard: ['CSS', 'css'] }, about: 'Описание' })
  assert.equal(saved.ok, true)
  assert.deepEqual(saved.profile.skills.hard, ['CSS'])
  assert.deepEqual(getSessionUser(), user)
  assert.equal(getProfile(user.id).profile.about, 'Описание')
  assert.equal(getProfile('user-demo').profile.about, '')
})

test('не возвращает демо-отклики после удаления всех записей', () => {
  values.set(key, '[]')
  assert.deepEqual(storage.list('user-demo'), [])
})

test('запись откликов и регистрация не затирают повреждённое хранилище', async () => {
  values.set(key, '{corrupted')
  assert.throws(() => storage.create({ company: 'Тест' }, 'local'))
  assert.equal(values.get(key), '{corrupted')
  values.set(usersKey, '{corrupted')
  assert.equal((await register(draft)).ok, false)
  assert.equal(values.get(usersKey), '{corrupted')
  assert.equal(getSessionUser(), null)
})

test('ошибка записи новой сессии оставляет прежнюю сессию и данные для повторной попытки', () => {
  const userId = 'demo:earlier@example.com'
  const previous = JSON.stringify({ email: 'earlier@example.com', userId })
  const record = storage.create({ company: 'ИДЗ2' }, userId)
  values.set(oldSession, previous)
  const write = localStorage.setItem
  localStorage.setItem = () => { throw new Error('Тестовое переполнение') }
  assert.equal(getSessionUser(), null)
  assert.equal(values.get(oldSession), previous)
  assert.deepEqual(storage.get(record.id, userId), record)
  localStorage.setItem = write
  assert.equal(getSessionUser().id, userId)
})

test('канбан сбрасывает итог при переносе и обзор считает статусы и дедлайны', () => {
  const today = '2026-12-14'
  const offer = { id: 'a', status: 'result', outcome: 'offer', deadline: today }
  assert.deepEqual(statusPatch(offer, 'sent'), { status: 'sent', outcome: '' })
  const late = { id: 'b', status: 'sent', deadline: '2026-12-13' }
  const due = { id: 'c', status: 'interview', deadline: today }
  const stats = computeStats([offer, late, due])
  assert.equal(stats.offer, 1)
  assert.equal(stats.offerShare, 100)
  const groups = groupDeadlines([offer, late, due], today)
  assert.deepEqual(groups.overdue.map((item) => item.app.id), ['b'])
  assert.deepEqual(groups.upcoming.map((item) => item.app.id), ['c'])
  assert.equal(todayLocal(new Date(2026, 11, 14, 0, 5)), today)
})

test('принимает только ссылки на http и https', () => {
  assert.equal(safeVacancyUrl('https://example.com/jobs'), 'https://example.com/jobs')
  assert.equal(safeVacancyUrl('http://example.com/jobs'), 'http://example.com/jobs')
  for (const value of ['javascript:alert(1)', 'data:text/html,test', '//example.com', 'invalid']) {
    assert.equal(safeVacancyUrl(value), null)
  }
})

test('прежний профиль доступен после удаления последнего отклика, если в карточке есть данные', () => {
  const id = 'demo:earlier@example.com'
  values.set(key, '[]')
  assert.equal(saveProfile(id, { about: 'Сохранившийся профиль' }).ok, true)
  assert.equal(recoverPrevious({ email: 'earlier@example.com' }).user.id, id)
  assert.equal(getProfile(id).profile.about, 'Сохранившийся профиль')
})

test('копия повреждённого профиля сохраняется и не затирается вторым повреждением', () => {
  const profiles = 'internship-tracker:profile:v1'
  const backup = 'internship-tracker:profile:v1:backup'
  values.set(profiles, '{first')
  assert.equal(saveProfile('local', { name: 'Учебное имя' }).ok, true)
  values.set(profiles, '{second')
  assert.equal(saveProfile('local', { name: 'Учебное имя' }).error, 'backup')
  assert.equal(values.get(backup), '{first')
  assert.equal(values.get(profiles), '{second')
})

test('читает прежнюю сессию с одноуровневым доменом, который поддерживала старая форма', () => {
  const email = 'demo@example'
  values.set(oldSession, JSON.stringify({ email, userId: `demo:${email}` }))
  assert.equal(getSessionUser().email, email)
})

test('варианты восстановления видны только для существующих данных прежних владельцев', () => {
  const available = previousDataAvailability
  assert.deepEqual(available(), { idz1: false, previousDemo: false, originalDemo: false })
  storage.create({ company: 'Действующий аккаунт' }, 'registered-user')
  assert.deepEqual(available(), { idz1: false, previousDemo: false, originalDemo: false })
  saveProfile('user-demo', { name: 'Текущая карточка демо' })
  assert.deepEqual(available(), { idz1: false, previousDemo: false, originalDemo: true })
  saveProfile('demo:previous@example.com', { name: 'Сохранившаяся карточка' })
  assert.deepEqual(available(), { idz1: false, previousDemo: true, originalDemo: true })
  storage.create({ company: 'Старый отклик' }, 'local')
  assert.deepEqual(available(), { idz1: true, previousDemo: true, originalDemo: true })
})

test('ранее сохранённый общий демо-профиль можно открыть, чистый браузер не получает быстрый вход', () => {
  assert.equal(recoverPrevious({ fromOriginalDemo: true }).ok, false)
  const record = storage.create({ company: 'Существующий демо-отклик' }, 'user-demo')
  assert.equal(recoverPrevious({ fromOriginalDemo: true }).user.id, 'user-demo')
  assert.deepEqual(storage.get(record.id, 'user-demo'), record)
})
