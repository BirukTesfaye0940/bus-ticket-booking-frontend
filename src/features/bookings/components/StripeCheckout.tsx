import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe, type Stripe } from '@stripe/stripe-js'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

const STRIPE_KEY = (import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined)?.trim()

let stripePromiseCache: Promise<Stripe | null> | null = null

function getStripePromise(): Promise<Stripe | null> | null {
  if (!STRIPE_KEY) return null
  if (!stripePromiseCache) {
    stripePromiseCache = loadStripe(STRIPE_KEY)
  }
  return stripePromiseCache
}

interface InnerPaymentFormProps {
  amount: number
  bookingId: string
  lang: SupportedLanguage
}

function InnerPaymentForm({ amount, bookingId, lang }: InnerPaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const { t } = useTranslation(['passenger', 'errors'])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [succeeded, setSucceeded] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setSubmitting(true)
    setError(null)

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/bookings/${bookingId}/ticket`,
      },
      redirect: 'if_required',
    })

    if (result.error) {
      setError(result.error.message || t('errors:generic'))
    } else {
      setSucceeded(true)
    }
    setSubmitting(false)
  }

  if (succeeded) {
    return (
      <div className="space-y-3">
        <Alert variant="confirmed">
          <CheckCircle2 />
          <AlertDescription>{t('passenger:paymentSuccess')}</AlertDescription>
        </Alert>
        <Button asChild className="w-full">
          <Link to={`/bookings/${bookingId}/ticket`}>
            {t('passenger:viewTicket')}
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      {error ? (
        <Alert variant="danger">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="submit" disabled={!stripe || submitting} className="w-full">
        {submitting
          ? t('passenger:processingPayment')
          : t('passenger:payNow', { amount: formatCurrency(amount, lang) })}
      </Button>
    </form>
  )
}

interface StripeCheckoutProps {
  clientSecret?: string
  amount: number
  bookingId: string
  lang: SupportedLanguage
}

export function StripeCheckout({
  clientSecret,
  amount,
  bookingId,
  lang,
}: StripeCheckoutProps) {
  const { t } = useTranslation('passenger')
  const stripePromise = getStripePromise()

  if (!stripePromise || !clientSecret) {
    return (
      <div className="space-y-3">
        <Alert variant="neutral">
          <Info />
          <div className="space-y-1">
            <AlertTitle>{t('paymentUnavailableTitle')}</AlertTitle>
            <AlertDescription>{t('paymentUnavailableBody')}</AlertDescription>
          </div>
        </Alert>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button asChild>
            <Link to={`/bookings/${bookingId}/ticket`}>{t('viewTicket')}</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/bookings">{t('goToMyTickets')}</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: { theme: 'stripe' },
      }}
    >
      <InnerPaymentForm amount={amount} bookingId={bookingId} lang={lang} />
    </Elements>
  )
}
