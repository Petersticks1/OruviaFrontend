import { useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Card } from '@/components/cards/Card'
import { EmptyStateCard } from '@/components/cards/EmptyStateCard'
import { ThreadCard, ThreadCardSkeleton } from '@/components/cards/ThreadCard'
import { PageContainer } from '@/components/shared/PageContainer'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { Tabs } from '@/components/ui/Tabs'
import { cn } from '@/lib/cn'
import { formatRelativeDate } from '@/lib/formatters'
import {
  UseCloseAgentInquiryMutation,
  UseCloseLandlordInquiryMutation,
  UseCloseSeekerInquiryMutation,
  UseSendAgentInquiryMessageMutation,
  UseSendLandlordInquiryMessageMutation,
  UseSendSeekerInquiryMessageMutation,
} from '@/services/mutations'
import {
  UseGetAgentInquiriesQuery,
  UseGetAgentInquiryByIdQuery,
  UseGetAgentInquiryUnreadCountQuery,
  UseGetLandlordInquiriesQuery,
  UseGetLandlordInquiryByIdQuery,
  UseGetLandlordInquiryUnreadCountQuery,
  UseGetSeekerInquiriesQuery,
  UseGetSeekerInquiryByIdQuery,
  UseGetSeekerInquiryUnreadCountQuery,
} from '@/services/queries'
import type {
  InquiriesListResponseDto,
  InquiryConversationDto,
  InquiryMessageDto,
  InquiryStatus,
} from '@/services/types'
import { InquiryWebSocketClient } from '@/services/webSocket.services'
import { useAppSelector } from '@/store/hooks'
import type { Thread } from '@/types/domain'

function normalizeInquiries(raw: unknown): InquiryConversationDto[] {
  if (Array.isArray(raw)) return raw as InquiryConversationDto[]
  if (raw && typeof raw === 'object') {
    const obj = raw as InquiriesListResponseDto
    return obj.inquiries ?? obj.items ?? []
  }
  return []
}

function extractMessageText(msg: InquiryMessageDto): string {
  return msg.message ?? msg.body ?? msg.content ?? ''
}

function mapConversationToThread(
  item: InquiryConversationDto,
  viewerIsLister: boolean,
): Thread {
  const otherName = viewerIsLister
    ? item.seeker?.full_name || 'Verified Seeker'
    : item.lister?.full_name || 'Verified Lister'
  const otherAvatar = viewerIsLister
    ? item.seeker?.avatar_url ?? undefined
    : item.lister?.avatar_url ?? undefined
  const otherRole = viewerIsLister
    ? 'seeker'
    : ((item.lister?.role || item.lister_role || 'agent') as 'agent' | 'landlord')

  const lastMsgText =
    typeof item.last_message === 'string'
      ? item.last_message
      : item.last_message
        ? extractMessageText(item.last_message)
        : item.subject || 'Open conversation'

  return {
    id: item.id,
    listingId: item.listing?.id ?? item.listing_id ?? '',
    listingTitle: item.listing?.title ?? item.subject ?? 'Property Inquiry',
    listingImage: item.listing?.images?.[0] ?? '',
    listingPrice: 0,
    listingType: 'rent',
    participantId: viewerIsLister ? (item.seeker?.id ?? item.seeker_id ?? '') : (item.lister?.id ?? item.lister_id ?? ''),
    participantName: otherName,
    participantRole: otherRole,
    participantAvatar: otherAvatar,
    participantVerified: viewerIsLister ? true : Boolean(item.lister?.is_verified),
    participantPhone: viewerIsLister ? (item.seeker?.phone ?? '') : (item.lister?.phone ?? ''),
    lastMessage: lastMsgText,
    lastMessageAt: item.last_message_at ?? item.updated_at ?? item.created_at,
    unreadCount: item.unread_count ?? 0,
    messages: [],
  }
}

