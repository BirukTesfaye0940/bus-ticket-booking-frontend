import type { ReactNode } from 'react'

import { BrandMark } from '@/components/shared/BrandMark'
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface AuthLayoutCardProps {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayoutCard({ title, subtitle, children, footer }: AuthLayoutCardProps) {
  return (
    <main className="flex min-h-svh flex-col bg-background px-4 py-8">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <BrandMark to="/" />
        <LanguageSwitcher />
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 items-center py-8">
        <div className="w-full space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{title}</CardTitle>
              <CardDescription>{subtitle}</CardDescription>
            </CardHeader>
            <CardContent>{children}</CardContent>
          </Card>

          {footer ? (
            <div className="text-center text-sm text-muted-foreground">{footer}</div>
          ) : null}
        </div>
      </div>
    </main>
  )
}
