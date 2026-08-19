import { lazy } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from './layout/AppLayout'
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

export const router = createBrowserRouter([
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
])
