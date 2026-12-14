import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import * as auth from '../storage/auth'

const AuthContext = createContext(null)

// Имитация обращения к серверу.
const FAKE_DELAY_MS = 600
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function AuthProvider({ children }) {
  // Сессия читается синхронно, чтобы при перезагрузке не мигала форма входа.
  const [user, setUser] = useState(() => auth.getSessionUser())
  const [signedOut, setSignedOut] = useState(false)

  const run = useCallback(async (action, data) => {
    const [result] = await Promise.all([action(data), wait(FAKE_DELAY_MS)])
    if (result.ok) {
      setUser(result.user)
      setSignedOut(false)
    }
    return result
  }, [])

  const value = useMemo(
    () => ({
      user,
      signedOut,
      loginDemo: () => run(auth.loginDemo),
      recoverPrevious: (data) => run(auth.recoverPrevious, data),
      login: (data) => run(auth.login, data),
      register: (data) => run(auth.register, data),
      logout: () => {
        auth.logout()
        setSignedOut(true)
        setUser(null)
      },
    }),
    [user, signedOut, run],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth нужно использовать внутри AuthProvider')
  return ctx
}
