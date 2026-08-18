import { Suspense, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { useSettings } from '@/app/data'
import { Sidebar } from './Sidebar'
import { RouteFallback } from './RouteFallback'
import { Topbar } from './Topbar'

export function AppLayout() {
  const settings = useSettings()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
  }, [settings.theme])

  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
