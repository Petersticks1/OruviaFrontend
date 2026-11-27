import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Card } from '@/components/cards/Card'
import { EmptyStateCard } from '@/components/cards/EmptyStateCard'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import { FormField } from '@/components/shared/FormField'
import { InspectionSettingsPanel } from '@/components/shared/InspectionSettingsPanel'
import { PageContainer } from '@/components/shared/PageContainer'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { Tabs } from '@/components/ui/Tabs'
import { formatNaira } from '@/lib/formatters'
import {
  UseAcceptAgentRescheduleMutation,
  UseAcceptLandlordRescheduleMutation,
  UseAcceptSeekerRescheduleMutation,
  UseCancelAgentInspectionMutation,
  UseCancelLandlordInspectionMutation,
  UseCancelSeekerInspectionMutation,
  UseCompleteAgentInspectionMutation,
  UseCompleteLandlordInspectionMutation,
  UseConfirmAgentInspectionMutation,
  UseConfirmLandlordInspectionMutation,
  UseDeclineAgentInspectionMutation,
  UseDeclineLandlordInspectionMutation,
  UseNoShowAgentInspectionMutation,
  UseNoShowLandlordInspectionMutation,
  UseRejectAgentRescheduleMutation,
  UseRejectLandlordRescheduleMutation,
  UseRejectSeekerRescheduleMutation,
  UseRescheduleAgentInspectionMutation,
  UseRescheduleLandlordInspectionMutation,
  UseRescheduleSeekerInspectionMutation,
  UseUpdateAgentInspectionFeeMutation,
  UseUpdateAgentVirtualDetailsMutation,
  UseUpdateLandlordInspectionFeeMutation,
  UseUpdateLandlordVirtualDetailsMutation,
} from '@/services/mutations'
import {
  UseGetAgentInspectionByIdQuery,
  UseGetAgentInspectionsQuery,
  UseGetLandlordInspectionByIdQuery,
  UseGetLandlordInspectionsQuery,
  UseGetSeekerInspectionByIdQuery,
  UseGetSeekerInspectionsQuery,
} from '@/services/queries'
import type { InspectionDto } from '@/services/types'
import { useAppSelector } from '@/store/hooks'
import type { InspectionStatus } from '@/types/domain'

