import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { PageHeader } from '@/components/shared/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { adminApi, adminKeys } from '@/features/admin/admin-api'
import { createStaffSchema, type CreateStaffFormValues } from '@/features/admin/schemas'
import { useAuth } from '@/features/auth/useAuth'
import { getApiErrorMessage } from '@/lib/errors'

export function AdminStaffPage() {
  const { t } = useTranslation(['admin', 'common', 'errors'])
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const canCreateStaff = user?.role === 'ROLE_BUS_WORKER_ADMIN'

  const staffQuery = useQuery({
    queryKey: adminKeys.staff(),
    queryFn: adminApi.listStaff,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateStaffFormValues>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
    },
  })

  const mutation = useMutation({
    mutationFn: (values: CreateStaffFormValues) =>
      adminApi.createStaff({
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone_number: values.phone_number.trim(),
        password: values.password,
      }),
    onSuccess: () => {
      setSubmitError(null)
      reset()
      void queryClient.invalidateQueries({ queryKey: adminKeys.staff() })
      toast.success(t('admin:staff.created'))
    },
    onError: (err) => setSubmitError(getApiErrorMessage(err, t)),
  })

  const staff = staffQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin:staff.title')}
        description={t('admin:staff.subtitle')}
      />

      <div
        className={
          canCreateStaff
            ? 'grid gap-6 lg:grid-cols-[400px_1fr] lg:items-start'
            : 'space-y-6'
        }
      >
        {canCreateStaff ? (
          <Card>
            <CardHeader>
              <CardTitle>{t('admin:staff.createTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit((values) => mutation.mutate(values))}
                className="space-y-4"
                noValidate
              >
                {submitError ? (
                  <Alert variant="danger">
                    <AlertCircle />
                    <AlertDescription>{submitError}</AlertDescription>
                  </Alert>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="staff-name">{t('admin:staff.fullName')}</Label>
                  <Input
                    id="staff-name"
                    placeholder={t('admin:staff.fullNamePlaceholder')}
                    {...register('full_name')}
                  />
                  {errors.full_name?.message ? (
                    <p className="text-xs text-destructive">
                      {t(errors.full_name.message)}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="staff-email">{t('admin:staff.email')}</Label>
                  <Input
                    id="staff-email"
                    type="email"
                    placeholder={t('admin:staff.emailPlaceholder')}
                    {...register('email')}
                  />
                  {errors.email?.message ? (
                    <p className="text-xs text-destructive">{t(errors.email.message)}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="staff-phone">{t('admin:staff.phoneNumber')}</Label>
                  <Input
                    id="staff-phone"
                    type="tel"
                    placeholder={t('admin:staff.phonePlaceholder')}
                    className="tabular-nums"
                    {...register('phone_number')}
                  />
                  {errors.phone_number?.message ? (
                    <p className="text-xs text-destructive">
                      {t(errors.phone_number.message)}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="staff-password">{t('admin:staff.password')}</Label>
                  <Input
                    id="staff-password"
                    type="password"
                    placeholder={t('admin:staff.passwordPlaceholder')}
                    {...register('password')}
                  />
                  {errors.password?.message ? (
                    <p className="text-xs text-destructive">
                      {t(errors.password.message)}
                    </p>
                  ) : null}
                </div>

                <Button type="submit" className="w-full" disabled={mutation.isPending}>
                  {mutation.isPending
                    ? t('admin:staff.creating')
                    : t('admin:staff.createAction')}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>
              {t('admin:staff.directoryTitle', { defaultValue: 'Staff directory' })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {staffQuery.isError ? (
              <Alert variant="danger">
                <AlertCircle />
                <AlertDescription>{getApiErrorMessage(staffQuery.error, t)}</AlertDescription>
              </Alert>
            ) : null}

            {staffQuery.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : staff.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t('admin:staff.emptyDirectory', {
                  defaultValue: 'No staff accounts found for your company.',
                })}
              </p>
            ) : (
              <div className="divide-y divide-border">
                {staff.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {member.full_name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {member.email} · {member.phone_number}
                      </p>
                    </div>
                    <Badge variant="neutral">
                      {t(`common:roles.${member.role ?? 'ROLE_STAFF'}`)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
