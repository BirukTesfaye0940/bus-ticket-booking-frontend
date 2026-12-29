import { createBrowserRouter } from 'react-router-dom'

import { RequireAuth } from '@/app/RequireAuth'
import { RequireRole } from '@/app/RequireRole'
import { AdminBusSeatsPage } from '@/features/admin/pages/AdminBusSeatsPage'
import { AdminBusesPage } from '@/features/admin/pages/AdminBusesPage'
import { AdminNotificationsPage } from '@/features/admin/pages/AdminNotificationsPage'
import { AdminOverviewPage } from '@/features/admin/pages/AdminOverviewPage'
import { AdminRoutesPage } from '@/features/admin/pages/AdminRoutesPage'
import { AdminSchedulesPage } from '@/features/admin/pages/AdminSchedulesPage'
import { AdminStaffPage } from '@/features/admin/pages/AdminStaffPage'
import { AccountPage } from '@/features/auth/pages/AccountPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { VerifyEmailPage } from '@/features/auth/pages/VerifyEmailPage'
import { MyBookingsPage } from '@/features/bookings/pages/MyBookingsPage'
import { TicketPage } from '@/features/bookings/pages/TicketPage'
import { ScheduleDetailPage } from '@/features/fleet/pages/ScheduleDetailPage'
import { SearchPage } from '@/features/fleet/pages/SearchPage'
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage'
import { BoardPassengerPage } from '@/features/staff/pages/BoardPassengerPage'
import { ManifestPage } from '@/features/staff/pages/ManifestPage'
import { ProxyBookingPage } from '@/features/staff/pages/ProxyBookingPage'
import { StaffManifestIndexPage } from '@/features/staff/pages/StaffManifestIndexPage'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PassengerLayout } from '@/layouts/PassengerLayout'
import { StaffLayout } from '@/layouts/StaffLayout'
import { ADMIN_ROLES, STAFF_ROLES } from '@/types/api'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PassengerLayout />,
    children: [
      { index: true, element: <SearchPage /> },
      { path: 'schedules/:scheduleId', element: <ScheduleDetailPage /> },
      {
        path: 'bookings',
        element: (
          <RequireAuth>
            <MyBookingsPage />
          </RequireAuth>
        ),
      },
      {
        path: 'bookings/:id/ticket',
        element: (
          <RequireAuth>
            <TicketPage />
          </RequireAuth>
        ),
      },
      {
        path: 'notifications',
        element: (
          <RequireAuth>
            <NotificationsPage />
          </RequireAuth>
        ),
      },
      {
        path: 'account',
        element: (
          <RequireAuth>
            <AccountPage />
          </RequireAuth>
        ),
      },
      { path: 'verify-email', element: <VerifyEmailPage /> },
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
      { index: true, element: <StaffManifestIndexPage /> },
      { path: 'manifest/:scheduleId', element: <ManifestPage /> },
      { path: 'board', element: <BoardPassengerPage /> },
      { path: 'proxy', element: <ProxyBookingPage /> },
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
      { index: true, element: <AdminOverviewPage /> },
      { path: 'buses', element: <AdminBusesPage /> },
      { path: 'buses/:busId/seats', element: <AdminBusSeatsPage /> },
      { path: 'routes', element: <AdminRoutesPage /> },
      { path: 'schedules', element: <AdminSchedulesPage /> },
      { path: 'staff', element: <AdminStaffPage /> },
      { path: 'notifications', element: <AdminNotificationsPage /> },
    ],
  },
])
