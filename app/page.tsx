import Header from '@/components/business/Header'
import Dashboard from '@/components/business/Dashboard'

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Dashboard />
      </main>
    </div>
  )
}
