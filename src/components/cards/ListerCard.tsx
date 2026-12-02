import { Card } from './Card'
import { RatingSummary } from '@/components/shared/RatingSummary'
import { VerifiedBadge } from '@/components/shared/VerifiedBadge'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/cn'
import type { UserProfile } from '@/types/domain'

export interface ListerCardProps {
  lister: UserProfile
  onContact?: () => void
  onViewProfile?: (userId: string) => void
  onWhatsApp?: () => void
  onUploadAvatar?: () => void
  onPreviewAvatar?: () => void
  isUploadingAvatar?: boolean
  className?: string
}

const BADGE_LABEL_MAP: Record<string, string> = {
  licensed_agent: 'Licensed Agent',
  verified_agent: 'Verified Agent',
  verified_owner: 'Verified Owner',
  verified_landlord: 'Verified Landlord',
}

export function ListerCard({
  lister,
  onContact,
  onViewProfile,
  onWhatsApp,
  onUploadAvatar,
  onPreviewAvatar,
  isUploadingAvatar,
  className,
}: ListerCardProps) {
  const badgeLabel =
    (lister.verificationBadge && BADGE_LABEL_MAP[lister.verificationBadge]) || 'Verified'

  return (
    <Card variant="elevated" padding="lg" className={cn('p-4 sm:p-6', className)}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="relative inline-block shrink-0">
            {lister.avatarUrl && onPreviewAvatar ? (
              <button
                type="button"
                onClick={onPreviewAvatar}
                aria-label="Preview display picture"
                className="group relative rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 cursor-pointer"
              >
                <Avatar
                  name={lister.name}
                  src={lister.avatarUrl}
                  verified={lister.verified}
                  size="lg"
                />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-full bg-ink-900/35 opacity-0 transition-opacity group-hover:opacity-100 text-surface">
                  <Icon name="eye" size={16} />
                </span>
              </button>
            ) : (
              <Avatar
                name={lister.name}
                src={lister.avatarUrl}
                verified={lister.verified}
                size="lg"
              />
            )}
            {onUploadAvatar ? (
              <button
                type="button"
                onClick={onUploadAvatar}
                disabled={isUploadingAvatar}
                aria-label="Upload display picture"
                title="Upload display picture"
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-brand-600 text-surface shadow-sm transition hover:bg-brand-700 disabled:opacity-50 cursor-pointer"
              >
                <Icon name="camera" size={12} />
              </button>
            ) : null}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-ink-900">{lister.name}</h3>
              {lister.verified ? <VerifiedBadge compact label={badgeLabel} /> : null}
            </div>
            <p className="text-xs font-medium capitalize text-ink-500">
              {lister.role === 'landlord'
                ? lister.companyName ?? 'Property Owner (Direct Landlord)'
                : lister.role === 'agent'
                  ? lister.agencyName ?? 'Real Estate Agent'
                  : 'Property Seeker'}
            </p>
            {lister.rating > 0 ? (
              <RatingSummary rating={lister.rating} reviewCount={lister.reviewCount} size="sm" />
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-[var(--radius-sm)] bg-surface-muted px-3 py-2.5 text-center sm:gap-3 sm:px-4">
          <div>
            <p className="text-sm font-bold text-ink-900">{lister.listingsCount}</p>
            <p className="text-[11px] text-ink-500">Listings</p>
          </div>
          <div>
            <p className="text-sm font-bold text-ink-900">{lister.responseRate}%</p>
            <p className="text-[11px] text-ink-500">Response</p>
          </div>
          <div>
            <p className="text-sm font-bold text-ink-900">
              {lister.verified ? 'KYC Pass' : 'Standard'}
            </p>
            <p className="text-[11px] text-ink-500">Trust</p>
          </div>
        </div>
      </div>

      {lister.bio ? (
        <p className="mt-4 text-sm leading-relaxed text-ink-700">{lister.bio}</p>
      ) : null}

      <div className="mt-4 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-stretch gap-2 sm:justify-end">
          {onViewProfile && lister.id ? (
            <Button
              variant="outline"
              size="sm"
              className="flex-1 justify-center sm:flex-none"
              onClick={() => onViewProfile(lister.id)}
            >
              View profile
            </Button>
          ) : null}
          {onContact ? (
            <Button
              variant="secondary"
              size="sm"
              leftIcon="chat"
              className="flex-1 justify-center sm:flex-none"
              onClick={onContact}
            >
              Message in-app
            </Button>
          ) : null}
          {onWhatsApp && (lister.whatsappNumber || lister.phone) ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon="whatsapp"
              className="flex-1 justify-center sm:flex-none"
              onClick={onWhatsApp}
            >
              WhatsApp
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  )
}

export function ListerCardSkeleton() {
  return (
    <Card variant="outlined" padding="lg" className="space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-14 w-14 shrink-0" rounded="pill" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-44" rounded="sm" />
          <Skeleton className="h-3 w-32" rounded="sm" />
        </div>
      </div>
      <Skeleton className="h-12 w-full" rounded="sm" />
      <div className="flex justify-end gap-2">
        <Skeleton className="h-9 w-28" rounded="sm" />
        <Skeleton className="h-9 w-28" rounded="sm" />
      </div>
    </Card>
  )
}
