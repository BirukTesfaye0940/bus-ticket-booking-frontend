// Exact snake_case DTOs matching the Go API Gateway (protojson UseProtoNames: true).

export type UserRole =
  | 'ROLE_UNSPECIFIED'
  | 'ROLE_PASSENGER'
  | 'ROLE_STAFF'
  | 'ROLE_BUS_WORKER_ADMIN'
  | 'ROLE_SUPER_ADMIN'

export const STAFF_ROLES: readonly UserRole[] = [
  'ROLE_STAFF',
  'ROLE_BUS_WORKER_ADMIN',
  'ROLE_SUPER_ADMIN',
]

export const ADMIN_ROLES: readonly UserRole[] = [
  'ROLE_BUS_WORKER_ADMIN',
  'ROLE_SUPER_ADMIN',
]

export interface User {
  id: string
  email: string
  full_name: string
  phone_number?: string
  role?: UserRole
  company_id?: string
  email_verified?: boolean
  created_at?: string
  updated_at?: string
}

export interface AuthResponse {
  access_token: string
  user: User
}

export interface UserResponse {
  user: User
}

export interface VerifyEmailResponse {
  verified: boolean
  user: User
}

export interface ResendVerificationResponse {
  sent: boolean
  message: string
}

// Fleet
export interface Bus {
  id: string
  plate_number: string
  operator_name: string
  capacity: number
  company_id?: string
}

export interface SeatLayout {
  id: string
  bus_id: string
  seat_number: string
  is_window: boolean
  is_aisle: boolean
}

export interface Route {
  id: string
  origin: string
  destination: string
  distance_km: number
  estimated_duration_mins: number
  company_id?: string
}

export type ScheduleStatus = 'SCHEDULED' | 'BOARDING' | 'DEPARTED' | 'CANCELLED' | string

export interface Schedule {
  id: string
  route_id: string
  bus_id: string
  departure_time: string
  arrival_time: string
  price: number
  status: ScheduleStatus
  company_id?: string
  operator_name?: string
}

export interface Company {
  id: string
  name: string
  code: string
  status: string
  created_at?: string
}

export interface CreateCompanyPayload {
  name: string
  code: string
}

export interface CreateOperatorPayload {
  email: string
  password: string
  full_name: string
  phone_number: string
  company_id: string
}

export interface FleetMetrics {
  total_buses: number
  total_routes: number
  active_schedules: number
}

// Booking
export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'BOARDED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'FAILED'
  | 'NEEDS_REFUND'
  | string

export interface Booking {
  id: string
  user_id?: string
  schedule_id: string
  seat_number: string
  status: BookingStatus
  price: number
  created_at: string
  client_secret?: string
}

export interface ManifestPassenger {
  booking_id: string
  name: string
  seat_number: string
  status: BookingStatus
}

export interface BoardingManifest {
  schedule_id: string
  passengers: ManifestPassenger[]
}

export interface BookingMetrics {
  total_revenue: number
  total_bookings: number
  confirmed_bookings: number
  boarded_passengers: number
}

// Notifications
export type NotificationChannel = 'CHANNEL_EMAIL' | 'CHANNEL_SMS' | 'CHANNEL_PUSH' | string

export type NotificationStatus = 'PENDING' | 'SENT' | 'FAILED' | 'CANCELLED' | string

export interface AppNotification {
  id: string
  user_id: string
  booking_id?: string
  channel: NotificationChannel
  type: string
  recipient: string
  metadata?: Record<string, string>
  status: NotificationStatus
  sent_at?: string
  created_at: string
}

// Request payloads
export interface RegisterPayload {
  email: string
  password: string
  full_name: string
  phone_number: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface VerifyEmailPayload {
  email: string
  code: string
}

export interface CreateBusPayload {
  plate_number: string
  operator_name: string
  capacity: number
}

export interface CreateSeatLayoutPayload {
  seat_number: string
  is_window: boolean
  is_aisle: boolean
}

export interface CreateRoutePayload {
  origin: string
  destination: string
  distance_km: number
  estimated_duration_mins: number
}

export interface CreateSchedulePayload {
  route_id: string
  bus_id: string
  departure_time: string
  arrival_time: string
  price: number
  status: string
}

export interface InitiateBookingPayload {
  schedule_id: string
  seat_number: string
  price: number
}

export interface ProxyBookingPayload {
  schedule_id: string
  seat_number: string
  passenger_name: string
  passenger_phone: string
  price: number
}
