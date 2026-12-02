import { useMutation, useQueryClient } from '@tanstack/react-query'
import { reviewsService } from '../index'
import { QUERY_KEYS as REVIEW_QUERY_KEYS } from '../queries/reviews'
import type {
  CreateSeekerReviewPayload,
  ReplyReviewPayload,
  UpdateSeekerReviewPayload,
} from '../types'
import { getApiErrorMessage } from '../utils'
import { showOruviaToast } from '../../utils/toast'

// ── Seeker Review Mutations ──────────────────────────────────────────────────

export const UseCreateSeekerReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateSeekerReviewPayload) =>
      await reviewsService.createSeekerReviewService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Review submitted!')
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTING_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTER_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_SEEKER_REVIEWS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to submit review.'))
    },
  })
}

export const UseUpdateSeekerReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateSeekerReviewPayload }) =>
      await reviewsService.updateSeekerReviewService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Review updated!')
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTING_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTER_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_SEEKER_REVIEWS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update review.'))
    },
  })
}

export const UseDeleteSeekerReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await reviewsService.deleteSeekerReviewService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Review deleted.')
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTING_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTER_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_SEEKER_REVIEWS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to delete review.'))
    },
  })
}

// ── Agent Review Mutations ───────────────────────────────────────────────────

export const UseReplyAgentReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: ReplyReviewPayload }) =>
      await reviewsService.replyAgentReviewService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Reply posted!')
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_AGENT_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTING_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTER_REVIEWS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to post reply.'))
    },
  })
}

export const UseDeleteAgentReviewReplyMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await reviewsService.deleteAgentReviewReplyService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Reply removed.')
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_AGENT_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTING_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTER_REVIEWS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to delete reply.'))
    },
  })
}

// ── Landlord Review Mutations ────────────────────────────────────────────────

export const UseReplyLandlordReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: ReplyReviewPayload }) =>
      await reviewsService.replyLandlordReviewService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Reply posted!')
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LANDLORD_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTING_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTER_REVIEWS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to post reply.'))
    },
  })
}

export const UseDeleteLandlordReviewReplyMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await reviewsService.deleteLandlordReviewReplyService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Reply removed.')
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LANDLORD_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTING_REVIEWS] })
      void queryClient.invalidateQueries({ queryKey: [REVIEW_QUERY_KEYS.GET_LISTER_REVIEWS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to delete reply.'))
    },
  })
}
