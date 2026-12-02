import { Link, useRouterState } from '@tanstack/react-router'
import { Avatar } from '@/components/ui/Avatar'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/icons'
import { cn } from '@/lib/cn'
import {
  UseGetAgentInquiryUnreadCountQuery,
  UseGetLandlordInquiryUnreadCountQuery,
  UseGetSeekerInquiryUnreadCountQuery,
} from '@/services/queries'
import { useAppSelector } from '@/store/hooks'

interface NavTab {
  to: string
  label: string
  icon: IconName
  badge?: number
  isAvatar?: boolean
}

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const savedCount = useAppSelector((state) => state.ui.savedListingIds.length)
  const user = useAppSelector((state) => state.auth.user)
  const token = useAppSelector((state) => state.auth.token)

  const { seekerInquiryUnreadCountData } = UseGetSeekerInquiryUnreadCountQuery(
    Boolean(token) && user?.role === 'seeker',
  )
  const { agentInquiryUnreadCountData } = UseGetAgentInquiryUnreadCountQuery(
    Boolean(token) && user?.role === 'agent',
  )
  const { landlordInquiryUnreadCountData } = UseGetLandlordInquiryUnreadCountQuery(
    Boolean(token) && user?.role === 'landlord',
  )

  const unreadInquiryCount =
    user?.role === 'landlord'
      ? (landlordInquiryUnreadCountData?.data?.unread_count ?? 0)
      : user?.role === 'agent'
        ? (agentInquiryUnreadCountData?.data?.unread_count ?? 0)
        : (seekerInquiryUnreadCountData?.data?.unread_count ?? 0)

  const isUserLoggedIn = Boolean(user)
  const isSeeker = user?.role === 'seeker'

  const tabs: NavTab[] = isUserLoggedIn
    ? [
        { to: '/', label: 'Explore', icon: 'search' },
        ...(isSeeker
          ? [{ to: '/saved', label: 'Saved', icon: 'heart' as IconName, badge: savedCount || undefined }]
          : []),
        {
          to: '/inbox',
          label: 'Inbox',
          icon: 'chat',
          badge: unreadInquiryCount || undefined,
        },
        user?.role === 'agent' || user?.role === 'landlord'
          ? { to: '/dashboard', label: 'Dashboard', icon: 'building' }
          : { to: '/inspections', label: 'Inspections', icon: 'calendar' },
        { to: `/profile/${user?.id}`, label: 'Profile', icon: 'user', isAvatar: true },
      ]
    : [
        { to: '/', label: 'Explore', icon: 'search' },
        { to: '/inbox', label: 'Inbox', icon: 'chat' },
        { to: '/login', label: 'Log in', icon: 'user' },
      ]

  const gridColsClass =
    tabs.length === 5
      ? 'grid-cols-5'
      : tabs.length === 4
        ? 'grid-cols-4'
        : 'grid-cols-3'

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
    >
      <div className={cn('grid h-16', gridColsClass)}>
        {tabs.map((tab) => {
          const isActive =
            tab.to === '/' ? pathname === '/' : pathname.startsWith(tab.to)

          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors',
                isActive ? 'text-brand-500' : 'text-ink-500 hover:text-ink-900',
              )}
            >
              <span className="relative flex items-center justify-center">
                {tab.isAvatar && user ? (
                  <div
                    className={cn(
                      'rounded-full p-0.5 transition-all',
                      isActive ? 'ring-2 ring-brand-500 ring-offset-1' : 'ring-1 ring-line',
                    )}
                  >
                    <Avatar
                      name={user.name}
                      src={user.avatarUrl}
                      size="xs"
                      verified={user.verified}
                    />
                  </div>
                ) : (
                  <Icon name={tab.icon} size={22} />
                )}
                {tab.badge ? (
                  <span className="absolute -right-2.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-surface">
                    {tab.badge}
                  </span>
                ) : null}
              </span>
              <span className="truncate max-w-[56px] text-center">{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

