import { createBrowserRouter } from 'react-router-dom'

import { PlaceholderPage } from '@/app/PlaceholderPage'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PassengerLayout } from '@/layouts/PassengerLayout'
import { StaffLayout } from '@/layouts/StaffLayout'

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
            description="Foundation ready. Phase 1 adds authentication, Phase 2 adds trip search and booking."
          />
        ),
      },
      { path: 'schedules/:scheduleId', element: <PlaceholderPage title="Trip details" /> },
      { path: 'bookings', element: <PlaceholderPage title="My tickets" /> },
      { path: 'bookings/:id/ticket', element: <PlaceholderPage title="Digital ticket" /> },
      { path: 'notifications', element: <PlaceholderPage title="Notifications" /> },
      { path: 'verify-email', element: <PlaceholderPage title="Verify email" /> },
    ],
  },
  {
    path: '/login',
    element: (
      <main className="mx-auto flex min-h-svh max-w-md items-center px-4 py-12">
        <div className="w-full">
          <PlaceholderPage title="Sign in" />
        </div>
      </main>
    ),
  },
  {
    path: '/register',
    element: (
      <main className="mx-auto flex min-h-svh max-w-md items-center px-4 py-12">
        <div className="w-full">
          <PlaceholderPage title="Create account" />
        </div>
      </main>
    ),
  },
  {
    path: '/staff',
    element: <StaffLayout />,
    children: [
      { index: true, element: <PlaceholderPage title="Manifest" /> },
      { path: 'manifest/:scheduleId', element: <PlaceholderPage title="Schedule manifest" /> },
      { path: 'board', element: <PlaceholderPage title="Scan ticket" /> },
      { path: 'proxy', element: <PlaceholderPage title="Cash sale" /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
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