function mapStatusToBadge(status: string): InspectionStatus {
  if (status === 'confirmed') return 'confirmed'
  if (status === 'rescheduled' || status === 'reschedule_requested') return 'rescheduled'
  if (status === 'completed') return 'completed'
  if (status === 'declined' || status === 'no_show') return 'declined'
  if (status === 'cancelled') return 'cancelled'
  return 'pending'
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Not set'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-NG', {
    timeZone: 'Africa/Lagos',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function InspectionsView() {
  const navigate = useNavigate()
  const user = useAppSelector((state) => state.auth.user)
  const role = user?.role ?? 'seeker'
  const isAgent = role === 'agent'
  const isLandlord = role === 'landlord'
  const isLister = isAgent || isLandlord

  const [activeTab, setActiveTab] = useState('all')
  const [detailTargetId, setDetailTargetId] = useState<string | null>(null)

  // Action modal states
  const [rescheduleTarget, setRescheduleTarget] = useState<InspectionDto | null>(null)
  const [rescheduleAt, setRescheduleAt] = useState('')
  const [rescheduleReason, setRescheduleReason] = useState('')

  const [reasonAction, setReasonAction] = useState<{
    type: 'cancel' | 'decline' | 'reject_reschedule'
    item: InspectionDto
  } | null>(null)
  const [reasonText, setReasonText] = useState('')

  const [virtualTarget, setVirtualTarget] = useState<InspectionDto | null>(null)
  const [meetingLink, setMeetingLink] = useState('')
  const [meetingPlatform, setMeetingPlatform] = useState('Google Meet')
  const [meetingInstructions, setMeetingInstructions] = useState('')

  const [feeTarget, setFeeTarget] = useState<InspectionDto | null>(null)
  const [feeAmount, setFeeAmount] = useState(0)
  const [feeStatus, setFeeStatus] = useState<'pending' | 'paid' | 'waived' | 'refunded'>('pending')
  const [feeNote, setFeeNote] = useState('')

  // Queries
  const { seekerInspectionsData, seekerInspectionsIsLoading } = UseGetSeekerInspectionsQuery(
    undefined,
    !isLister && Boolean(user),
  )
  const { agentInspectionsData, agentInspectionsIsLoading } = UseGetAgentInspectionsQuery(
    undefined,
    isAgent,
  )
  const { landlordInspectionsData, landlordInspectionsIsLoading } = UseGetLandlordInspectionsQuery(
    undefined,
    isLandlord,
  )

  const { seekerInspectionDetailData } = UseGetSeekerInspectionByIdQuery(
    detailTargetId ?? '',
    !isLister && Boolean(detailTargetId),
  )
  const { agentInspectionDetailData } = UseGetAgentInspectionByIdQuery(
    detailTargetId ?? '',
    isAgent && Boolean(detailTargetId),
  )
  const { landlordInspectionDetailData } = UseGetLandlordInspectionByIdQuery(
    detailTargetId ?? '',
    isLandlord && Boolean(detailTargetId),
  )

  const detailItem = isLandlord
    ? landlordInspectionDetailData?.data
    : isAgent
      ? agentInspectionDetailData?.data
      : seekerInspectionDetailData?.data

  // Mutations
  const rescheduleSeeker = UseRescheduleSeekerInspectionMutation()
  const acceptSeekerReschedule = UseAcceptSeekerRescheduleMutation()
  const rejectSeekerReschedule = UseRejectSeekerRescheduleMutation()
  const cancelSeeker = UseCancelSeekerInspectionMutation()

  const confirmAgent = UseConfirmAgentInspectionMutation()
  const declineAgent = UseDeclineAgentInspectionMutation()
  const rescheduleAgent = UseRescheduleAgentInspectionMutation()
  const acceptAgentReschedule = UseAcceptAgentRescheduleMutation()
  const rejectAgentReschedule = UseRejectAgentRescheduleMutation()
  const cancelAgent = UseCancelAgentInspectionMutation()
  const virtualAgent = UseUpdateAgentVirtualDetailsMutation()
  const completeAgent = UseCompleteAgentInspectionMutation()
  const noShowAgent = UseNoShowAgentInspectionMutation()
  const feeAgent = UseUpdateAgentInspectionFeeMutation()

  const confirmLandlord = UseConfirmLandlordInspectionMutation()
  const declineLandlord = UseDeclineLandlordInspectionMutation()
  const rescheduleLandlord = UseRescheduleLandlordInspectionMutation()
  const acceptLandlordReschedule = UseAcceptLandlordRescheduleMutation()
  const rejectLandlordReschedule = UseRejectLandlordRescheduleMutation()
  const cancelLandlord = UseCancelLandlordInspectionMutation()
  const virtualLandlord = UseUpdateLandlordVirtualDetailsMutation()
  const completeLandlord = UseCompleteLandlordInspectionMutation()
  const noShowLandlord = UseNoShowLandlordInspectionMutation()
  const feeLandlord = UseUpdateLandlordInspectionFeeMutation()

  const inspections: InspectionDto[] = useMemo(() => {
    if (isLandlord) return landlordInspectionsData?.data ?? []
    if (isAgent) return agentInspectionsData?.data ?? []
    return seekerInspectionsData?.data ?? []
  }, [isLandlord, isAgent, landlordInspectionsData, agentInspectionsData, seekerInspectionsData])

  const isLoading = isLandlord
    ? landlordInspectionsIsLoading
    : isAgent
      ? agentInspectionsIsLoading
      : seekerInspectionsIsLoading

  const filteredInspections = useMemo(() => {
    if (activeTab === 'all' || activeTab === 'settings') return inspections
    if (activeTab === 'rescheduled') {
      return inspections.filter(
        (i) => i.status === 'rescheduled' || i.status === 'reschedule_requested',
      )
    }
    return inspections.filter((i) => i.status === activeTab)
  }, [inspections, activeTab])

  const pendingCount = inspections.filter((i) => i.status === 'pending').length

  const handleConfirm = async (id: string) => {
    if (isLandlord) await confirmLandlord.mutateAsync(id)
    else await confirmAgent.mutateAsync(id)
  }

  const handleComplete = async (id: string) => {
    if (isLandlord) await completeLandlord.mutateAsync(id)
    else await completeAgent.mutateAsync(id)
  }

  const handleNoShow = async (id: string) => {
    if (isLandlord) await noShowLandlord.mutateAsync(id)
    else await noShowAgent.mutateAsync(id)
  }

  const handleAcceptReschedule = async (id: string) => {
    if (isLandlord) await acceptLandlordReschedule.mutateAsync(id)
    else if (isAgent) await acceptAgentReschedule.mutateAsync(id)
    else await acceptSeekerReschedule.mutateAsync(id)
  }

  const handleSubmitReschedule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rescheduleTarget || !rescheduleAt) return
    const payload = {
      scheduled_at: new Date(rescheduleAt).toISOString(),
      reason: rescheduleReason.trim() || undefined,
    }
    try {
      if (isLandlord) {
        await rescheduleLandlord.mutateAsync({ id: rescheduleTarget.id, payload })
      } else if (isAgent) {
        await rescheduleAgent.mutateAsync({ id: rescheduleTarget.id, payload })
      } else {
        await rescheduleSeeker.mutateAsync({ id: rescheduleTarget.id, payload })
      }
      setRescheduleTarget(null)
      setRescheduleAt('')
      setRescheduleReason('')
    } catch {
      // Handled by mutation toast
    }
  }

  const handleSubmitReasonAction = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reasonAction) return
    const { type, item } = reasonAction
    const payload = reasonText.trim() ? { reason: reasonText.trim() } : undefined
    try {
      if (type === 'decline') {
        if (isLandlord) await declineLandlord.mutateAsync({ id: item.id, payload })
        else await declineAgent.mutateAsync({ id: item.id, payload })
      } else if (type === 'reject_reschedule') {
        if (isLandlord) await rejectLandlordReschedule.mutateAsync({ id: item.id, payload })
        else if (isAgent) await rejectAgentReschedule.mutateAsync({ id: item.id, payload })
        else await rejectSeekerReschedule.mutateAsync({ id: item.id, payload })
      } else if (isLandlord) {
        await cancelLandlord.mutateAsync({ id: item.id, payload })
      } else if (isAgent) {
        await cancelAgent.mutateAsync({ id: item.id, payload })
      } else {
        await cancelSeeker.mutateAsync({ id: item.id, payload })
      }
      setReasonAction(null)
      setReasonText('')
    } catch {
      // Handled by mutation toast
    }
  }

  const handleSubmitVirtualDetails = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!virtualTarget || !meetingLink.trim()) return
    const payload = {
      meeting_link: meetingLink.trim(),
      meeting_platform: meetingPlatform.trim() || undefined,
      meeting_instructions: meetingInstructions.trim() || undefined,
    }
    try {
      if (isLandlord) await virtualLandlord.mutateAsync({ id: virtualTarget.id, payload })
      else await virtualAgent.mutateAsync({ id: virtualTarget.id, payload })
      setVirtualTarget(null)
    } catch {
      // Handled by mutation toast
    }
  }

  const handleSubmitFee = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!feeTarget) return
    const payload = {
      inspection_fee: feeAmount,
      fee_status: feeStatus,
      note: feeNote.trim() || undefined,
    }
    try {
      if (isLandlord) await feeLandlord.mutateAsync({ id: feeTarget.id, payload })
      else await feeAgent.mutateAsync({ id: feeTarget.id, payload })
      setFeeTarget(null)
    } catch {
      // Handled by mutation toast
    }
  }

  const tabItems = [
    { id: 'all', label: 'All requests', badge: inspections.length },
    { id: 'pending', label: 'Pending', badge: pendingCount },
    { id: 'confirmed', label: 'Confirmed' },
    { id: 'rescheduled', label: 'Rescheduled' },
    { id: 'completed', label: 'Completed' },
    ...(isLister ? [{ id: 'settings', label: 'Schedule & Settings' }] : []),
  ]

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Structured Inspection Booking"
        title="Property Inspections"
        subtitle={
          isLister
            ? 'Confirm, reschedule, or manage your inspection schedule and virtual tours.'
            : 'Track your physical visits, reschedule proposals, and live video inspection links.'
        }
      />

      <Tabs items={tabItems} activeId={activeTab} onChange={setActiveTab} />

      {activeTab === 'settings' && isLister ? (
        <InspectionSettingsPanel role={isLandlord ? 'landlord' : 'agent'} />
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : filteredInspections.length === 0 ? (
        <EmptyStateCard
          icon="calendar"
          title="No inspections found"
          description={
            isLister
              ? 'Inspection requests from verified seekers will appear here.'
              : 'Browse verified listings and book a physical or live video inspection.'
          }
          actionLabel={isLister ? 'Configure Schedule' : 'Browse listings'}
          onAction={() => (isLister ? setActiveTab('settings') : navigate({ to: '/' }))}
        />
      ) : (
        <div className="space-y-3">
          {filteredInspections.map((item) => {
            const mode = item.mode ?? item.inspection_type ?? 'physical'
            const thumb = item.listing?.images?.[0]
            const title = item.listing?.title ?? 'Property Inspection'
            const locationText = [item.listing?.area, typeof item.listing?.city === 'string' ? item.listing.city : item.listing?.city?.name]
              .filter(Boolean)
              .join(', ')
            const hasPendingReschedule =
              item.status === 'rescheduled' || item.status === 'reschedule_requested'
            const canAcceptReschedule =
              hasPendingReschedule &&
              ((isLister && item.reschedule_proposed_by === 'seeker') ||
                (!isLister && item.reschedule_proposed_by !== 'seeker'))

            return (
              <Card key={item.id} variant="outlined" padding="md" className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={title}
                        className="h-16 w-20 shrink-0 rounded-[var(--radius-sm)] object-cover bg-surface-muted"
                      />
                    ) : (
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-surface-muted text-ink-500">
                        <Icon name="home" size={20} />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={mapStatusToBadge(item.status)} />
                        <Badge
                          variant="default"
                          icon={mode === 'virtual' ? 'video' : 'location'}
                        >
                          {mode === 'virtual' ? 'Live Video Tour' : 'Physical Visit'}
                        </Badge>
                        {item.inspection_fee ? (
                          <Badge variant="default">
                            Fee: {formatNaira(item.inspection_fee)}
                            {item.fee_status ? ` (${item.fee_status})` : ''}
                          </Badge>
                        ) : null}
                      </div>

                      <h3 className="text-sm font-semibold text-ink-900 truncate">{title}</h3>
                      {locationText ? (
                        <p className="text-xs text-ink-500">{locationText}</p>
                      ) : null}

                      <p className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-700">
                        <Icon name="calendar" size={14} />
                        <span>{formatDateTime(item.scheduled_at)} (WAT)</span>
                        {isLister && item.seeker?.full_name ? (
                          <>
                            <span className="text-ink-300">·</span>
                            <span>
                              Seeker: {item.seeker.full_name}
                              {item.seeker.phone ? ` (${item.seeker.phone})` : ''}
                            </span>
                          </>
                        ) : null}
                        {!isLister && item.lister?.full_name ? (
                          <>
                            <span className="text-ink-300">·</span>
                            <span>With {item.lister.full_name}</span>
                          </>
                        ) : null}
                      </p>

                      {item.reschedule_proposed_at ? (
                        <p className="text-xs font-medium text-brand-600">
                          Proposed reschedule: {formatDateTime(item.reschedule_proposed_at)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon="eye"
                      onClick={() => setDetailTargetId(item.id)}
                    >
                      Details
                    </Button>

                    {isLister && item.status === 'pending' ? (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon="check"
                          onClick={() => handleConfirm(item.id)}
                        >
                          Confirm
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setReasonAction({ type: 'decline', item })
                            setReasonText('')
                          }}
                        >
                          Decline
                        </Button>
                      </>
                    ) : null}

                    {canAcceptReschedule ? (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon="check"
                          onClick={() => handleAcceptReschedule(item.id)}
                        >
                          Accept Reschedule
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setReasonAction({ type: 'reject_reschedule', item })
                            setReasonText('')
                          }}
                        >
                          Reject
                        </Button>
                      </>
                    ) : null}

                    {(item.status === 'pending' || item.status === 'confirmed') ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon="calendar"
                          onClick={() => {
                            setRescheduleTarget(item)
                            setRescheduleAt('')
                            setRescheduleReason('')
                          }}
                        >
                          Reschedule
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          onClick={() => {
                            setReasonAction({ type: 'cancel', item })
                            setReasonText('')
                          }}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : null}

                    {isLister && item.status === 'confirmed' ? (
                      <>
                        {mode === 'virtual' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon="video"
                            onClick={() => {
                              setVirtualTarget(item)
                              setMeetingLink(item.meeting_link ?? '')
                              setMeetingPlatform(item.meeting_platform ?? 'Google Meet')
                              setMeetingInstructions(item.meeting_instructions ?? '')
                            }}
                          >
                            Virtual Link
                          </Button>
                        ) : null}
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon="check"
                          onClick={() => handleComplete(item.id)}
                        >
                          Complete
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleNoShow(item.id)}
                        >
                          No-Show
                        </Button>
                      </>
                    ) : null}

                    {isLister ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setFeeTarget(item)
                          setFeeAmount(item.inspection_fee ?? 0)
                          setFeeStatus(
                            (item.fee_status as 'pending' | 'paid' | 'waived' | 'refunded') ??
                              'pending',
                          )
                          setFeeNote('')
                        }}
                      >
                        Fee
                      </Button>
                    ) : null}

                    {mode === 'virtual' && item.meeting_link && item.status === 'confirmed' ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon="video"
                        onClick={() => window.open(item.meeting_link ?? '', '_blank')}
                      >
                        Join Tour
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Inspection Detail & Timeline Modal */}
      <Modal
        open={Boolean(detailTargetId)}
        onClose={() => setDetailTargetId(null)}
        title="Inspection Details & Timeline"
        size="lg"
      >
        {detailItem ? (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-line bg-surface-muted/40 p-3">
              <div>
                <p className="font-bold text-sm text-ink-900">
                  {detailItem.listing?.title ?? 'Property Inspection'}
                </p>
                <p className="text-ink-500 mt-0.5">
                  Scheduled: {formatDateTime(detailItem.scheduled_at)} (WAT)
                </p>
              </div>
              <StatusBadge status={mapStatusToBadge(detailItem.status)} />
            </div>

            {detailItem.meeting_link ? (
              <div className="rounded-[var(--radius-sm)] border border-line p-3 space-y-1">
                <p className="font-semibold text-ink-900">
                  Virtual Tour ({detailItem.meeting_platform || 'Video Call'})
                </p>
                <a
                  href={detailItem.meeting_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-600 underline break-all"
                >
                  {detailItem.meeting_link}
                </a>
                {detailItem.meeting_instructions ? (
                  <p className="text-ink-600">{detailItem.meeting_instructions}</p>
                ) : null}
              </div>
            ) : null}

            {(detailItem.timeline ?? detailItem.events ?? []).length > 0 ? (
              <div className="space-y-2">
                <p className="font-bold uppercase tracking-wider text-ink-700">Activity Timeline</p>
                <div className="space-y-2 border-l-2 border-line pl-3">
                  {(detailItem.timeline ?? detailItem.events ?? []).map((ev, idx) => (
                    <div key={ev.id ?? idx} className="space-y-0.5">
                      <p className="font-semibold text-ink-900 capitalize">
                        {(ev.event || ev.status || 'Update').replace(/_/g, ' ')}
                        {ev.actor_role ? ` (${ev.actor_role})` : ''}
                      </p>
                      {ev.reason || ev.note ? (
                        <p className="text-ink-600">{ev.reason || ev.note}</p>
                      ) : null}
                      {ev.created_at ? (
                        <p className="text-[11px] text-ink-500">{formatDateTime(ev.created_at)}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-ink-500">No timeline events recorded yet.</p>
            )}
          </div>
        ) : (
          <Skeleton className="h-32 w-full" />
        )}
      </Modal>

      {/* Propose Reschedule Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Propose Reschedule"
        description="Suggest a new date and time for this inspection."
        size="sm"
      >
        <form onSubmit={handleSubmitReschedule} className="space-y-4">
          <FormField label="New Date & Time" required>
            {({ id }) => (
              <Input
                id={id}
                type="datetime-local"
                value={rescheduleAt}
                onChange={(e) => setRescheduleAt(e.target.value)}
                required
              />
            )}
          </FormField>
          <FormField label="Reason (optional)">
            {({ id }) => (
              <Input
                id={id}
                placeholder="e.g. Available from 2:00 PM instead"
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRescheduleTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={
                rescheduleSeeker.isPending ||
                rescheduleAgent.isPending ||
                rescheduleLandlord.isPending
              }
            >
              Send Proposal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reason Modal (Cancel / Decline / Reject Reschedule) */}
      <Modal
        open={Boolean(reasonAction)}
        onClose={() => setReasonAction(null)}
        title={
          reasonAction?.type === 'decline'
            ? 'Decline Inspection'
            : reasonAction?.type === 'reject_reschedule'
              ? 'Reject Reschedule'
              : 'Cancel Inspection'
        }
        size="sm"
      >
        <form onSubmit={handleSubmitReasonAction} className="space-y-4">
          <FormField label="Reason (optional)">
            {({ id }) => (
              <Input
                id={id}
                placeholder="Provide a brief reason"
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReasonAction(null)}>
              Back
            </Button>
            <Button
              type="submit"
              variant="destructive"
              loading={
                cancelSeeker.isPending ||
                cancelAgent.isPending ||
                cancelLandlord.isPending ||
                declineAgent.isPending ||
                declineLandlord.isPending ||
                rejectSeekerReschedule.isPending ||
                rejectAgentReschedule.isPending ||
                rejectLandlordReschedule.isPending
              }
            >
              Confirm
            </Button>
          </div>
        </form>
      </Modal>

      {/* Virtual Meeting Details Modal */}
      <Modal
        open={Boolean(virtualTarget)}
        onClose={() => setVirtualTarget(null)}
        title="Virtual Inspection Details"
        description="Provide the video call link for this virtual property tour."
        size="sm"
      >
        <form onSubmit={handleSubmitVirtualDetails} className="space-y-4">
          <FormField label="Meeting Link" required>
            {({ id }) => (
              <Input
                id={id}
                type="url"
                placeholder="https://meet.google.com/..."
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                required
              />
            )}
          </FormField>
          <FormField label="Platform">
            {({ id }) => (
              <Input
                id={id}
                placeholder="Google Meet / Zoom / WhatsApp Video"
                value={meetingPlatform}
                onChange={(e) => setMeetingPlatform(e.target.value)}
              />
            )}
          </FormField>
          <FormField label="Instructions (optional)">
            {({ id }) => (
              <Input
                id={id}
                placeholder="Join 5 minutes before scheduled time"
                value={meetingInstructions}
                onChange={(e) => setMeetingInstructions(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setVirtualTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={virtualAgent.isPending || virtualLandlord.isPending}
            >
              Save Virtual Link
            </Button>
          </div>
        </form>
      </Modal>

      {/* Inspection Fee Audit Modal */}
      <Modal
        open={Boolean(feeTarget)}
        onClose={() => setFeeTarget(null)}
        title="Update Inspection Fee"
        size="sm"
      >
        <form onSubmit={handleSubmitFee} className="space-y-4">
          <FormField label="Inspection Fee (₦)">
            {({ id }) => (
              <CurrencyInput id={id} value={feeAmount} onValueChange={setFeeAmount} />
            )}
          </FormField>
          <FormField label="Fee Status">
            {({ id }) => (
              <Select
                id={id}
                value={feeStatus}
                onChange={(e) =>
                  setFeeStatus(e.target.value as 'pending' | 'paid' | 'waived' | 'refunded')
                }
                options={[
                  { value: 'pending', label: 'Pending' },
                  { value: 'paid', label: 'Paid' },
                  { value: 'waived', label: 'Waived' },
                  { value: 'refunded', label: 'Refunded' },
                ]}
              />
            )}
          </FormField>
          <FormField label="Note (optional)">
            {({ id }) => (
              <Input
                id={id}
                placeholder="e.g. Waived for direct tenant"
                value={feeNote}
                onChange={(e) => setFeeNote(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setFeeTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={feeAgent.isPending || feeLandlord.isPending}
            >
              Update Fee
            </Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  )
}
