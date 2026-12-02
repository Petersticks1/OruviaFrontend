import { useMemo, useState } from 'react'
import { Card } from '@/components/cards/Card'
import { SectionCard } from '@/components/cards/SectionCard'
import { FormField } from '@/components/shared/FormField'
import { RatingSummary } from '@/components/shared/RatingSummary'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Rating } from '@/components/ui/Rating'
import { Skeleton } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { formatRelativeDate } from '@/lib/formatters'
import {
  UseCreateSeekerReviewMutation,
  UseDeleteSeekerReviewMutation,
  UseUpdateSeekerReviewMutation,
} from '@/services/mutations'
import { UseGetListingReviewsQuery } from '@/services/queries'
import type { ReviewDto, ReviewsListResponseDto } from '@/services/types'
import { useAppSelector } from '@/store/hooks'

export interface ListingReviewsSectionProps {
  listingId: string
  fallbackRating?: number
  fallbackCount?: number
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

export function ListingReviewsSection({
  listingId,
  fallbackRating = 0,
  fallbackCount = 0,
}: ListingReviewsSectionProps) {
  const user = useAppSelector((state) => state.auth.user)
  const isSeeker = user?.role === 'seeker'

  const { listingReviewsData, listingReviewsIsLoading } = UseGetListingReviewsQuery(listingId)
  const createReview = UseCreateSeekerReviewMutation()
  const updateReview = UseUpdateSeekerReviewMutation()
  const deleteReview = UseDeleteSeekerReviewMutation()

  const { items, average, total } = useMemo(
    () => normalizeReviews(listingReviewsData?.data),
    [listingReviewsData],
  )

  const displayAverage = total > 0 ? average : fallbackRating
  const displayTotal = total > 0 ? total : fallbackCount

  const [modalOpen, setModalOpen] = useState(false)
  const [editingReview, setEditingReview] = useState<ReviewDto | null>(null)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')

  const openCreateModal = () => {
    setEditingReview(null)
    setRating(5)
    setTitle('')
    setComment('')
    setModalOpen(true)
  }

  const openEditModal = (review: ReviewDto) => {
    setEditingReview(review)
    setRating(review.rating)
    setTitle(review.title ?? '')
    setComment(review.comment)
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    try {
      if (editingReview) {
        await updateReview.mutateAsync({
          id: editingReview.id,
          payload: {
            rating,
            title: title.trim() || undefined,
            comment: comment.trim(),
          },
        })
      } else {
        await createReview.mutateAsync({
          listing_id: listingId,
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
        })
      }
      setModalOpen(false)
    } catch {
      // Handled by mutation toast
    }
  }

  return (
    <SectionCard
      title="Property Reviews & Ratings"
      subtitle="Verified feedback from seekers who inspected this property."
      action={
        <div className="flex flex-wrap items-center gap-3">
          {displayTotal > 0 ? (
            <RatingSummary rating={displayAverage} reviewCount={displayTotal} />
          ) : null}
          {isSeeker ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon="star"
              onClick={openCreateModal}
            >
              Write a Review
            </Button>
          ) : null}
        </div>
      }
    >
      {listingReviewsIsLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink-500">
          No reviews yet for this property.
          {isSeeker ? ' Be the first to share your inspection experience.' : ''}
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((review) => {
            const reviewerName =
              review.seeker?.full_name || review.reviewer?.full_name || 'Verified Seeker'
            const reviewerAvatar =
              review.seeker?.avatar_url ?? review.reviewer?.avatar_url ?? undefined
            const ownerId = review.seeker_id ?? review.seeker?.id ?? review.reviewer?.id
            const isOwnReview = Boolean(user && ownerId && user.id === ownerId)
            const replyText = extractReplyText(review)

            return (
              <Card key={review.id} variant="outlined" padding="md" className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar name={reviewerName} src={reviewerAvatar} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-ink-900">{reviewerName}</p>
                      <p className="text-xs text-ink-500">
                        {formatRelativeDate(review.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Rating value={review.rating} size={14} />
                    {isOwnReview ? (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(review)}
                          aria-label="Edit review"
                        >
                          <Icon name="edit" size={14} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            void deleteReview.mutateAsync(review.id)
                          }}
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                          aria-label="Delete review"
                        >
                          <Icon name="trash" size={14} />
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>

                {review.title ? (
                  <p className="text-sm font-semibold text-ink-900">{review.title}</p>
                ) : null}
                <p className="text-sm leading-relaxed text-ink-700">{review.comment}</p>

                {replyText ? (
                  <div className="rounded-[var(--radius-sm)] border border-line bg-surface-muted/50 p-3 text-xs space-y-1">
                    <p className="font-semibold text-ink-900">Response from Lister</p>
                    <p className="text-ink-700">{replyText}</p>
                  </div>
                ) : null}
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingReview ? 'Edit Your Review' : 'Write a Property Review'}
        description="Share honest feedback about the property condition and lister transparency."
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-ink-900 mb-1.5">Your Rating</p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                  aria-label={`Rate ${star} stars`}
                >
                  <Icon
                    name="star"
                    size={22}
                    className={star <= rating ? 'text-star' : 'text-ink-300'}
                  />
                </button>
              ))}
            </div>
          </div>

          <FormField label="Headline (optional)">
            {({ id }) => (
              <Input
                id={id}
                placeholder="e.g. Clean apartment & accurate photos"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            )}
          </FormField>

          <FormField label="Your Review" required>
            {({ id }) => (
              <Textarea
                id={id}
                placeholder="Describe your experience inspecting or renting this property..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              />
            )}
          </FormField>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={createReview.isPending || updateReview.isPending}
            >
              {editingReview ? 'Save Review' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </Modal>
    </SectionCard>
  )
}
