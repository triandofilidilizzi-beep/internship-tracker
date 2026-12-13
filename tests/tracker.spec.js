import { expect, test } from '@playwright/test'

async function enter(page, email) {
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Войти в демо-режим' }).click()
  await expect(page.getByRole('heading', { name: 'Мои отклики' })).toBeVisible()
}

test('отклик переживает перезагрузку и скрыт от другого демо-профиля', async ({ page }) => {
  await page.goto('./')
  await enter(page, 'smoke-first@example.com')
  await page.getByRole('link', { name: 'Добавить отклик' }).click()
  await page.getByLabel('Компания').fill('Тестовая компания')
  await page.getByLabel('Должность').fill('Стажёр')
  await page.getByRole('button', { name: 'Сохранить' }).click()
  const record = page.getByRole('heading', { name: 'Тестовая компания' })
  await expect(record).toBeVisible()
  const recordUrl = page.url()

  await page.reload()
  await expect(record).toBeVisible()
  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page.getByRole('heading', { name: 'Демо-вход' })).toBeVisible()

  await page.getByRole('link', { name: 'Трекер откликов' }).click()
  await enter(page, 'smoke-second@example.com')
  await expect(page.getByText('Пока нет откликов. Нажмите «Добавить отклик».')).toBeVisible()
  await page.goto(recordUrl)
  await expect(page.getByText('Отклик не найден.')).toBeVisible()

  await page.getByRole('button', { name: 'Выйти' }).click()
  await page.getByRole('link', { name: 'Трекер откликов' }).click()
  await enter(page, 'smoke-first@example.com')
  await expect(page.getByRole('link', { name: /Тестовая компания/ })).toBeVisible()
})

test('первый вход переносит отклик ИДЗ1 вместе с вопросом и контактом', async ({ page }) => {
  await page.addInitScript(() => {
    const key = 'internship-tracker:v1'
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify([{
        id: 'legacy', userId: 'local', company: 'Компания из ИДЗ1',
        position: 'Стажёр', status: 'interview', appliedAt: '2026-11-20',
        notes: 'Старая заметка',
        questions: [{ id: 'q', text: 'Старый вопрос' }],
        contacts: [{ id: 'c', name: 'Демо-рекрутер', role: '', contact: '' }],
      }]))
    }
  })
  await page.goto('./')
  await enter(page, 'migration@example.com')
  await page.getByRole('link', { name: /Компания из ИДЗ1/ }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Компания из ИДЗ1' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Заметки' })).toHaveValue('Старая заметка')
  await expect(page.getByText('Старый вопрос')).toBeVisible()
  await expect(page.getByText('Демо-рекрутер')).toBeVisible()
})
