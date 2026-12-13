import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import * as storage from '../storage'

const ApplicationsContext = createContext(null)

export function ApplicationsProvider({ children, userId }) {
  const [applications, setApplications] = useState(() => storage.list(userId))

  const refresh = useCallback(() => setApplications(storage.list(userId)), [userId])

  const value = useMemo(
    () => ({
      applications,
      getById: (id) => applications.find((a) => a.id === id) ?? null,
      create: (data) => {
        const item = storage.create(data, userId)
        refresh()
        return item
      },
      update: (id, patch) => {
        const item = storage.update(id, patch, userId)
        refresh()
        return item
      },
      remove: (id) => {
        storage.remove(id, userId)
        refresh()
      },
    }),
    [applications, refresh, userId],
  )

  return <ApplicationsContext.Provider value={value}>{children}</ApplicationsContext.Provider>
}

export function useApplications() {
  const ctx = useContext(ApplicationsContext)
  if (!ctx) throw new Error('useApplications нужно использовать внутри ApplicationsProvider')
  return ctx
}
