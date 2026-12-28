import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authApi } from '@/features/auth/auth-api'
import { getDefaultRouteForRole, isEmailVerified } from '@/features/auth/auth-utils'
import { verifyEmailSchema, type VerifyEmailFormValues } from '@/features/auth/schemas'
import { useAuth } from '@/features/auth/useAuth'
import { ApiError } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/errors'

const RESEND_COOLDOWN_SECONDS = 30

export function VerifyEmailPage() {
  const { user, isAuthenticated, refreshUser, setUser } = useAuth()
  const { t } = useTranslation(['auth', 'common', 'errors'])
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const initialEmail = searchParams.get('email') || user?.email || ''
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [resendMessage, setResendMessage] = useState<string | null>(null)
  const [isResending, setIsResending] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: initialEmail,
      code: '',
    },
  })

  useEffect(() => {
    if (!getValues('email') && user?.email) {
      setValue('email', user.email)
    }
  }, [user?.email, getValues, setValue])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  if (isAuthenticated && user && isEmailVerified(user)) {
    return (
      <div className="mx-auto max-w-md py-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle2 className="size-5 text-primary" />
              <span>{t('auth:alreadyVerified')}</span>
            </CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to={getDefaultRouteForRole(user.role)}>{t('auth:backHome')}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const onSubmit = async (values: VerifyEmailFormValues) => {
    setSubmitError(null)
    setResendMessage(null)
    try {
      const resp = await authApi.verifyEmail(values)
      if (isAuthenticated) {
        await refreshUser().catch(() => {
          if (resp.user) {
            setUser({ ...user, ...resp.user, email_verified: true })
          }
        })
      }
      toast.success(t('auth:verifySuccess'))
      navigate(isAuthenticated ? getDefaultRouteForRole(user?.role) : '/login', {
        replace: true,
      })
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, t))
    }
  }

  const handleResend = async () => {
    const email = getValues('email').trim()
    if (!email) {
      setSubmitError(t('auth:validation.emailInvalid'))
      return
    }
    setSubmitError(null)
    setResendMessage(null)
    setIsResending(true)
    try {
      await authApi.resendVerification(email)
      setResendMessage(t('auth:resendSuccess'))
      setCooldown(RESEND_COOLDOWN_SECONDS)
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setResendMessage(t('auth:alreadyVerified'))
        if (isAuthenticated) {
          await refreshUser().catch(() => undefined)
        }
      } else {
        setSubmitError(getApiErrorMessage(err, t))
      }
    } finally {
      setIsResending(false)
    }
  }

  const subtitle = initialEmail
    ? t('auth:verifySubtitle', { email: initialEmail })
    : t('auth:verifySubtitleNoEmail')

  return (
    <div className="mx-auto max-w-md py-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{t('auth:verifyTitle')}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {submitError ? (
              <Alert variant="danger">
                <AlertCircle />
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            ) : null}

            {resendMessage ? (
              <Alert variant="confirmed">
                <CheckCircle2 />
                <AlertDescription>{resendMessage}</AlertDescription>
              </Alert>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="verify-email">{t('auth:email')}</Label>
              <Input
                id="verify-email"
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
              <Label htmlFor="verify-code">{t('auth:code')}</Label>
              <Input
                id="verify-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder={t('auth:codePlaceholder')}
                className="font-mono text-base tracking-[0.35em] tabular-nums"
                aria-invalid={Boolean(errors.code)}
                {...register('code')}
              />
              {errors.code?.message ? (
                <p className="text-xs text-destructive">{t(errors.code.message)}</p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? t('auth:verifying') : t('auth:verifyAction')}
            </Button>

            <div className="flex items-center justify-between pt-1 text-sm">
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending || cooldown > 0}
                className="cursor-pointer font-medium text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isResending
                  ? t('auth:resending')
                  : cooldown > 0
                    ? t('auth:resendCooldown', { seconds: cooldown })
                    : t('auth:resendCode')}
              </button>

              <Link
                to={isAuthenticated ? getDefaultRouteForRole(user?.role) : '/login'}
                className="text-muted-foreground hover:text-foreground"
              >
                {t('common:actions.back')}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
