import { z } from 'zod'

export const createBusSchema = z.object({
  plate_number: z.string().trim().min(2, 'admin:validation.required'),
  operator_name: z.string().trim().min(2, 'admin:validation.required'),
  capacity: z.number().int().min(1, 'admin:validation.positiveNumber'),
})

export type CreateBusFormValues = z.infer<typeof createBusSchema>

export const createSeatSchema = z.object({
  seat_number: z.string().trim().min(1, 'admin:validation.required'),
  is_window: z.boolean(),
  is_aisle: z.boolean(),
})

export type CreateSeatFormValues = z.infer<typeof createSeatSchema>

export const createRouteSchema = z.object({
  origin: z.string().trim().min(2, 'admin:validation.required'),
  destination: z.string().trim().min(2, 'admin:validation.required'),
  distance_km: z.number().int().min(1, 'admin:validation.positiveNumber'),
  estimated_duration_mins: z.number().int().min(1, 'admin:validation.positiveNumber'),
})

export type CreateRouteFormValues = z.infer<typeof createRouteSchema>

export const createScheduleSchema = z
  .object({
    route_id: z.string().trim().min(1, 'admin:validation.required'),
    bus_id: z.string().trim().min(1, 'admin:validation.required'),
    departure_time: z.string().trim().min(1, 'admin:validation.required'),
    arrival_time: z.string().trim().min(1, 'admin:validation.required'),
    price: z.number().positive('admin:validation.positiveNumber'),
    status: z.string().trim().min(1, 'admin:validation.required'),
  })
  .refine(
    (data) => {
      const dep = Date.parse(data.departure_time)
      const arr = Date.parse(data.arrival_time)
      if (Number.isNaN(dep) || Number.isNaN(arr)) return true
      return arr > dep
    },
    {
      message: 'admin:validation.invalidDateRange',
      path: ['arrival_time'],
    },
  )

export type CreateScheduleFormValues = z.infer<typeof createScheduleSchema>

export const createStaffSchema = z.object({
  full_name: z.string().trim().min(2, 'admin:validation.required'),
  email: z.string().trim().email('admin:validation.emailInvalid'),
  phone_number: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{9,15}$/, 'admin:validation.phoneInvalid'),
  password: z.string().min(8, 'admin:validation.passwordMin'),
})

export type CreateStaffFormValues = z.infer<typeof createStaffSchema>

export const createCompanySchema = z.object({
  name: z.string().trim().min(2, 'admin:validation.required'),
  code: z.string().trim().min(2, 'admin:validation.required'),
})

export type CreateCompanyFormValues = z.infer<typeof createCompanySchema>

export const createOperatorSchema = createStaffSchema.extend({
  company_id: z.string().trim().min(1, 'admin:validation.required'),
})

export type CreateOperatorFormValues = z.infer<typeof createOperatorSchema>
