// Демо-пользователь (вымышленный): id задан здесь, чтобы seed и storage/auth.js не расходились.
export const DEMO_USER_ID = 'user-demo'

const now = new Date().toISOString()

export const seedApplications = [
  {
    id: 'demo-1',
    userId: DEMO_USER_ID,
    company: 'Яндекс',
    position: 'Стажёр-разработчик',
    status: 'interview',
    outcome: '',
    appliedAt: '2026-10-20',
    url: 'https://yandex.ru/jobs',
    notes: 'Секция по алгоритмам и разговор о проектах. Повторить хеш-таблицы и сортировки.',
    deadline: '2026-11-18',
    questions: [
      { id: 'q-1', text: 'Расскажите о своём самом сложном проекте.' },
      { id: 'q-2', text: 'Чем отличается массив от связного списка?' },
    ],
    contacts: [{ id: 'c-1', name: 'Анна Смирнова', role: 'Рекрутер', contact: 'anna@example.com' }],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'demo-2',
    userId: DEMO_USER_ID,
    company: 'Тинькофф',
    position: 'Стажёр-аналитик',
    status: 'sent',
    outcome: '',
    appliedAt: '2026-11-02',
    url: '',
    notes: '',
    deadline: '',
    questions: [],
    contacts: [],
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'demo-3',
    userId: DEMO_USER_ID,
    company: 'СберТех',
    position: 'Стажёр frontend',
    status: 'wishlist',
    outcome: '',
    appliedAt: '2026-11-10',
    url: '',
    notes: 'Подготовить резюме и сопроводительное письмо.',
    deadline: '2026-11-25',
    questions: [],
    contacts: [],
    createdAt: now,
    updatedAt: now,
  },
]
