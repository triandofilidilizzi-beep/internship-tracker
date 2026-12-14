import { expect, test } from '@playwright/test'

const email = 'smoke-first@example.com'
const examplePhrase = 'учебный-вход'
const recordHeading = (page) => page.getByRole('heading', { name: 'Тестовая компания' })

async function register(page, address) {
  await page.getByRole('link', { name: 'Создать аккаунт' }).click()
  await page.getByLabel('Имя').fill('Учебный профиль')
  await page.getByLabel('Email', { exact: true }).fill(address)
  await page.getByLabel('Пароль', { exact: true }).fill(examplePhrase)
  await page.getByRole('button', { name: 'Создать аккаунт' }).click()
  await expect(page.getByRole('heading', { name: 'Мои отклики' })).toBeVisible()
}

async function createRecord(page) {
  await page.getByRole('link', { name: 'Добавить отклик' }).click()
  await page.getByLabel('Компания').fill('Тестовая компания')
  await page.getByLabel('Должность').fill('Стажёр')
  await page.getByRole('button', { name: 'Сохранить' }).click()
  await expect(recordHeading(page)).toBeVisible()
}

test('отклик и сессия переживают перезагрузку, второй аккаунт не открывает чужую запись', async ({ page }) => {
  await page.goto('./')
  await register(page, email)
  await createRecord(page)
  const recordUrl = page.url()

  await page.reload()
  await expect(recordHeading(page)).toBeVisible()
  await page.getByRole('button', { name: 'Выйти' }).click()
  const loginHeading = page.getByRole('heading', { name: 'Вход', exact: true })
  await expect(loginHeading).toBeVisible()
  await expect(page.getByText('Открыть прежние отклики', { exact: true })).toHaveCount(0)
  await page.goto(recordUrl)
  await page.reload()
  await expect(loginHeading).toBeVisible()
  await page.getByRole('link', { name: 'Трекер откликов' }).click()

  await register(page, 'smoke-second@example.com')
  await expect(page.getByText('Пока нет откликов. Нажмите «Добавить отклик».')).toBeVisible()
  await page.goto(recordUrl)
  await expect(page.getByText('Отклик не найден.')).toBeVisible()

  await page.getByRole('button', { name: 'Выйти' }).click()
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Пароль', { exact: true }).fill('неверное учебное значение')
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Неверный email или пароль.')
  await page.getByLabel('Пароль', { exact: true }).fill(examplePhrase)
  await page.getByRole('button', { name: 'Войти', exact: true }).click()
  await expect(page.getByRole('link', { name: /Тестовая компания/ })).toBeVisible()
})

async function seedOldData(page, userId, active) {
  await page.addInitScript(({ userId, active }) => {
    const key = 'internship-tracker:v1'
    if (localStorage.getItem(key) !== null) return
    localStorage.setItem(key, JSON.stringify([{
      id: 'legacy', userId, company: 'Компания из прежней версии',
      position: 'Стажёр', status: 'interview', appliedAt: '2026-11-20',
      notes: 'Старая заметка',
      questions: [{ id: 'q', text: 'Старый вопрос' }],
      contacts: [{ id: 'c', name: 'Демо-рекрутер', role: '', contact: '' }],
    }]))
    if (active) localStorage.setItem('internship-tracker:demo-session:v1', JSON.stringify({
      userId, email: 'previous@example.com',
    }))
  }, { userId, active })
}

async function checkOldRecord(page) {
  await page.getByRole('link', { name: /Компания из прежней версии/ }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Компания из прежней версии' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Заметки' })).toHaveValue('Старая заметка')
  await expect(page.getByText('Старый вопрос')).toBeVisible()
  await expect(page.getByText('Демо-рекрутер')).toBeVisible()
}

test('сохраняет отклик ИДЗ1 вместе с заметкой, вопросом и контактом', async ({ page }) => {
  await seedOldData(page, 'local', false)
  await page.goto('./')
  await page.getByText('Открыть прежние отклики', { exact: true }).click()
  await expect(page.getByLabel('Email прежнего демо-профиля')).toHaveCount(0)
  await page.getByRole('button', { name: 'Открыть локальные отклики ИДЗ1' }).click()
  await checkOldRecord(page)
})

test('переносит активную сессию ИДЗ2 и открывает прежний профиль после выхода', async ({ page }) => {
  await seedOldData(page, 'demo:previous@example.com', true)
  await page.goto('./')
  await checkOldRecord(page)
  await page.getByRole('button', { name: 'Выйти' }).click()
  await page.getByText('Открыть прежние отклики', { exact: true }).click()
  await page.getByLabel('Email прежнего демо-профиля').fill('previous@example.com')
  await page.getByRole('button', { name: 'Открыть прежний демо-профиль' }).click()
  await expect(page.getByRole('link', { name: /Компания из прежней версии/ })).toHaveCount(1)
})

