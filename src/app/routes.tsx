import { lazy, Suspense } from 'react'
import { createBrowserRouter, type RouterProviderProps } from 'react-router-dom'
import { AppLayout } from './layout/AppLayout'
import { RouteFallback } from './layout/RouteFallback'
import { SETUP_PATH } from '@/features/onboarding/setupPath'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { FleetPage } from '@/features/vehicles/FleetPage'
import { VehicleDetailPage } from '@/features/vehicles/VehicleDetailPage'
import { TripsPage } from '@/features/trips/TripsPage'
import { NotFoundPage } from './NotFoundPage'

/**
 * Le pagine che trascinano librerie pesanti (mappa e grafici) vengono caricate solo
 * quando servono davvero: l'avvio dell'applicazione resta leggero.
 */
const TripPlannerPage = lazy(() =>
  import('@/features/trips/TripPlannerPage').then((module) => ({
    default: module.TripPlannerPage,
  })),
)
const ReportsPage = lazy(() =>
  import('@/features/reports/ReportsPage').then((module) => ({ default: module.ReportsPage })),
)
const PlacesPage = lazy(() =>
  import('@/features/places/PlacesPage').then((module) => ({ default: module.PlacesPage })),
)
const DepotsPage = lazy(() =>
  import('@/features/depots/DepotsPage').then((module) => ({ default: module.DepotsPage })),
)
const CompaniesPage = lazy(() =>
  import('@/features/companies/CompaniesPage').then((module) => ({
    default: module.CompaniesPage,
  })),
)
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })),
)
const MaintenancePage = lazy(() =>
  import('@/features/maintenance/MaintenancePage').then((module) => ({
    default: module.MaintenancePage,
  })),
)
const DriversPage = lazy(() =>
  import('@/features/drivers/DriversPage').then((module) => ({ default: module.DriversPage })),
)
const DriverDetailPage = lazy(() =>
  import('@/features/drivers/DriverDetailPage').then((module) => ({
    default: module.DriverDetailPage,
  })),
)
const SetupPage = lazy(() =>
  import('@/features/onboarding/SetupPage').then((module) => ({ default: module.SetupPage })),
)

const ROUTES = [
  /*
   * **Il percorso guidato è l'unica rotta fuori da `AppLayout`**, e la posizione è il suo
   * significato: esiste perché chi non sa ancora quale delle dieci voci di menu aprire non se le
   * veda intorno mentre gliene parliamo. Non eredita quindi né la barra laterale, né il selettore
   * del titolare, né `ConfirmProvider`, né il `Suspense` del layout — che qui si dichiara a parte.
   */
  {
    path: SETUP_PATH,
    element: (
      <Suspense fallback={<RouteFallback />}>
        <SetupPage />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'fleet', element: <FleetPage /> },
      { path: 'fleet/:vehicleId', element: <VehicleDetailPage /> },
      { path: 'trips', element: <TripsPage /> },
      { path: 'trips/:tripId', element: <TripPlannerPage /> },
      { path: 'maintenance', element: <MaintenancePage /> },
      { path: 'drivers', element: <DriversPage /> },
      { path: 'drivers/:driverId', element: <DriverDetailPage /> },
      { path: 'places', element: <PlacesPage /> },
      { path: 'depots', element: <DepotsPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'companies', element: <CompaniesPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

let instance: RouterProviderProps['router'] | undefined

/**
 * Il router, costruito **alla prima volta che serve** e non al caricamento del modulo.
 *
 * `createBrowserRouter` fotografa `window.location` nell'istante in cui lo si costruisce, e questo
 * modulo viene importato da `AppRoot` all'avvio dell'applicazione — cioè **prima** che qualcuno
 * scelga «Parti da zero». Costruito lì, il router avrebbe già deciso di essere su `/` e
 * l'indirizzo riscritto da `beginGuidedSetup` non lo osserverebbe nessuno: è successo, e si vedeva
 * come un cruscotto vuoto con `/inizia` scritto nella barra degli indirizzi.
 *
 * Costruirlo qui invece lo lega al momento in cui `AppRoot` disegna la fase `'ready'`, che è
 * l'unico momento in cui l'indirizzo è quello definitivo. L'istanza resta una sola: rifarla a ogni
 * disegno azzererebbe la cronologia di navigazione.
 */
export function appRouter(): RouterProviderProps['router'] {
  instance ??= createBrowserRouter(ROUTES)
  return instance
}
