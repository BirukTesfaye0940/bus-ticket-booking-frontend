import { createBrowserRouter } from 'react-router-dom'

import { PlaceholderPage } from '@/app/PlaceholderPage'
import { RequireAuth } from '@/app/RequireAuth'
import { RequireRole } from '@/app/RequireRole'
import { AccountPage } from '@/features/auth/pages/AccountPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { VerifyEmailPage } from '@/features/auth/pages/VerifyEmailPage'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PassengerLayout } from '@/layouts/PassengerLayout'
import { StaffLayout } from '@/layouts/StaffLayout'
import { ADMIN_ROLES, STAFF_ROLES } from '@/types/api'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PassengerLayout />,
    children: [
      {
        index: true,
        element: (
          <PlaceholderPage
            title="Wayfare"
            description="Phase 1 auth is ready. Phase 2 adds trip search, seat selection, and tickets."
          />
        ),
      },
      { path: 'schedules/:scheduleId', element: <PlaceholderPage title="Trip details" /> },
      {
        path: 'bookings',
        element: (
          <RequireAuth>
            <PlaceholderPage title="My tickets" />
          </RequireAuth>
        ),
      },
      {
        path: 'bookings/:id/ticket',
        element: (
          <RequireAuth>
            <PlaceholderPage title="Digital ticket" />
          </RequireAuth>
        ),
      },
      {
        path: 'notifications',
        element: (
          <RequireAuth>
            <PlaceholderPage title="Notifications" />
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
      { index: true, element: <PlaceholderPage title="Manifest" /> },
      { path: 'manifest/:scheduleId', element: <PlaceholderPage title="Schedule manifest" /> },
      { path: 'board', element: <PlaceholderPage title="Scan ticket" /> },
      { path: 'proxy', element: <PlaceholderPage title="Cash sale" /> },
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
      { index: true, element: <PlaceholderPage title="Overview" /> },
      { path: 'buses', element: <PlaceholderPage title="Buses" /> },
      { path: 'buses/:busId/seats', element: <PlaceholderPage title="Seat layout" /> },
      { path: 'routes', element: <PlaceholderPage title="Routes" /> },
      { path: 'schedules', element: <PlaceholderPage title="Schedules" /> },
      { path: 'staff', element: <PlaceholderPage title="Staff" /> },
      { path: 'notifications', element: <PlaceholderPage title="Failed notifications" /> },
    ],
  },
])
