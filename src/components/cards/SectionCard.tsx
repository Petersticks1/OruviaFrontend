import { useState, type ReactNode } from 'react'
import { Card } from './Card'
import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/cn'

export interface SectionCardProps {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
  collapsible?: boolean
  defaultOpen?: boolean
  collapsibleOnMobile?: boolean
  defaultOpenOnMobile?: boolean
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  footer,
  className,
  collapsible = false,
  defaultOpen = false,
  collapsibleOnMobile = false,
  defaultOpenOnMobile = false,
}: SectionCardProps) {
  const [isOpen, setIsOpen] = useState(collapsible ? defaultOpen : defaultOpenOnMobile)
  const isMobileOnlyCollapsible = !collapsible && collapsibleOnMobile

  return (
    <Card
      variant="outlined"
      padding="lg"
      className={cn('p-4 sm:p-6 space-y-4', className)}
    >
      <Card.Header
        className={cn(
          'flex-wrap items-center gap-3',
          collapsible
            ? isOpen
              ? 'border-b border-line pb-4'
              : ''
            : isMobileOnlyCollapsible
              ? isOpen
                ? 'border-b border-line pb-4'
                : 'sm:border-b sm:border-line sm:pb-4'
              : 'border-b border-line pb-4',
        )}
      >
        {collapsible || isMobileOnlyCollapsible ? (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className={cn(
              'flex flex-1 min-w-0 items-center justify-between gap-3 text-left cursor-pointer rounded-[var(--radius-sm)] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
              isMobileOnlyCollapsible && 'sm:hidden',
            )}
          >
            <div className="min-w-0">
              <h2 className="text-base font-bold text-ink-900">{title}</h2>
              {subtitle ? <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p> : null}
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-600">
              <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} size={18} />
            </span>
          </button>
        ) : null}

        {!collapsible ? (
          <div className={cn(isMobileOnlyCollapsible ? 'hidden sm:block' : 'block', 'min-w-0 flex-1')}>
            <h2 className="text-base font-bold text-ink-900">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-ink-500">{subtitle}</p> : null}
          </div>
        ) : null}

        {action ? (
          <div
            className={cn(
              isMobileOnlyCollapsible && !isOpen ? 'hidden sm:block' : 'block',
              'shrink-0',
            )}
          >
            {action}
          </div>
        ) : null}
      </Card.Header>

      <Card.Body
        className={cn(
          collapsible && !isOpen && 'hidden',
          isMobileOnlyCollapsible && !isOpen && 'hidden sm:block',
        )}
      >
        {children}
      </Card.Body>

      {footer ? (
        <Card.Footer
          className={cn(
            'border-t border-line pt-4',
            collapsible && !isOpen && 'hidden',
            isMobileOnlyCollapsible && !isOpen && 'hidden sm:flex',
          )}
        >
          {footer}
        </Card.Footer>
      ) : null}
    </Card>
  )
}

export function SectionCardSkeleton() {
  return (
    <Card variant="outlined" padding="lg" className="space-y-4">
      <div className="border-b border-line pb-4 space-y-1.5">
        <Skeleton className="h-5 w-40" rounded="sm" />
        <Skeleton className="h-3 w-64" rounded="sm" />
      </div>
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-full" rounded="sm" />
        <Skeleton className="h-4 w-5/6" rounded="sm" />
        <Skeleton className="h-4 w-2/3" rounded="sm" />
      </div>
    </Card>
  )
}