export default function InboxView() {
  const navigate = useNavigate()
  const searchParams = useSearch({ strict: false }) as { inquiryId?: string }
  const user = useAppSelector((state) => state.auth.user)
  const token = useAppSelector((state) => state.auth.token)

  const isAgent = user?.role === 'agent'
  const isLandlord = user?.role === 'landlord'
  const isLister = isAgent || isLandlord
  const isSeeker = Boolean(user && !isLister)

  const [filterTab, setFilterTab] = useState<'all' | InquiryStatus | 'unread'>('all')
  const [selectedId, setSelectedId] = useState<string>(searchParams.inquiryId ?? '')
  const [messageInput, setMessageInput] = useState('')
  const [liveMessages, setLiveMessages] = useState<InquiryMessageDto[]>([])
  const [otherTyping, setOtherTyping] = useState(false)
  const [otherOnline, setOtherOnline] = useState<boolean | null>(null)
  const [wsConnected, setWsConnected] = useState(false)
  const [liveStatusOverride, setLiveStatusOverride] = useState<string | null>(null)
  const [afterCursor, setAfterCursor] = useState<string | undefined>(undefined)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const wsClientRef = useRef<InquiryWebSocketClient | null>(null)
  const typingTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    if (searchParams.inquiryId) {
      setSelectedId(searchParams.inquiryId)
    }
  }, [searchParams.inquiryId])

  const listParams = useMemo(() => {
    if (filterTab === 'unread') return { unread_only: true, page: 1, per_page: 30 }
    if (filterTab === 'all') return { page: 1, per_page: 30 }
    return { status: filterTab, page: 1, per_page: 30 }
  }, [filterTab])

  // List Queries
  const { seekerInquiriesData, seekerInquiriesIsLoading } = UseGetSeekerInquiriesQuery(
    listParams,
    isSeeker,
  )
  const { agentInquiriesData, agentInquiriesIsLoading } = UseGetAgentInquiriesQuery(
    listParams,
    isAgent,
  )
  const { landlordInquiriesData, landlordInquiriesIsLoading } = UseGetLandlordInquiriesQuery(
    listParams,
    isLandlord,
  )

  // Unread Count Queries
  const { seekerInquiryUnreadCountData } = UseGetSeekerInquiryUnreadCountQuery(isSeeker)
  const { agentInquiryUnreadCountData } = UseGetAgentInquiryUnreadCountQuery(isAgent)
  const { landlordInquiryUnreadCountData } = UseGetLandlordInquiryUnreadCountQuery(isLandlord)

  // Detail Queries
  const detailParams = useMemo(
    () => (afterCursor ? { after: afterCursor } : undefined),
    [afterCursor],
  )
  const { seekerInquiryDetailData, seekerInquiryDetailIsLoading, refetchSeekerInquiryDetail } =
    UseGetSeekerInquiryByIdQuery(selectedId, detailParams, isSeeker && Boolean(selectedId))
  const { agentInquiryDetailData, agentInquiryDetailIsLoading, refetchAgentInquiryDetail } =
    UseGetAgentInquiryByIdQuery(selectedId, detailParams, isAgent && Boolean(selectedId))
  const {
    landlordInquiryDetailData,
    landlordInquiryDetailIsLoading,
    refetchLandlordInquiryDetail,
  } = UseGetLandlordInquiryByIdQuery(selectedId, detailParams, isLandlord && Boolean(selectedId))

  // Mutations
  const sendSeekerMsg = UseSendSeekerInquiryMessageMutation()
  const closeSeekerInquiry = UseCloseSeekerInquiryMutation()
  const sendAgentMsg = UseSendAgentInquiryMessageMutation()
  const closeAgentInquiry = UseCloseAgentInquiryMutation()
  const sendLandlordMsg = UseSendLandlordInquiryMessageMutation()
  const closeLandlordInquiry = UseCloseLandlordInquiryMutation()

  const rawList = isLandlord
    ? landlordInquiriesData?.data
    : isAgent
      ? agentInquiriesData?.data
      : seekerInquiriesData?.data
  const conversations = useMemo(() => normalizeInquiries(rawList), [rawList])

  const unreadTotal =
    (isLandlord
      ? landlordInquiryUnreadCountData?.data?.unread_count
      : isAgent
        ? agentInquiryUnreadCountData?.data?.unread_count
        : seekerInquiryUnreadCountData?.data?.unread_count) ?? 0

  const isLoadingList = isLandlord
    ? landlordInquiriesIsLoading
    : isAgent
      ? agentInquiriesIsLoading
      : seekerInquiriesIsLoading

  const activeDetail = isLandlord
    ? landlordInquiryDetailData?.data
    : isAgent
      ? agentInquiryDetailData?.data
      : seekerInquiryDetailData?.data

  const isLoadingDetail = isLandlord
    ? landlordInquiryDetailIsLoading
    : isAgent
      ? agentInquiryDetailIsLoading
      : seekerInquiryDetailIsLoading

  // Reset per-thread state when switching conversations
  useEffect(() => {
    setLiveMessages([])
    setOtherTyping(false)
    setOtherOnline(null)
    setLiveStatusOverride(null)
    setAfterCursor(undefined)
  }, [selectedId])

  // Merge fetched detail messages into liveMessages
  useEffect(() => {
    const incoming: InquiryMessageDto[] = activeDetail?.messages ?? []
    if (incoming.length === 0) return
    setLiveMessages((prev) => {
      const map = new Map<string, InquiryMessageDto>()
      prev.forEach((m) => map.set(m.id, m))
      incoming.forEach((m: InquiryMessageDto) => map.set(m.id, m))
      return Array.from(map.values()).sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      )
    })
  }, [activeDetail?.messages])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [liveMessages.length, otherTyping])

  // Real-Time WebSocket connection for active inquiry
  useEffect(() => {
    if (!selectedId || !token) return

    const client = new InquiryWebSocketClient(
      selectedId,
      token,
      {
        onOpen: () => {
          setWsConnected(true)
        },
        onClose: () => {
          setWsConnected(false)
        },
        onEvent: (event) => {
          if (event.type === 'new_message') {
            const msg = (event.message ?? event.data) as InquiryMessageDto | undefined
            if (msg?.id) {
              setLiveMessages((prev) => {
                if (prev.some((m) => m.id === msg.id)) return prev
                return [...prev, msg]
              })
            }
            setOtherTyping(false)
          } else if (event.type === 'typing') {
            if (event.role !== user?.role) {
              setOtherTyping(Boolean(event.is_typing))
              if (typingTimeoutRef.current !== null) {
                window.clearTimeout(typingTimeoutRef.current)
              }
              if (event.is_typing) {
                typingTimeoutRef.current = window.setTimeout(() => setOtherTyping(false), 3500)
              }
            }
          } else if (event.type === 'messages_read') {
            setLiveMessages((prev) =>
              prev.map((m) => ({
                ...m,
                is_read: true,
                read_at: m.read_at ?? (typeof event.read_at === 'string' ? event.read_at : new Date().toISOString()),
              })),
            )
          } else if (event.type === 'presence') {
            if (typeof event.online === 'boolean') {
              setOtherOnline(event.online)
            } else if (Array.isArray(event.participants)) {
              const peer = event.participants.find((p) => p.role !== user?.role)
              if (peer && typeof peer.online === 'boolean') {
                setOtherOnline(peer.online)
              }
            }
          } else if (event.type === 'inquiry_closed') {
            setLiveStatusOverride('closed')
          }
        },
      },
      activeDetail?.ws_path,
    )

    client.connect()
    wsClientRef.current = client

    return () => {
      if (typingTimeoutRef.current !== null) {
        window.clearTimeout(typingTimeoutRef.current)
        typingTimeoutRef.current = null
      }
      client.disconnect()
      wsClientRef.current = null
    }
  }, [selectedId, token, user?.role, activeDetail?.ws_path])

  const handleSyncAfter = () => {
    const lastMsg = liveMessages[liveMessages.length - 1]
    if (lastMsg?.created_at) {
      setAfterCursor(lastMsg.created_at)
    }
    if (isLandlord) void refetchLandlordInquiryDetail()
    else if (isAgent) void refetchAgentInquiryDetail()
    else void refetchSeekerInquiryDetail()
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedId || !messageInput.trim()) return

    const text = messageInput.trim()
    setMessageInput('')
    wsClientRef.current?.sendTyping(false)

    try {
      let sentMsg: InquiryMessageDto | undefined
      if (isLandlord) {
        const res = await sendLandlordMsg.mutateAsync({ id: selectedId, payload: { message: text } })
        sentMsg = res?.data
      } else if (isAgent) {
        const res = await sendAgentMsg.mutateAsync({ id: selectedId, payload: { message: text } })
        sentMsg = res?.data
      } else {
        const res = await sendSeekerMsg.mutateAsync({ id: selectedId, payload: { message: text } })
        sentMsg = res?.data
      }
      if (sentMsg?.id) {
        setLiveMessages((prev) =>
          prev.some((m) => m.id === sentMsg.id) ? prev : [...prev, sentMsg],
        )
      }
    } catch {
      setMessageInput(text)
    }
  }

  const handleCloseConversation = async () => {
    if (!selectedId) return
    try {
      if (isLandlord) await closeLandlordInquiry.mutateAsync(selectedId)
      else if (isAgent) await closeAgentInquiry.mutateAsync(selectedId)
      else await closeSeekerInquiry.mutateAsync(selectedId)
      setLiveStatusOverride('closed')
    } catch {
      // Handled by mutation toast
    }
  }

  const activeStatus = liveStatusOverride ?? activeDetail?.status ?? 'open'
  const isClosed = activeStatus === 'closed'
  const whatsappLink = activeDetail?.whatsapp_url ?? activeDetail?.whatsapp_link
  const isSending =
    sendSeekerMsg.isPending || sendAgentMsg.isPending || sendLandlordMsg.isPending

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="In-App Messaging"
        title="Messages & Property Inquiries"
        subtitle="Real-time messaging, read receipts, and WhatsApp handoff with verified Oruvia members."
      />

      <Tabs
        items={[
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread', badge: unreadTotal },
          { id: 'open', label: 'Open' },
          { id: 'responded', label: 'Responded' },
          { id: 'closed', label: 'Closed' },
        ]}
        activeId={filterTab}
        onChange={(id) => setFilterTab(id as typeof filterTab)}
      />

      {isLoadingList ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            {Array.from({ length: 3 }, (_, i) => (
              <ThreadCardSkeleton key={i} />
            ))}
          </div>
          <div className="lg:col-span-7">
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      ) : conversations.length === 0 ? (
        <EmptyStateCard
          icon="chat"
          title="No conversations found"
          description={
            isLister
              ? 'Incoming property inquiries from verified seekers will appear here.'
              : 'Open any verified listing and click Message in-app to start an inquiry.'
          }
          actionLabel={isLister ? 'Go to Dashboard' : 'Explore listings'}
          onAction={() => navigate({ to: isLister ? '/dashboard' : '/' })}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Thread List */}
          <div
            className={cn(
              'lg:col-span-5 space-y-2.5',
              selectedId ? 'hidden lg:block' : 'block',
            )}
          >
            {conversations.map((conv) => (
              <ThreadCard
                key={conv.id}
                thread={mapConversationToThread(conv, isLister)}
                active={selectedId === conv.id}
                onSelect={(id) => setSelectedId(id)}
              />
            ))}
          </div>

          {/* Right: Active Chat Thread */}
          <div
            className={cn(
              'lg:col-span-7',
              selectedId ? 'block' : 'hidden lg:block',
            )}
          >
            {!selectedId ? (
              <Card variant="outlined" padding="lg" className="flex h-96 flex-col items-center justify-center text-center">
                <Icon name="chat" size={32} className="text-ink-400 mb-2" />
                <p className="text-sm font-semibold text-ink-900">Select a conversation</p>
                <p className="text-xs text-ink-500 mt-1">
                  Choose an inquiry thread on the left to view messages and reply in real time.
                </p>
              </Card>
            ) : isLoadingDetail && !activeDetail ? (
              <Skeleton className="h-[480px] w-full" />
            ) : activeDetail ? (
              <Card variant="outlined" padding="none" className="flex h-[540px] flex-col overflow-hidden">
                {/* Thread Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedId('')}
                      className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink-700 cursor-pointer"
                      aria-label="Back to conversations"
                    >
                      <Icon name="chevronLeft" size={16} />
                    </button>
                    <Avatar
                      name={
                        isLister
                          ? activeDetail.seeker?.full_name || 'Seeker'
                          : activeDetail.lister?.full_name || 'Lister'
                      }
                      src={
                        isLister
                          ? activeDetail.seeker?.avatar_url ?? undefined
                          : activeDetail.lister?.avatar_url ?? undefined
                      }
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-ink-900">
                          {isLister
                            ? activeDetail.seeker?.full_name || 'Verified Seeker'
                            : activeDetail.lister?.full_name || 'Verified Lister'}
                        </p>
                        {otherOnline !== null ? (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 text-[10px] font-semibold',
                              otherOnline ? 'text-success' : 'text-ink-500',
                            )}
                          >
                            <span
                              className={cn(
                                'h-1.5 w-1.5 rounded-full',
                                otherOnline ? 'bg-success' : 'bg-ink-400',
                              )}
                            />
                            {otherOnline ? 'Online' : 'Offline'}
                          </span>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-ink-500">
                        {activeDetail.listing?.title ?? activeDetail.subject ?? 'Property Inquiry'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'text-[10px] font-semibold px-2 py-0.5 rounded-full',
                        wsConnected
                          ? 'bg-success/10 text-success'
                          : 'bg-surface-muted text-ink-500',
                      )}
                    >
                      {wsConnected ? 'Live' : 'Syncing'}
                    </span>
                    <StatusBadge
                      status={
                        activeStatus === 'closed'
                          ? 'cancelled'
                          : activeStatus === 'responded'
                            ? 'confirmed'
                            : 'pending'
                      }
                    />
                    {whatsappLink ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leftIcon="whatsapp"
                        onClick={() => window.open(whatsappLink, '_blank', 'noopener,noreferrer')}
                      >
                        WhatsApp
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleSyncAfter}
                      title="Sync latest messages"
                    >
                      Sync
                    </Button>
                    {!isClosed ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleCloseConversation}
                        className="text-danger hover:bg-danger/10 hover:text-danger"
                      >
                        Close
                      </Button>
                    ) : null}
                  </div>
                </div>

                {/* Messages Scroll Area */}
                <div className="flex-1 space-y-3 overflow-y-auto bg-surface-muted/30 p-4">
                  {liveMessages.length === 0 ? (
                    <p className="text-center text-xs text-ink-500 py-8">
                      No messages in this thread yet.
                    </p>
                  ) : (
                    liveMessages.map((msg) => {
                      const isMine =
                        (msg.sender_id && msg.sender_id === user?.id) ||
                        (msg.sender_role && msg.sender_role === user?.role)
                      return (
                        <div
                          key={msg.id}
                          className={cn('flex flex-col', isMine ? 'items-end' : 'items-start')}
                        >
                          <div
                            className={cn(
                              'max-w-[80%] rounded-[var(--radius-md)] px-3.5 py-2.5 text-xs leading-relaxed shadow-xs',
                              isMine
                                ? 'bg-brand-500 text-surface'
                                : 'border border-line bg-surface text-ink-900',
                            )}
                          >
                            <p className="whitespace-pre-wrap">{extractMessageText(msg)}</p>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[10px] text-ink-500">
                            <span>{formatRelativeDate(msg.created_at)}</span>
                            {isMine && (msg.is_read || msg.read_at) ? (
                              <span className="text-brand-600 font-semibold">· Read</span>
                            ) : null}
                          </div>
                        </div>
                      )
                    })
                  )}
                  {otherTyping ? (
                    <p className="text-xs italic text-ink-500">Typing...</p>
                  ) : null}
                  <div ref={messagesEndRef} />
                </div>

                {/* Composer */}
                {isClosed ? (
                  <div className="border-t border-line bg-surface-muted/50 px-4 py-3 text-center text-xs text-ink-600">
                    This inquiry is closed.{' '}
                    {isSeeker
                      ? 'Send a new inquiry from the property page to reopen it.'
                      : ''}
                  </div>
                ) : (
                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2 border-t border-line bg-surface p-3"
                  >
                    <Input
                      placeholder="Write a message..."
                      value={messageInput}
                      onChange={(e) => {
                        setMessageInput(e.target.value)
                        wsClientRef.current?.sendTyping(Boolean(e.target.value.trim()))
                      }}
                      disabled={isSending}
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      loading={isSending}
                      disabled={!messageInput.trim() || isSending}
                    >
                      Send
                    </Button>
                  </form>
                )}
              </Card>
            ) : null}
          </div>
        </div>
      )}
    </PageContainer>
  )
}
