import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Card } from '@/components/cards/Card'
import { EmptyStateCard } from '@/components/cards/EmptyStateCard'
import { NotificationItemSkeleton } from '@/components/cards/NotificationItem'
import { PageContainer } from '@/components/shared/PageContainer'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import type { IconName } from '@/components/ui/icons'
import { Tabs } from '@/components/ui/Tabs'
import { cn } from '@/lib/cn'
import { formatRelativeDate } from '@/lib/formatters'
import {
  UseClearReadAgentNotificationsMutation,
  UseClearReadLandlordNotificationsMutation,
  UseClearReadSeekerNotificationsMutation,
  UseDeleteAgentNotificationMutation,
  UseDeleteLandlordNotificationMutation,
  UseDeleteSeekerNotificationMutation,
  UseMarkAgentNotificationReadMutation,
  UseMarkAllAgentNotificationsReadMutation,
  UseMarkAllLandlordNotificationsReadMutation,
  UseMarkAllSeekerNotificationsReadMutation,
  UseMarkLandlordNotificationReadMutation,
  UseMarkSeekerNotificationReadMutation,
} from '@/services/mutations'
import {
  UseGetAgentNotificationsQuery,
  UseGetAgentNotificationUnreadCountQuery,
  UseGetLandlordNotificationsQuery,
  UseGetLandlordNotificationUnreadCountQuery,
  UseGetSeekerNotificationsQuery,
  UseGetSeekerNotificationUnreadCountQuery,
} from '@/services/queries'
import type { NotificationDto } from '@/services/types'
import { useAppSelector } from '@/store/hooks'

function iconForNotificationType(type: string): IconName {
  if (type.includes('confirm') || type.includes('approve')) return 'check'
  if (type.includes('reschedule')) return 'clock'
  if (type.includes('inspection')) return 'calendar'
  if (type.includes('message') || type.includes('inquir')) return 'chat'
  if (type.includes('kyc') || type.includes('verif')) return 'verified'
  if (type.includes('favorite') || type.includes('saved')) return 'heartFilled'
  return 'bell'
}

function normalizeNotificationList(raw: unknown): {
  items: NotificationDto[]
  unreadCount?: number
} {
  if (Array.isArray(raw)) {
    return { items: raw as NotificationDto[] }
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as {
      notifications?: NotificationDto[]
      items?: NotificationDto[]
      unread_count?: number
    }
    return {
      items: obj.notifications ?? obj.items ?? [],
      unreadCount: obj.unread_count,
    }
  }
  return { items: [] }
}

