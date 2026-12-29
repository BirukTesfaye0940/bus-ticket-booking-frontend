import { Html5Qrcode } from 'html5-qrcode'
import { AlertCircle, Camera, CameraOff } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface QrScannerProps {
  onScan: (decodedText: string) => void
  disabled?: boolean
}

export function QrScanner({ onScan, disabled }: QrScannerProps) {
  const { t } = useTranslation('staff')
  const rawId = useId()
  const regionId = `qr-region-${rawId.replaceAll(':', '')}`
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const onScanRef = useRef(onScan)
  const disabledRef = useRef(disabled)
  const lastDecodedRef = useRef<{ text: string; at: number }>({ text: '', at: 0 })

  const [active, setActive] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  useEffect(() => {
    disabledRef.current = disabled
  }, [disabled])

  const stopCamera = async () => {
    const instance = scannerRef.current
    scannerRef.current = null
    setActive(false)
    if (!instance) return
    try {
      if (instance.isScanning) {
        await instance.stop()
      }
      instance.clear()
    } catch {
      // Ignore cleanup errors when camera is already stopped.
    }
  }

  useEffect(() => {
    return () => {
      void stopCamera()
    }
  }, [])

  const startCamera = async () => {
    if (starting || active) return
    setError(null)
    setStarting(true)
    try {
      const instance = new Html5Qrcode(regionId)
      scannerRef.current = instance
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (disabledRef.current) return
          const cleaned = decodedText.trim()
          if (!cleaned) return
          const now = Date.now()
          if (
            lastDecodedRef.current.text === cleaned &&
            now - lastDecodedRef.current.at < 3000
          ) {
            return
          }
          lastDecodedRef.current = { text: cleaned, at: now }
          onScanRef.current(cleaned)
        },
        () => {
          // Ignore frame-level decode misses while scanning.
        },
      )
      setActive(true)
    } catch {
      setError(t('cameraError'))
      await stopCamera()
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{t('cameraHint')}</p>
        {active ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void stopCamera()}
          >
            <CameraOff />
            <span>{t('stopCamera')}</span>
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            disabled={starting}
            onClick={() => void startCamera()}
          >
            <Camera />
            <span>{t('startCamera')}</span>
          </Button>
        )}
      </div>

      {error ? (
        <Alert variant="danger">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div
        id={regionId}
        className={
          active
            ? 'overflow-hidden rounded-lg border border-border bg-muted'
            : 'hidden'
        }
      />
    </div>
  )
}
