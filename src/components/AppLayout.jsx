import Footer from '@shared/components/Footer'
import AppHeader from './AppHeader'

export default function AppLayout({ children, wide = false }) {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main
        className={`mx-auto w-full flex-1 px-4 py-8 ${wide ? 'max-w-6xl' : 'max-w-5xl'}`}
      >
        {children}
      </main>
      <Footer />
    </div>
  )
}
