import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import * as storage from '../storage'

const ApplicationsContext = createContext(null)
const STORAGE_ERROR = 'Не удалось прочитать или сохранить отклики. Данные в хранилище не были заменены.'

function load(userId) {
  try {
    return { applications: storage.list(userId), error: '' }
  } catch {
    return { applications: [], error: STORAGE_ERROR }
  }
}

export function ApplicationsProvider({ userId, children }) {
  const [state, setState] = useState(() => load(userId))

  const mutate = useCallback((action, ...args) => {
    try {
      const result = action(...args, userId)
      setState(load(userId))
      return result
    } catch {
      setState((previous) => ({ ...previous, error: STORAGE_ERROR }))
      return null
    }
  }, [userId])

  const { applications } = state
  const value = useMemo(() => ({
    applications,
    getById: (id) => applications.find((item) => item.id === id) ?? null,
    create: (data) => mutate(storage.create, data),
    update: (id, patch) => mutate(storage.update, id, patch),
    remove: (id) => mutate(storage.remove, id),
  }), [applications, mutate])

  return (
    <ApplicationsContext.Provider value={value}>
      {state.error && <p role="alert" className="mb-4 text-primary">{state.error}</p>}
      {children}
    </ApplicationsContext.Provider>
  )
}

export function useApplications() {
  const ctx = useContext(ApplicationsContext)
  if (!ctx) throw new Error('useApplications нужно использовать внутри ApplicationsProvider')
  return ctx
}