export default function NotificationsView() {
  const navigate = useNavigate()
  const user = useAppSelector((state) => state.auth.user)
  const isAgent = user?.role === 'agent'
  const isLandlord = user?.role === 'landlord'
  const isSeeker = !isAgent && !isLandlord && Boolean(user)

  const [filterTab, setFilterTab] = useState<'all' | 'unread'>('all')
  const queryParams = useMemo(
    () => ({
      unread_only: filterTab === 'unread' ? ('true' as const) : undefined,
      page: 1,
      per_page: 50,
    }),
    [filterTab],
  )

  const { seekerNotificationsData, seekerNotificationsIsLoading } = UseGetSeekerNotificationsQuery(
    queryParams,
    isSeeker,
  )
  const { agentNotificationsData, agentNotificationsIsLoading } = UseGetAgentNotificationsQuery(
    queryParams,
    isAgent,
  )
  const { landlordNotificationsData, landlordNotificationsIsLoading } =
    UseGetLandlordNotificationsQuery(queryParams, isLandlord)

  const { seekerUnreadCountData } = UseGetSeekerNotificationUnreadCountQuery(isSeeker)
  const { agentUnreadCountData } = UseGetAgentNotificationUnreadCountQuery(isAgent)
  const { landlordUnreadCountData } = UseGetLandlordNotificationUnreadCountQuery(isLandlord)

  const markAllSeeker = UseMarkAllSeekerNotificationsReadMutation()
  const clearReadSeeker = UseClearReadSeekerNotificationsMutation()
  const markReadSeeker = UseMarkSeekerNotificationReadMutation()
  const deleteSeeker = UseDeleteSeekerNotificationMutation()

  const markAllAgent = UseMarkAllAgentNotificationsReadMutation()
  const clearReadAgent = UseClearReadAgentNotificationsMutation()
  const markReadAgent = UseMarkAgentNotificationReadMutation()
  const deleteAgent = UseDeleteAgentNotificationMutation()

  const markAllLandlord = UseMarkAllLandlordNotificationsReadMutation()
  const clearReadLandlord = UseClearReadLandlordNotificationsMutation()
  const markReadLandlord = UseMarkLandlordNotificationReadMutation()
  const deleteLandlord = UseDeleteLandlordNotificationMutation()

  const rawData = isLandlord
    ? landlordNotificationsData?.data
    : isAgent
      ? agentNotificationsData?.data
      : seekerNotificationsData?.data

  const { items: notifications, unreadCount: listUnreadCount } = useMemo(
    () => normalizeNotificationList(rawData),
    [rawData],
  )

  const unreadCount =
    (isLandlord
      ? landlordUnreadCountData?.data?.unread_count
      : isAgent
        ? agentUnreadCountData?.data?.unread_count
        : seekerUnreadCountData?.data?.unread_count) ??
    listUnreadCount ??
    notifications.filter((n) => !(n.is_read ?? n.read)).length

  const isLoading = isLandlord
    ? landlordNotificationsIsLoading
    : isAgent
      ? agentNotificationsIsLoading
      : seekerNotificationsIsLoading

  const isBulkMutating =
    markAllSeeker.isPending ||
    clearReadSeeker.isPending ||
    markAllAgent.isPending ||
    clearReadAgent.isPending ||
    markAllLandlord.isPending ||
    clearReadLandlord.isPending

  const handleMarkAllRead = async () => {
    if (isLandlord) await markAllLandlord.mutateAsync()
    else if (isAgent) await markAllAgent.mutateAsync()
    else await markAllSeeker.mutateAsync()
  }

  const handleClearRead = async () => {
    if (isLandlord) await clearReadLandlord.mutateAsync()
    else if (isAgent) await clearReadAgent.mutateAsync()
    else await clearReadSeeker.mutateAsync()
  }

  const handleMarkRead = async (item: NotificationDto) => {
    const isRead = Boolean(item.is_read ?? item.read)
    if (!isRead) {
      try {
        if (isLandlord) await markReadLandlord.mutateAsync(item.id)
        else if (isAgent) await markReadAgent.mutateAsync(item.id)
        else await markReadSeeker.mutateAsync(item.id)
      } catch {
        // Handled by mutation toast
      }
    }
    if (item.action_url) {
      navigate({ to: item.action_url })
    }
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    try {
      if (isLandlord) await deleteLandlord.mutateAsync(id)
      else if (isAgent) await deleteAgent.mutateAsync(id)
      else await deleteSeeker.mutateAsync(id)
    } catch {
      // Handled by mutation toast
    }
  }

  return (
    <PageContainer narrow className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Activity Center"
        title="Notifications"
        subtitle="Account activity, KYC updates, inspection bookings, and listing alerts."
        action={
          notifications.length > 0 || unreadCount > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon="check"
                disabled={unreadCount === 0 || isBulkMutating}
                loading={
                  markAllSeeker.isPending ||
                  markAllAgent.isPending ||
                  markAllLandlord.isPending
                }
                onClick={handleMarkAllRead}
              >
                Mark all read
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon="trash"
                disabled={isBulkMutating}
                loading={
                  clearReadSeeker.isPending ||
                  clearReadAgent.isPending ||
                  clearReadLandlord.isPending
                }
                onClick={handleClearRead}
              >
                Clear read
              </Button>
            </div>
          ) : undefined
        }
      />

      <Tabs
        items={[
          { id: 'all', label: 'All notifications' },
          { id: 'unread', label: 'Unread', badge: unreadCount },
        ]}
        activeId={filterTab}
        onChange={(id) => setFilterTab(id as 'all' | 'unread')}
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <NotificationItemSkeleton key={i} />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyStateCard
          icon="bell"
          title="You're all caught up"
          description={
            filterTab === 'unread'
              ? 'There are no unread notifications right now.'
              : 'Account activity, verification updates, and inspection alerts will appear here.'
          }
          actionLabel={filterTab === 'unread' ? 'View all notifications' : 'Explore listings'}
          onAction={() =>
            filterTab === 'unread' ? setFilterTab('all') : navigate({ to: '/' })
          }
        />
      ) : (
        <div className="space-y-2.5">
          {notifications.map((item) => {
            const isRead = Boolean(item.is_read ?? item.read)
            const body = item.body ?? item.message ?? ''
            return (
              <Card
                key={item.id}
                as="article"
                variant="outlined"
                padding="sm"
                onClick={() => {
                  void handleMarkRead(item)
                }}
                className={cn(
                  'flex items-start justify-between gap-3.5 transition-colors hover:bg-surface-muted cursor-pointer',
                  !isRead && 'border-l-4 border-l-brand-500 bg-brand-50/35',
                )}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                      isRead
                        ? 'bg-surface-muted text-ink-700'
                        : 'bg-brand-50 text-brand-600',
                    )}
                  >
                    <Icon name={iconForNotificationType(item.type)} size={18} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-ink-900">{item.title}</h3>
                      {!isRead ? (
                        <span
                          aria-label="Unread"
                          className="h-2 w-2 shrink-0 rounded-full bg-brand-500"
                        />
                      ) : null}
                    </div>
                    {body ? <p className="mt-0.5 text-xs text-ink-700">{body}</p> : null}
                    <p className="mt-1 text-[11px] text-ink-500">
                      {formatRelativeDate(item.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isRead ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        void handleMarkRead(item)
                      }}
                      aria-label="Mark as read"
                    >
                      <Icon name="check" size={14} />
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      void handleDelete(e, item.id)
                    }}
                    className="text-danger hover:bg-danger/10 hover:text-danger"
                    aria-label="Delete notification"
                  >
                    <Icon name="trash" size={14} />
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </PageContainer>
  )
}