test('перенос между колонками с клавиатуры, сохранение вида и обзор дедлайнов', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.clock.setFixedTime(new Date(2026, 11, 14, 12))
  await page.goto('./')
  await register(page, 'kanban@example.com')
  await page.getByRole('link', { name: 'Добавить отклик' }).click()
  await page.getByLabel('Компания').fill('Тестовая компания')
  await page.getByLabel('Должность').fill('Стажёр')
  await page.getByLabel('Дедлайн').fill('2026-12-14')
  await page.getByRole('button', { name: 'Сохранить' }).click()
  await expect(recordHeading(page)).toBeVisible()
  await page.getByRole('link', { name: 'Трекер откликов' }).click()
  await page.getByRole('button', { name: 'Подробнее' }).click()
  const overview = page.getByRole('region', { name: 'Обзор' })
  await expect(overview.getByText('Всего откликов: 1')).toBeVisible()
  await expect(overview.getByRole('link', { name: /Тестовая компания/ })).toBeVisible()

  await page.getByRole('radio', { name: 'Канбан' }).click()
  const board = page.getByRole('region', { name: 'Доска откликов по статусам' })
  const card = board.getByRole('link', { name: /Тестовая компания/ })
  const wishlist = board.getByRole('region', { name: /Хочу откликнуться ·/ })
  const sent = board.getByRole('region', { name: /Отправлено ·/ })
  await card.focus()
  // dnd-kit подключает слушатель стрелок асинхронно после захвата пробелом.
  await page.keyboard.press('Space', { delay: 150 })
  await expect(wishlist).toHaveAttribute('data-over', 'true')
  await page.keyboard.press('ArrowRight')
  await expect(sent).toHaveAttribute('data-over', 'true')
  await page.keyboard.press('Space')
  await expect(sent.getByRole('link', { name: /Тестовая компания/ })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Канбан' })).toBeChecked()
  await expect(sent.getByRole('link', { name: /Тестовая компания/ })).toBeVisible()

  await wishlist.scrollIntoViewIfNeeded()
  const origin = await card.boundingBox()
  const target = await wishlist.boundingBox()
  await page.mouse.move(origin.x + origin.width / 2, origin.y + 20)
  await page.mouse.down()
  await page.mouse.move(target.x + target.width / 2, target.y + 35, { steps: 12 })
  await page.mouse.up()
  await expect(wishlist.getByRole('link', { name: /Тестовая компания/ })).toBeVisible()
})

test('на ширине 375px сохраняет карточку, контакт, резюме, навык и заготовку', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('./')
  await register(page, 'mobile@example.com')
  await page.getByRole('link', { name: 'Профиль' }).click()
  await page.getByRole('button', { name: 'Изменить', exact: true }).click()
  await page.getByLabel('О себе', { exact: false }).fill('Тестовое описание')
  await page.getByLabel('Telegram', { exact: true }).fill('@demo_only')
  await page.getByRole('button', { name: 'Добавить резюме' }).click()
  await page.getByLabel('Резюме 1: подпись').fill('Тестовое резюме')
  await page.getByLabel('Резюме 1: адрес').fill('https://example.com/cv')
  const skill = page.getByLabel('Hard skills (технические)')
  await skill.fill('Тестирование')
  await skill.press('Enter')
  await page.getByRole('button', { name: 'Добавить заготовку' }).click()
  await page.getByLabel('Заготовка 1: название').fill('О себе')
  await page.getByLabel('Заготовка 1: текст').fill('Тестовый ответ')
  await page.getByRole('button', { name: 'Сохранить', exact: true }).first().click()
  await expect(page.getByText('Сохранено.', { exact: true })).toBeVisible()
  await page.reload()
  for (const value of ['Тестовое описание', '@demo_only', 'Тестирование', 'Тестовый ответ']) {
    await expect(page.getByText(value, { exact: true })).toBeVisible()
  }
  await expect(page.getByRole('link', { name: 'https://example.com/cv' })).toHaveAttribute('href', 'https://example.com/cv')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('link', { name: 'Трекер откликов' }).click()
  await createRecord(page)
  await page.getByRole('link', { name: 'Трекер откликов' }).click()
  await page.getByRole('radio', { name: 'Канбан' }).click()
  const board = page.getByRole('region', { name: 'Доска откликов по статусам' })
  await expect(board).toBeVisible()
  await expect.poll(() => board.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('вход и регистрация на узком экране показывают общий текст и позволяют скрывать пароль', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('./')
  const note = page.getByText('Данные хранятся в вашем браузере. Используйте вымышленные данные и пароль, который не используете в других сервисах', { exact: false })
  const checkPassword = async (label, submitName) => {
    await expect(page.getByRole('heading', { name: label, exact: true })).toBeVisible()
    await expect(note).toBeVisible()
    const field = page.getByLabel('Пароль', { exact: true })
    await field.fill(examplePhrase)
    await expect(field).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: 'Показать пароль' }).click()
    await expect(field).toHaveAttribute('type', 'text')
    await expect(field).toHaveValue(examplePhrase)
    await page.getByRole('button', { name: 'Скрыть пароль' }).click()
    await expect(field).toHaveAttribute('type', 'password')
    await expect(field).toHaveValue(examplePhrase)
    await expect(page.getByRole('button', { name: submitName, exact: true })).toBeVisible()
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  }

  await expect(page.getByText('Открыть прежние отклики', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Демо-доступ' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Попробовать без регистрации' })).toHaveCount(0)
  await checkPassword('Вход', 'Войти')
  await page.getByRole('link', { name: 'Создать аккаунт' }).click()
  await checkPassword('Регистрация', 'Создать аккаунт')
})
