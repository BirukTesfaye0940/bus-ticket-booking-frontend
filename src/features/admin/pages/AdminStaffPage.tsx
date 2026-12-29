import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, Info } from 'lucide-react'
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
import { adminApi } from '@/features/admin/admin-api'
import { createStaffSchema, type CreateStaffFormValues } from '@/features/admin/schemas'
import { getApiErrorMessage } from '@/lib/errors'
import type { User } from '@/types/api'

export function AdminStaffPage() {
  const { t } = useTranslation(['admin', 'common', 'errors'])
  const [createdStaff, setCreatedStaff] = useState<User[]>([])
  const [submitError, setSubmitError] = useState<string | null>(null)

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
    onSuccess: (resp) => {
      setSubmitError(null)
      setCreatedStaff((prev) => [resp.user, ...prev])
      reset()
      toast.success(t('admin:staff.created'))
    },
    onError: (err) => setSubmitError(getApiErrorMessage(err, t)),
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin:staff.title')}
        description={t('admin:staff.subtitle')}
      />

      <Alert variant="neutral">
        <Info />
        <AlertDescription>{t('admin:staff.listNote')}</AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-[400px_1fr] lg:items-start">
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

        <Card>
          <CardHeader>
            <CardTitle>{t('admin:staff.sessionTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            {createdStaff.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t('admin:staff.emptySession')}
              </p>
            ) : (
              <div className="divide-y divide-border">
                {createdStaff.map((member) => (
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
