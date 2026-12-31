import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'

import {
  AccountPage,
  AdminBusSeatsPage,
  AdminBusesPage,
  AdminCompaniesPage,
  AdminNotificationsPage,
  AdminOverviewPage,
  AdminRoutesPage,
  AdminSchedulesPage,
  AdminStaffPage,
  BoardPassengerPage,
  ManifestPage,
  MyBookingsPage,
  NotificationsPage,
  ProxyBookingPage,
  ScheduleDetailPage,
  StaffManifestIndexPage,
  TicketPage,
  VerifyEmailPage,
} from '@/app/lazy-pages'
import { NotFoundPage } from '@/app/NotFoundPage'
import { RequireAuth } from '@/app/RequireAuth'
import { RequireRole } from '@/app/RequireRole'
import { RouteFallback } from '@/app/RouteFallback'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { SearchPage } from '@/features/fleet/pages/SearchPage'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PassengerLayout } from '@/layouts/PassengerLayout'
import { StaffLayout } from '@/layouts/StaffLayout'
import { ADMIN_ROLES, STAFF_ROLES } from '@/types/api'

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PassengerLayout />,
    children: [
      { index: true, element: <SearchPage /> },
      { path: 'schedules/:scheduleId', element: withSuspense(<ScheduleDetailPage />) },
      {
        path: 'bookings',
        element: <RequireAuth>{withSuspense(<MyBookingsPage />)}</RequireAuth>,
      },
      {
        path: 'bookings/:id/ticket',
        element: <RequireAuth>{withSuspense(<TicketPage />)}</RequireAuth>,
      },
      {
        path: 'notifications',
        element: <RequireAuth>{withSuspense(<NotificationsPage />)}</RequireAuth>,
      },
      {
        path: 'account',
        element: <RequireAuth>{withSuspense(<AccountPage />)}</RequireAuth>,
      },
      { path: 'verify-email', element: withSuspense(<VerifyEmailPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/staff',
    element: (
      <RequireRole allowed={STAFF_ROLES}>
        <StaffLayout />
      </RequireRole>
    ),
    children: [
      { index: true, element: withSuspense(<StaffManifestIndexPage />) },
      { path: 'manifest/:scheduleId', element: withSuspense(<ManifestPage />) },
      { path: 'board', element: withSuspense(<BoardPassengerPage />) },
      { path: 'proxy', element: withSuspense(<ProxyBookingPage />) },
    ],
  },
  {
    path: '/admin',
    element: (
      <RequireRole allowed={ADMIN_ROLES}>
        <AdminLayout />
      </RequireRole>
    ),
    children: [
      { index: true, element: withSuspense(<AdminOverviewPage />) },
      {
        path: 'companies',
        element: (
          <RequireRole allowed={['ROLE_SUPER_ADMIN']}>
            {withSuspense(<AdminCompaniesPage />)}
          </RequireRole>
        ),
      },
      { path: 'buses', element: withSuspense(<AdminBusesPage />) },
      { path: 'buses/:busId/seats', element: withSuspense(<AdminBusSeatsPage />) },
      { path: 'routes', element: withSuspense(<AdminRoutesPage />) },
      { path: 'schedules', element: withSuspense(<AdminSchedulesPage />) },
      { path: 'staff', element: withSuspense(<AdminStaffPage />) },
      { path: 'notifications', element: withSuspense(<AdminNotificationsPage />) },
    ],
  },
])
