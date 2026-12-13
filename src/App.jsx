import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import ListPage from './pages/ListPage'
import ApplicationPage from './pages/ApplicationPage'
import FormPage from './pages/FormPage'
import LoginPage from './pages/LoginPage'
import { ApplicationsProvider } from './context/ApplicationsContext'
import { readSession, signOut } from './storage/session'
import { Button } from '@/components/ui/button'
import { Flower, Ring } from './components/art/Shapes'

export default function App() {
  const [session, setSession] = useState(readSession)
  const [error, setError] = useState('')

  function handleSignOut() {
    try {
      signOut()
      setSession(null)
    } catch {
      setError('Не удалось выйти. Попробуйте ещё раз.')
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-dotted border-tertiary bg-linear-to-b from-secondary from-30% to-background">
        <div className="mx-auto flex max-w-[760px] items-center justify-between gap-2 px-4 py-6">
          <Link to="/" className="text-2xl font-bold leading-tight text-primary no-underline">
            Трекер откликов
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <div aria-hidden="true" className="hidden items-center gap-2 sm:flex">
              <Ring className="size-8 text-tertiary" />
              <Flower className="size-12 text-primary" />
            </div>
            {session && <Button variant="quiet" onClick={handleSignOut}>Выйти</Button>}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-4 py-6">
        {session ? (
          <ApplicationsProvider key={session.userId} userId={session.userId}>
            {error && <p role="alert" className="mb-4 text-primary">{error}</p>}
            <Routes>
              <Route path="/" element={<ListPage />} />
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
            </Routes>
          </ApplicationsProvider>
        ) : (
          <LoginPage onSignIn={(profile) => {
            setError('')
            setSession(profile)
          }} />
        )}
      </main>
    </div>
  )
}
