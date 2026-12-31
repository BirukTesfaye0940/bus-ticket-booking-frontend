import { lazy } from 'react'

export const ScheduleDetailPage = lazy(() =>
  import('@/features/fleet/pages/ScheduleDetailPage').then((m) => ({
    default: m.ScheduleDetailPage,
  })),
)
export const MyBookingsPage = lazy(() =>
  import('@/features/bookings/pages/MyBookingsPage').then((m) => ({
    default: m.MyBookingsPage,
  })),
)
export const TicketPage = lazy(() =>
  import('@/features/bookings/pages/TicketPage').then((m) => ({
    default: m.TicketPage,
  })),
)
export const NotificationsPage = lazy(() =>
  import('@/features/notifications/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
)
export const AccountPage = lazy(() =>
  import('@/features/auth/pages/AccountPage').then((m) => ({
    default: m.AccountPage,
  })),
)
export const VerifyEmailPage = lazy(() =>
  import('@/features/auth/pages/VerifyEmailPage').then((m) => ({
    default: m.VerifyEmailPage,
  })),
)

export const StaffManifestIndexPage = lazy(() =>
  import('@/features/staff/pages/StaffManifestIndexPage').then((m) => ({
    default: m.StaffManifestIndexPage,
  })),
)
export const ManifestPage = lazy(() =>
  import('@/features/staff/pages/ManifestPage').then((m) => ({
    default: m.ManifestPage,
  })),
)
export const BoardPassengerPage = lazy(() =>
  import('@/features/staff/pages/BoardPassengerPage').then((m) => ({
    default: m.BoardPassengerPage,
  })),
)
export const ProxyBookingPage = lazy(() =>
  import('@/features/staff/pages/ProxyBookingPage').then((m) => ({
    default: m.ProxyBookingPage,
  })),
)

export const AdminOverviewPage = lazy(() =>
  import('@/features/admin/pages/AdminOverviewPage').then((m) => ({
    default: m.AdminOverviewPage,
  })),
)
export const AdminCompaniesPage = lazy(() =>
  import('@/features/admin/pages/AdminCompaniesPage').then((m) => ({
    default: m.AdminCompaniesPage,
  })),
)
export const AdminBusesPage = lazy(() =>
  import('@/features/admin/pages/AdminBusesPage').then((m) => ({
    default: m.AdminBusesPage,
  })),
)
export const AdminBusSeatsPage = lazy(() =>
  import('@/features/admin/pages/AdminBusSeatsPage').then((m) => ({
    default: m.AdminBusSeatsPage,
  })),
)
export const AdminRoutesPage = lazy(() =>
  import('@/features/admin/pages/AdminRoutesPage').then((m) => ({
    default: m.AdminRoutesPage,
  })),
)
export const AdminSchedulesPage = lazy(() =>
  import('@/features/admin/pages/AdminSchedulesPage').then((m) => ({
    default: m.AdminSchedulesPage,
  })),
)
export const AdminStaffPage = lazy(() =>
  import('@/features/admin/pages/AdminStaffPage').then((m) => ({
    default: m.AdminStaffPage,
  })),
)
export const AdminNotificationsPage = lazy(() =>
  import('@/features/admin/pages/AdminNotificationsPage').then((m) => ({
    default: m.AdminNotificationsPage,
  })),
)

