import { useMemo, useState } from 'react'
import { Card } from '@/components/cards/Card'
import { SectionCard } from '@/components/cards/SectionCard'
import { RatingSummary } from '@/components/shared/RatingSummary'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Rating } from '@/components/ui/Rating'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatRelativeDate } from '@/lib/formatters'
import {
  UseDeleteAgentReviewReplyMutation,
  UseDeleteLandlordReviewReplyMutation,
  UseDeleteSeekerReviewMutation,
  UseReplyAgentReviewMutation,
  UseReplyLandlordReviewMutation,
} from '@/services/mutations'
import {
  UseGetAgentReportsQuery,
  UseGetAgentReviewsQuery,
  UseGetLandlordReportsQuery,
  UseGetLandlordReviewsQuery,
  UseGetListerReviewsQuery,
  UseGetSeekerReportsQuery,
  UseGetSeekerReviewsQuery,
} from '@/services/queries'
import type { ReviewDto, ReviewsListResponseDto } from '@/services/types'
import type { UserRole } from '@/types/domain'

export interface ProfileReviewsAndReportsProps {
  profileId: string
  profileRole: UserRole
  isOwnProfile: boolean
}

function normalizeReviews(raw: unknown): {
  items: ReviewDto[]
  average: number
  total: number
} {
  if (Array.isArray(raw)) {
    const items = raw as ReviewDto[]
    const avg =
      items.length > 0 ? items.reduce((sum, r) => sum + r.rating, 0) / items.length : 0
    return { items, average: avg, total: items.length }
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as ReviewsListResponseDto
    const items = obj.reviews ?? obj.items ?? []
    const summary = obj.summary ?? obj.rating_summary
    const total = summary?.total_reviews ?? summary?.total ?? obj.total_reviews ?? items.length
    const average =
      summary?.average_rating ??
      summary?.average ??
      obj.average_rating ??
      (items.length > 0 ? items.reduce((sum, r) => sum + r.rating, 0) / items.length : 0)
    return { items, average, total }
  }
  return { items: [], average: 0, total: 0 }
}

function extractReplyText(review: ReviewDto): string | null {
  if (typeof review.lister_reply === 'string' && review.lister_reply.trim()) {
    return review.lister_reply
  }
  if (typeof review.reply === 'string' && review.reply.trim()) {
    return review.reply
  }
  if (review.reply && typeof review.reply === 'object') {
    return review.reply.reply || review.reply.comment || review.reply.text || null
  }
  return null
}

