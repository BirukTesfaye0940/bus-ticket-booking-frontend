import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getDefaultRouteForRole, isEmailVerified } from '@/features/auth/auth-utils'
import { AuthLayoutCard } from '@/features/auth/components/AuthLayoutCard'
import { registerSchema, type RegisterFormValues } from '@/features/auth/schemas'
import { useAuth } from '@/features/auth/useAuth'
import { getApiErrorMessage } from '@/lib/errors'

export function RegisterPage() {
  const { register: registerUser, isAuthenticated, user } = useAuth()
  const { t } = useTranslation(['auth', 'errors'])
  const navigate = useNavigate()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
    },
  })

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />
  }

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null)
    try {
      const result = await registerUser(values)
      if (!result.autoLoggedIn) {
        navigate('/login', { replace: true, state: { registered: true } })
        return
      }
      if (!isEmailVerified(result.user)) {
        navigate(`/verify-email?email=${encodeURIComponent(values.email)}`, {
          replace: true,
        })
        return
      }
      navigate(getDefaultRouteForRole(result.user.role), { replace: true })
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, t))
    }
  }

  return (
    <AuthLayoutCard
      title={t('auth:registerTitle')}
      subtitle={t('auth:registerSubtitle')}
      footer={
        <p>
          {t('auth:haveAccount')}{' '}
          <Link
            to="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('auth:signInAction')}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {submitError ? (
          <Alert variant="danger">
            <AlertCircle />
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="reg-name">{t('auth:fullName')}</Label>
          <Input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder={t('auth:fullNamePlaceholder')}
            aria-invalid={Boolean(errors.full_name)}
            {...register('full_name')}
          />
          {errors.full_name?.message ? (
            <p className="text-xs text-destructive">{t(errors.full_name.message)}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-email">{t('auth:email')}</Label>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder={t('auth:emailPlaceholder')}
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email?.message ? (
            <p className="text-xs text-destructive">{t(errors.email.message)}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-phone">{t('auth:phoneNumber')}</Label>
          <Input
            id="reg-phone"
            type="tel"
            autoComplete="tel"
            placeholder={t('auth:phonePlaceholder')}
            className="tabular-nums"
            aria-invalid={Boolean(errors.phone_number)}
            {...register('phone_number')}
          />
          {errors.phone_number?.message ? (
            <p className="text-xs text-destructive">{t(errors.phone_number.message)}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-password">{t('auth:password')}</Label>
          <Input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            placeholder={t('auth:passwordPlaceholder')}
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          {errors.password?.message ? (
            <p className="text-xs text-destructive">{t(errors.password.message)}</p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t('auth:registering') : t('auth:registerAction')}
        </Button>
      </form>
    </AuthLayoutCard>
  )
}
