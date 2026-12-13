import { Link, Route, Routes } from 'react-router-dom'
import ListPage from './pages/ListPage'
import ApplicationPage from './pages/ApplicationPage'
import FormPage from './pages/FormPage'
import { Flower, Ring } from './components/art/Shapes'

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-dotted border-tertiary bg-linear-to-b from-secondary from-30% to-background">
        <div className="mx-auto flex max-w-[760px] items-center justify-between px-4 py-6">
          <Link to="/" className="text-2xl font-bold leading-tight text-primary no-underline">
            Трекер откликов
          </Link>
          <div aria-hidden="true" className="flex items-center gap-2">
            <Ring className="size-8 text-tertiary" />
            <Flower className="size-12 text-primary" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[760px] px-4 py-6">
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
      </main>
    </div>
  )
}
