import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApplicationsProvider } from '../context/ApplicationsContext'

// Защищённая зона: гостя отправляет на /login и запоминает, куда он шёл.
// key={user.id} пересоздаёт провайдер откликов при смене пользователя, чтобы не остались чужие данные.
export function RequireAuth() {
  const { user, signedOut } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={signedOut ? null : { from: location }} />
  return (
    <ApplicationsProvider key={user.id} userId={user.id}>
      <Outlet />
    </ApplicationsProvider>
  )
}

// Вошедшему экраны входа не нужны: ведём туда, откуда его отправили, или на список.
export function PublicOnly() {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Outlet />
  const from = location.state?.from
  return <Navigate to={from ? `${from.pathname}${from.search ?? ''}` : '/'} replace />
}