export function ProfileReviewsAndReports({
  profileId,
  profileRole,
  isOwnProfile,
}: ProfileReviewsAndReportsProps) {
  const isAgent = profileRole === 'agent'
  const isLandlord = profileRole === 'landlord'
  const isSeeker = profileRole === 'seeker'

  // Public lister reviews when viewing an agent or landlord profile
  const { listerReviewsData, listerReviewsIsLoading } = UseGetListerReviewsQuery(
    profileRole,
    profileId,
    undefined,
    !isOwnProfile && !isSeeker && Boolean(profileId),
  )

  // Own profile review inbox
  const { seekerReviewsData, seekerReviewsIsLoading } = UseGetSeekerReviewsQuery(
    undefined,
    isOwnProfile && isSeeker,
  )
  const { agentReviewsData, agentReviewsIsLoading } = UseGetAgentReviewsQuery(
    undefined,
    isOwnProfile && isAgent,
  )
  const { landlordReviewsData, landlordReviewsIsLoading } = UseGetLandlordReviewsQuery(
    undefined,
    isOwnProfile && isLandlord,
  )

  // Own profile reports
  const { seekerReportsData, seekerReportsIsLoading } = UseGetSeekerReportsQuery(
    undefined,
    isOwnProfile && isSeeker,
  )
  const { agentReportsData, agentReportsIsLoading } = UseGetAgentReportsQuery(
    undefined,
    isOwnProfile && isAgent,
  )
  const { landlordReportsData, landlordReportsIsLoading } = UseGetLandlordReportsQuery(
    undefined,
    isOwnProfile && isLandlord,
  )

  const deleteSeekerReview = UseDeleteSeekerReviewMutation()
  const replyAgentReview = UseReplyAgentReviewMutation()
  const deleteAgentReply = UseDeleteAgentReviewReplyMutation()
  const replyLandlordReview = UseReplyLandlordReviewMutation()
  const deleteLandlordReply = UseDeleteLandlordReviewReplyMutation()

  const [replyTarget, setReplyTarget] = useState<ReviewDto | null>(null)
  const [replyText, setReplyText] = useState('')

  const rawReviews = isOwnProfile
    ? isLandlord
      ? landlordReviewsData?.data
      : isAgent
        ? agentReviewsData?.data
        : seekerReviewsData?.data
    : listerReviewsData?.data

  const { items: reviews, average, total } = useMemo(
    () => normalizeReviews(rawReviews),
    [rawReviews],
  )

  const reviewsLoading = isOwnProfile
    ? isLandlord
      ? landlordReviewsIsLoading
      : isAgent
        ? agentReviewsIsLoading
        : seekerReviewsIsLoading
    : listerReviewsIsLoading

  const reports = useMemo(() => {
    if (!isOwnProfile) return []
    if (isLandlord) return landlordReportsData?.data ?? []
    if (isAgent) return agentReportsData?.data ?? []
    return seekerReportsData?.data ?? []
  }, [isOwnProfile, isLandlord, isAgent, landlordReportsData, agentReportsData, seekerReportsData])

  const reportsLoading = isLandlord
    ? landlordReportsIsLoading
    : isAgent
      ? agentReportsIsLoading
      : seekerReportsIsLoading

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyTarget || !replyText.trim()) return
    try {
      if (isLandlord) {
        await replyLandlordReview.mutateAsync({
          id: replyTarget.id,
          payload: { reply: replyText.trim() },
        })
      } else {
        await replyAgentReview.mutateAsync({
          id: replyTarget.id,
          payload: { reply: replyText.trim() },
        })
      }
      setReplyTarget(null)
      setReplyText('')
    } catch {
      // Handled by mutation toast
    }
  }

  const handleDeleteReply = async (reviewId: string) => {
    try {
      if (isLandlord) await deleteLandlordReply.mutateAsync(reviewId)
      else await deleteAgentReply.mutateAsync(reviewId)
    } catch {
      // Handled by mutation toast
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {(isOwnProfile || !isSeeker) ? (
        <SectionCard
          collapsibleOnMobile
          defaultOpenOnMobile={!isOwnProfile}
          title={
            isOwnProfile
              ? isSeeker
                ? 'My Submitted Reviews'
                : 'Client Reviews Inbox'
              : 'Verified Client Reviews'
          }
          subtitle={
            isOwnProfile && !isSeeker
              ? 'View feedback from seekers and reply publicly to build trust.'
              : undefined
          }
          action={
            total > 0 ? <RatingSummary rating={average} reviewCount={total} /> : undefined
          }
        >
          {reviewsLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : reviews.length === 0 ? (
            <p className="text-sm text-ink-500">No reviews recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => {
                const reviewerName =
                  review.seeker?.full_name || review.reviewer?.full_name || 'Verified Seeker'
                const existingReply = extractReplyText(review)

                return (
                  <Card key={review.id} variant="outlined" padding="md" className="space-y-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          name={reviewerName}
                          src={review.seeker?.avatar_url ?? review.reviewer?.avatar_url ?? undefined}
                          size="xs"
                        />
                        <div>
                          <p className="text-xs font-semibold text-ink-900">{reviewerName}</p>
                          <p className="text-[11px] text-ink-500">
                            {review.listing?.title ? `${review.listing.title} · ` : ''}
                            {formatRelativeDate(review.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Rating value={review.rating} size={13} />
                        {isOwnProfile && isSeeker ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              void deleteSeekerReview.mutateAsync(review.id)
                            }}
                            className="text-danger hover:bg-danger/10 hover:text-danger"
                          >
                            <Icon name="trash" size={14} />
                          </Button>
                        ) : null}
                        {isOwnProfile && !isSeeker && !existingReply ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReplyTarget(review)
                              setReplyText('')
                            }}
                          >
                            Reply
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-ink-700">{review.comment}</p>

                    {existingReply ? (
                      <div className="flex items-start justify-between gap-2 rounded-[var(--radius-sm)] border border-line bg-surface-muted/50 p-2.5 text-xs">
                        <div>
                          <p className="font-semibold text-ink-900">Your Reply</p>
                          <p className="text-ink-700 mt-0.5">{existingReply}</p>
                        </div>
                        {isOwnProfile && !isSeeker ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteReply(review.id)}
                            className="text-danger hover:bg-danger/10 hover:text-danger shrink-0"
                            aria-label="Delete reply"
                          >
                            <Icon name="trash" size={13} />
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </Card>
                )
              })}
            </div>
          )}
        </SectionCard>
      ) : null}

      {isOwnProfile ? (
        <SectionCard
          collapsibleOnMobile
          title="Submitted Trust & Safety Reports"
          subtitle="Track moderation status for listings or accounts you have flagged."
        >
          {reportsLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : reports.length === 0 ? (
            <p className="text-sm text-ink-500">You have not submitted any reports.</p>
          ) : (
            <div className="space-y-2.5">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-line p-3 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-semibold text-ink-900 capitalize">
                      {report.reason.replace(/_/g, ' ')}
                    </p>
                    <p className="text-ink-500">
                      Target: {report.target_type} ({report.target_title || report.target_id}) ·{' '}
                      {formatRelativeDate(report.created_at)}
                    </p>
                    {report.description ? (
                      <p className="text-ink-600">{report.description}</p>
                    ) : null}
                  </div>
                  <StatusBadge
                    status={report.status === 'resolved' ? 'approved' : 'pending_review'}
                  />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      ) : null}

      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title="Reply to Client Review"
        size="sm"
      >
        <form onSubmit={handleSubmitReply} className="space-y-4">
          <Input
            placeholder="Thank you for your feedback..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReplyTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={replyAgentReview.isPending || replyLandlordReview.isPending}
            >
              Post Reply
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
