import { useQuery } from '@tanstack/react-query'
import { inquiriesMessagingService } from '../index'
import { useOruviaAppSelector } from '../../Redux/store'
import type { InquiriesQueryParams, InquiryDetailQueryParams } from '../types'

export const QUERY_KEYS = {
  GET_SEEKER_INQUIRIES: 'getSeekerInquiries',
  GET_SEEKER_INQUIRY_UNREAD_COUNT: 'getSeekerInquiryUnreadCount',
  GET_SEEKER_INQUIRY_BY_ID: 'getSeekerInquiryById',
  GET_AGENT_INQUIRIES: 'getAgentInquiries',
  GET_AGENT_INQUIRY_UNREAD_COUNT: 'getAgentInquiryUnreadCount',
  GET_AGENT_INQUIRY_BY_ID: 'getAgentInquiryById',
  GET_LANDLORD_INQUIRIES: 'getLandlordInquiries',
  GET_LANDLORD_INQUIRY_UNREAD_COUNT: 'getLandlordInquiryUnreadCount',
  GET_LANDLORD_INQUIRY_BY_ID: 'getLandlordInquiryById',
} as const

// ── Seeker Inquiry Queries ───────────────────────────────────────────────────

export const UseGetSeekerInquiriesQuery = (
  params?: InquiriesQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerInquiriesData,
    isLoading: seekerInquiriesIsLoading,
    refetch: refetchSeekerInquiries,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_INQUIRIES, params],
    queryFn: async () => await inquiriesMessagingService.getSeekerInquiriesService(params),
    enabled: !!token && enabled,
  })

  return {
    seekerInquiriesData,
    seekerInquiriesIsLoading,
    refetchSeekerInquiries,
  }
}

export const UseGetSeekerInquiryUnreadCountQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const { data: seekerInquiryUnreadCountData, refetch: refetchSeekerInquiryUnreadCount } = useQuery(
    {
      queryKey: [QUERY_KEYS.GET_SEEKER_INQUIRY_UNREAD_COUNT],
      queryFn: async () => await inquiriesMessagingService.getSeekerInquiryUnreadCountService(),
      enabled: !!token && enabled,
    },
  )

  return {
    seekerInquiryUnreadCountData,
    refetchSeekerInquiryUnreadCount,
  }
}

export const UseGetSeekerInquiryByIdQuery = (
  id: string,
  params?: InquiryDetailQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerInquiryDetailData,
    isLoading: seekerInquiryDetailIsLoading,
    refetch: refetchSeekerInquiryDetail,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_INQUIRY_BY_ID, id, params],
    queryFn: async () => await inquiriesMessagingService.getSeekerInquiryByIdService(id, params),
    enabled: !!token && Boolean(id) && enabled,
  })

  return {
    seekerInquiryDetailData,
    seekerInquiryDetailIsLoading,
    refetchSeekerInquiryDetail,
  }
}

// ── Agent Inquiry Queries ────────────────────────────────────────────────────

export const UseGetAgentInquiriesQuery = (
  params?: InquiriesQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentInquiriesData,
    isLoading: agentInquiriesIsLoading,
    refetch: refetchAgentInquiries,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INQUIRIES, params],
    queryFn: async () => await inquiriesMessagingService.getAgentInquiriesService(params),
    enabled: !!token && enabled,
  })

  return {
    agentInquiriesData,
    agentInquiriesIsLoading,
    refetchAgentInquiries,
  }
}

export const UseGetAgentInquiryUnreadCountQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const { data: agentInquiryUnreadCountData, refetch: refetchAgentInquiryUnreadCount } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INQUIRY_UNREAD_COUNT],
    queryFn: async () => await inquiriesMessagingService.getAgentInquiryUnreadCountService(),
    enabled: !!token && enabled,
  })

  return {
    agentInquiryUnreadCountData,
    refetchAgentInquiryUnreadCount,
  }
}

export const UseGetAgentInquiryByIdQuery = (
  id: string,
  params?: InquiryDetailQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentInquiryDetailData,
    isLoading: agentInquiryDetailIsLoading,
    refetch: refetchAgentInquiryDetail,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INQUIRY_BY_ID, id, params],
    queryFn: async () => await inquiriesMessagingService.getAgentInquiryByIdService(id, params),
    enabled: !!token && Boolean(id) && enabled,
  })

  return {
    agentInquiryDetailData,
    agentInquiryDetailIsLoading,
    refetchAgentInquiryDetail,
  }
}

// ── Landlord Inquiry Queries ─────────────────────────────────────────────────

export const UseGetLandlordInquiriesQuery = (
  params?: InquiriesQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordInquiriesData,
    isLoading: landlordInquiriesIsLoading,
    refetch: refetchLandlordInquiries,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_INQUIRIES, params],
    queryFn: async () => await inquiriesMessagingService.getLandlordInquiriesService(params),
    enabled: !!token && enabled,
  })

  return {
    landlordInquiriesData,
    landlordInquiriesIsLoading,
    refetchLandlordInquiries,
  }
}

export const UseGetLandlordInquiryUnreadCountQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const { data: landlordInquiryUnreadCountData, refetch: refetchLandlordInquiryUnreadCount } =
    useQuery({
      queryKey: [QUERY_KEYS.GET_LANDLORD_INQUIRY_UNREAD_COUNT],
      queryFn: async () => await inquiriesMessagingService.getLandlordInquiryUnreadCountService(),
      enabled: !!token && enabled,
    })

  return {
    landlordInquiryUnreadCountData,
    refetchLandlordInquiryUnreadCount,
  }
}

export const UseGetLandlordInquiryByIdQuery = (
  id: string,
  params?: InquiryDetailQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordInquiryDetailData,
    isLoading: landlordInquiryDetailIsLoading,
    refetch: refetchLandlordInquiryDetail,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_INQUIRY_BY_ID, id, params],
    queryFn: async () =>
      await inquiriesMessagingService.getLandlordInquiryByIdService(id, params),
    enabled: !!token && Boolean(id) && enabled,
  })

  return {
    landlordInquiryDetailData,
    landlordInquiryDetailIsLoading,
    refetchLandlordInquiryDetail,
  }
}
