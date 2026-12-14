import { useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { Button } from '@/components/ui/button'
import { PublicOnly, RequireAuth } from './components/RouteGuards'
import ListPage from './pages/ListPage'
import ApplicationPage from './pages/ApplicationPage'
import FormPage from './pages/FormPage'
import ProfilePage from './pages/ProfilePage'
import { Flower, Ring } from './components/art/Shapes'

export default function App() {
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState(false)
  const onProfile = useLocation().pathname === '/profile'

  function onLogout() {
    try {
      logout()
      setLogoutError(false)
    } catch {
      setLogoutError(true)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-dotted border-tertiary bg-linear-to-b from-secondary from-30% to-background">
        <div className="mx-auto flex max-w-[760px] items-center justify-between gap-2 px-4 py-6">
          <Link to="/" className="whitespace-nowrap text-xl font-bold leading-tight text-primary no-underline sm:text-2xl">
            Трекер откликов
          </Link>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            {user && (
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <span className="hidden truncate font-semibold text-foreground sm:inline" title={user.name}>{user.name}</span>
                <Button
                  variant="quiet"
                  size="sm"
                  asChild
                  className={onProfile ? 'border-foreground px-2 sm:px-3' : 'px-2 sm:px-3'}
                >
                  <Link to="/profile" aria-current={onProfile ? 'page' : undefined}>Профиль</Link>
                </Button>
                <Button variant="text" size="sm" className="px-2 sm:px-3" onClick={onLogout}>Выйти</Button>
              </div>
            )}
            <div aria-hidden="true" className={user ? 'hidden items-center gap-2 md:flex' : 'flex items-center gap-2'}>
              <Ring className="size-8 text-tertiary" />
              <Flower className="size-12 text-primary" />
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-4 py-6">
        {logoutError && <p role="alert" className="text-primary">Не удалось выйти. Попробуйте ещё раз.</p>}
        <Routes>
          <Route element={<PublicOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="/" element={<ListPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/new" element={<FormPage />} />
            <Route path="/:id" element={<ApplicationPage />} />
            <Route path="/:id/edit" element={<FormPage />} />
            <Route
              path="*"
              element={
                <p>
                  Страница не найдена. <Link to="/" className="text-primary underline underline-offset-4">К списку</Link>
                </p>
              }
            />
          </Route>
        </Routes>
      </main>
    </div>
  )
}
