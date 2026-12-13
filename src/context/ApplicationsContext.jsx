import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import * as storage from '../storage'

const ApplicationsContext = createContext(null)

export function ApplicationsProvider({ children }) {
  const [applications, setApplications] = useState(() => storage.list())

  const refresh = useCallback(() => setApplications(storage.list()), [])

  const value = useMemo(
    () => ({
      applications,
      getById: (id) => applications.find((a) => a.id === id) ?? null,
      create: (data) => {
        const item = storage.create(data)
        refresh()
        return item
      },
      update: (id, patch) => {
        const item = storage.update(id, patch)
        refresh()
        return item
      },
      remove: (id) => {
        storage.remove(id)
        refresh()
      },
    }),
    [applications, refresh],
  )

  return <ApplicationsContext.Provider value={value}>{children}</ApplicationsContext.Provider>
}

export function useApplications() {
  const ctx = useContext(ApplicationsContext)
  if (!ctx) throw new Error('useApplications нужно использовать внутри ApplicationsProvider')
  return ctx
}
