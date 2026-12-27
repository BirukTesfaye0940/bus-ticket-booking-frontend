import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

interface BrandMarkProps {
  to?: string
  className?: string
}

export function BrandMark({ to = '/', className }: BrandMarkProps) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2 text-base font-semibold tracking-tight text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-block size-2 rounded-full bg-primary"
      />
      <span>Wayfare</span>
    </Link>
  )
}
