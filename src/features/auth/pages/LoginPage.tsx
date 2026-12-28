import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation, useNavigate, type Location } from 'react-router-dom'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getDefaultRouteForRole } from '@/features/auth/auth-utils'
import { AuthLayoutCard } from '@/features/auth/components/AuthLayoutCard'
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas'
import { useAuth } from '@/features/auth/useAuth'
import { ApiError } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/errors'

interface LocationState {
  from?: Location
  registered?: boolean
}

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const { t } = useTranslation(['auth', 'errors'])
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LocationState | null) ?? null
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />
  }

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null)
    try {
      const loggedInUser = await login(values)
      const fromPath = state?.from?.pathname
      const safeTarget =
        fromPath && fromPath !== '/login' && fromPath !== '/register'
          ? `${fromPath}${state?.from?.search ?? ''}`
          : getDefaultRouteForRole(loggedInUser.role)
      navigate(safeTarget, { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setSubmitError(t('auth:invalidCredentials'))
      } else {
        setSubmitError(getApiErrorMessage(err, t))
      }
    }
  }

  return (
    <AuthLayoutCard
      title={t('auth:loginTitle')}
      subtitle={t('auth:loginSubtitle')}
      footer={
        <p>
          {t('auth:noAccount')}{' '}
          <Link
            to="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('auth:registerAction')}
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {state?.registered ? (
          <Alert variant="confirmed">
            <CheckCircle2 />
            <AlertDescription>{t('auth:registeredNotice')}</AlertDescription>
          </Alert>
        ) : null}

        {submitError ? (
          <Alert variant="danger">
            <AlertCircle />
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="login-email">{t('auth:email')}</Label>
          <Input
            id="login-email"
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
          <Label htmlFor="login-password">{t('auth:password')}</Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          {errors.password?.message ? (
            <p className="text-xs text-destructive">{t(errors.password.message)}</p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t('auth:signingIn') : t('auth:signInAction')}
        </Button>
      </form>
    </AuthLayoutCard>
  )
}
