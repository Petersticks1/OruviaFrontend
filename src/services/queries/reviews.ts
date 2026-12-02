import { useQuery } from '@tanstack/react-query'
import { reviewsService } from '../index'
import { useOruviaAppSelector } from '../../Redux/store'
import type { ReviewsQueryParams } from '../types'

export const QUERY_KEYS = {
  GET_LISTING_REVIEWS: 'getListingReviews',
  GET_LISTER_REVIEWS: 'getListerReviews',
  GET_SEEKER_REVIEWS: 'getSeekerReviews',
  GET_AGENT_REVIEWS: 'getAgentReviews',
  GET_LANDLORD_REVIEWS: 'getLandlordReviews',
} as const

// ── Public Review Queries ────────────────────────────────────────────────────

export const UseGetListingReviewsQuery = (
  listingId: string,
  params?: ReviewsQueryParams,
  enabled: boolean = true,
) => {
  const {
    data: listingReviewsData,
    isLoading: listingReviewsIsLoading,
    refetch: refetchListingReviews,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LISTING_REVIEWS, listingId, params],
    queryFn: async () => await reviewsService.getListingReviewsService(listingId, params),
    enabled: Boolean(listingId) && enabled,
  })

  return {
    listingReviewsData,
    listingReviewsIsLoading,
    refetchListingReviews,
  }
}

export const UseGetListerReviewsQuery = (
  listerType: string,
  listerId: string,
  params?: ReviewsQueryParams,
  enabled: boolean = true,
) => {
  const {
    data: listerReviewsData,
    isLoading: listerReviewsIsLoading,
    refetch: refetchListerReviews,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LISTER_REVIEWS, listerType, listerId, params],
    queryFn: async () =>
      await reviewsService.getListerReviewsService(listerType, listerId, params),
    enabled: Boolean(listerType) && Boolean(listerId) && enabled,
  })

  return {
    listerReviewsData,
    listerReviewsIsLoading,
    refetchListerReviews,
  }
}

// ── Seeker Review Queries ────────────────────────────────────────────────────

export const UseGetSeekerReviewsQuery = (
  params?: ReviewsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerReviewsData,
    isLoading: seekerReviewsIsLoading,
    refetch: refetchSeekerReviews,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_REVIEWS, params],
    queryFn: async () => await reviewsService.getSeekerReviewsService(params),
    enabled: !!token && enabled,
  })

  return {
    seekerReviewsData,
    seekerReviewsIsLoading,
    refetchSeekerReviews,
  }
}

// ── Agent Review Queries ─────────────────────────────────────────────────────

export const UseGetAgentReviewsQuery = (
  params?: ReviewsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentReviewsData,
    isLoading: agentReviewsIsLoading,
    refetch: refetchAgentReviews,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_REVIEWS, params],
    queryFn: async () => await reviewsService.getAgentReviewsService(params),
    enabled: !!token && enabled,
  })

  return {
    agentReviewsData,
    agentReviewsIsLoading,
    refetchAgentReviews,
  }
}

// ── Landlord Review Queries ──────────────────────────────────────────────────

export const UseGetLandlordReviewsQuery = (
  params?: ReviewsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordReviewsData,
    isLoading: landlordReviewsIsLoading,
    refetch: refetchLandlordReviews,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_REVIEWS, params],
    queryFn: async () => await reviewsService.getLandlordReviewsService(params),
    enabled: !!token && enabled,
  })

  return {
    landlordReviewsData,
    landlordReviewsIsLoading,
    refetchLandlordReviews,
  }
}
