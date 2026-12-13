import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import * as storage from '../src/storage/index.js'
import { readSession, signIn, signOut } from '../src/storage/session.js'
import { safeVacancyUrl } from '../src/lib/vacancy-url.js'

const key = 'internship-tracker:v1'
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

test('переносит весь отклик и восстанавливает сессию из хранилища', () => {
  const record = storage.create({
    company: 'Учебная компания', status: 'result', outcome: 'offer',
    questions: [{ id: 'q', text: 'Тестовый вопрос' }],
    contacts: [{ id: 'c', name: 'Демо-контакт' }],
  })
  const session = signIn(' Demo@Example.com ')
  assert.deepEqual(readSession(), session)
  assert.deepEqual(storage.get(record.id, session.userId), { ...record, userId: session.userId })
  signOut()
  assert.equal(readSession(), null)
  assert.deepEqual(signIn('demo@example.com'), session)
  assert.equal(storage.list(session.userId).filter(({ id }) => id === record.id).length, 1)
})

test('второй профиль не читает, не меняет и не удаляет чужую запись', () => {
  const first = signIn('first@example.com')
  const record = storage.create({ company: 'Первая' }, first.userId)
  signOut()
  const second = signIn('second@example.com')
  assert.deepEqual(storage.list(second.userId), [])
  assert.equal(storage.get(record.id, second.userId), null)
  assert.equal(storage.update(record.id, { company: 'Вторая' }, second.userId), null)
  storage.remove(record.id, second.userId)
  assert.deepEqual(storage.get(record.id, first.userId), record)
  storage.update(record.id, { status: 'interview' }, first.userId)
  assert.equal(storage.get(record.id, first.userId).status, 'interview')
  storage.remove(record.id, first.userId)
  assert.equal(storage.get(record.id, first.userId), null)
})

test('не возвращает демо-отклики после удаления всех записей', () => {
  values.set(key, '[]')
  assert.deepEqual(storage.list(signIn('demo@example.com').userId), [])
})

test('сохраняет повреждённые данные и не создаёт сессию при ошибке чтения', () => {
  values.set(key, '{corrupted')
  assert.throws(() => signIn('demo@example.com'))
  assert.equal(values.get(key), '{corrupted')
  assert.equal(readSession(), null)
})

test('не открывает сессию, если перенос не удалось записать', () => {
  const oldData = JSON.stringify([{ id: 'legacy', userId: 'local' }])
  values.set(key, oldData)
  localStorage.setItem = () => { throw new Error('Тестовое переполнение') }
  assert.throws(() => signIn('demo@example.com'), /Тестовое переполнение/)
  assert.equal(values.get(key), oldData)
  assert.equal(readSession(), null)
})

test('принимает только ссылки на http и https', () => {
  assert.equal(safeVacancyUrl('https://example.com/jobs'), 'https://example.com/jobs')
  assert.equal(safeVacancyUrl('http://example.com/jobs'), 'http://example.com/jobs')
  for (const value of ['javascript:alert(1)', 'data:text/html,test', '//example.com', 'invalid']) {
    assert.equal(safeVacancyUrl(value), null)
  }
})
