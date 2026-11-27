import { useQuery } from '@tanstack/react-query'
import { inspectionsService } from '../index'
import { useOruviaAppSelector } from '../../Redux/store'
import type { InspectionsQueryParams, ListingInspectionSlotsParams } from '../types'

export const QUERY_KEYS = {
  GET_LISTING_INSPECTION_SLOTS: 'getListingInspectionSlots',
  GET_SEEKER_INSPECTIONS: 'getSeekerInspections',
  GET_SEEKER_INSPECTION_BY_ID: 'getSeekerInspectionById',
  GET_AGENT_INSPECTION_SETTINGS: 'getAgentInspectionSettings',
  GET_AGENT_INSPECTION_AVAILABILITY: 'getAgentInspectionAvailability',
  GET_AGENT_INSPECTION_BLOCKED_DATES: 'getAgentInspectionBlockedDates',
  GET_AGENT_INSPECTIONS: 'getAgentInspections',
  GET_AGENT_INSPECTION_BY_ID: 'getAgentInspectionById',
  GET_LANDLORD_INSPECTION_SETTINGS: 'getLandlordInspectionSettings',
  GET_LANDLORD_INSPECTION_AVAILABILITY: 'getLandlordInspectionAvailability',
  GET_LANDLORD_INSPECTION_BLOCKED_DATES: 'getLandlordInspectionBlockedDates',
  GET_LANDLORD_INSPECTIONS: 'getLandlordInspections',
  GET_LANDLORD_INSPECTION_BY_ID: 'getLandlordInspectionById',
} as const

// ── Public Listing Inspection Slots ──────────────────────────────────────────

export const UseGetListingInspectionSlotsQuery = (
  idOrSlug: string,
  params?: ListingInspectionSlotsParams,
  enabled: boolean = true,
) => {
  const {
    data: listingInspectionSlotsData,
    isLoading: listingInspectionSlotsIsLoading,
    isFetching: listingInspectionSlotsIsFetching,
    isError: listingInspectionSlotsIsError,
    refetch: refetchListingInspectionSlots,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LISTING_INSPECTION_SLOTS, idOrSlug, params],
    queryFn: async () =>
      await inspectionsService.getListingInspectionSlotsService(idOrSlug, params),
    enabled: Boolean(idOrSlug) && enabled,
  })

  return {
    listingInspectionSlotsData,
    listingInspectionSlotsIsLoading,
    listingInspectionSlotsIsFetching,
    listingInspectionSlotsIsError,
    refetchListingInspectionSlots,
  }
}

// ── Seeker Inspection Queries ────────────────────────────────────────────────

export const UseGetSeekerInspectionsQuery = (
  params?: InspectionsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerInspectionsData,
    isLoading: seekerInspectionsIsLoading,
    isFetching: seekerInspectionsIsFetching,
    isError: seekerInspectionsIsError,
    refetch: refetchSeekerInspections,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_INSPECTIONS, params],
    queryFn: async () => await inspectionsService.getSeekerInspectionsService(params),
    enabled: !!token && enabled,
  })

  return {
    seekerInspectionsData,
    seekerInspectionsIsLoading,
    seekerInspectionsIsFetching,
    seekerInspectionsIsError,
    refetchSeekerInspections,
  }
}

export const UseGetSeekerInspectionByIdQuery = (id: string, enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerInspectionDetailData,
    isLoading: seekerInspectionDetailIsLoading,
    isError: seekerInspectionDetailIsError,
    refetch: refetchSeekerInspectionDetail,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_INSPECTION_BY_ID, id],
    queryFn: async () => await inspectionsService.getSeekerInspectionByIdService(id),
    enabled: !!token && Boolean(id) && enabled,
  })

  return {
    seekerInspectionDetailData,
    seekerInspectionDetailIsLoading,
    seekerInspectionDetailIsError,
    refetchSeekerInspectionDetail,
  }
}

// ── Agent Inspection Queries ─────────────────────────────────────────────────

export const UseGetAgentInspectionSettingsQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentInspectionSettingsData,
    isLoading: agentInspectionSettingsIsLoading,
    refetch: refetchAgentInspectionSettings,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INSPECTION_SETTINGS],
    queryFn: async () => await inspectionsService.getAgentInspectionSettingsService(),
    enabled: !!token && enabled,
  })

  return {
    agentInspectionSettingsData,
    agentInspectionSettingsIsLoading,
    refetchAgentInspectionSettings,
  }
}

export const UseGetAgentInspectionAvailabilityQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentInspectionAvailabilityData,
    isLoading: agentInspectionAvailabilityIsLoading,
    refetch: refetchAgentInspectionAvailability,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INSPECTION_AVAILABILITY],
    queryFn: async () => await inspectionsService.getAgentInspectionAvailabilityService(),
    enabled: !!token && enabled,
  })

  return {
    agentInspectionAvailabilityData,
    agentInspectionAvailabilityIsLoading,
    refetchAgentInspectionAvailability,
  }
}

export const UseGetAgentInspectionBlockedDatesQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentInspectionBlockedDatesData,
    isLoading: agentInspectionBlockedDatesIsLoading,
    refetch: refetchAgentInspectionBlockedDates,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INSPECTION_BLOCKED_DATES],
    queryFn: async () => await inspectionsService.getAgentInspectionBlockedDatesService(),
    enabled: !!token && enabled,
  })

  return {
    agentInspectionBlockedDatesData,
    agentInspectionBlockedDatesIsLoading,
    refetchAgentInspectionBlockedDates,
  }
}

export const UseGetAgentInspectionsQuery = (
  params?: InspectionsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentInspectionsData,
    isLoading: agentInspectionsIsLoading,
    isFetching: agentInspectionsIsFetching,
    isError: agentInspectionsIsError,
    refetch: refetchAgentInspections,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INSPECTIONS, params],
    queryFn: async () => await inspectionsService.getAgentInspectionsService(params),
    enabled: !!token && enabled,
  })

  return {
    agentInspectionsData,
    agentInspectionsIsLoading,
    agentInspectionsIsFetching,
    agentInspectionsIsError,
    refetchAgentInspections,
  }
}

export const UseGetAgentInspectionByIdQuery = (id: string, enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentInspectionDetailData,
    isLoading: agentInspectionDetailIsLoading,
    refetch: refetchAgentInspectionDetail,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_INSPECTION_BY_ID, id],
    queryFn: async () => await inspectionsService.getAgentInspectionByIdService(id),
    enabled: !!token && Boolean(id) && enabled,
  })

  return {
    agentInspectionDetailData,
    agentInspectionDetailIsLoading,
    refetchAgentInspectionDetail,
  }
}

// ── Landlord Inspection Queries ──────────────────────────────────────────────

export const UseGetLandlordInspectionSettingsQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordInspectionSettingsData,
    isLoading: landlordInspectionSettingsIsLoading,
    refetch: refetchLandlordInspectionSettings,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_INSPECTION_SETTINGS],
    queryFn: async () => await inspectionsService.getLandlordInspectionSettingsService(),
    enabled: !!token && enabled,
  })

  return {
    landlordInspectionSettingsData,
    landlordInspectionSettingsIsLoading,
    refetchLandlordInspectionSettings,
  }
}

export const UseGetLandlordInspectionAvailabilityQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordInspectionAvailabilityData,
    isLoading: landlordInspectionAvailabilityIsLoading,
    refetch: refetchLandlordInspectionAvailability,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_INSPECTION_AVAILABILITY],
    queryFn: async () => await inspectionsService.getLandlordInspectionAvailabilityService(),
    enabled: !!token && enabled,
  })

  return {
    landlordInspectionAvailabilityData,
    landlordInspectionAvailabilityIsLoading,
    refetchLandlordInspectionAvailability,
  }
}

export const UseGetLandlordInspectionBlockedDatesQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordInspectionBlockedDatesData,
    isLoading: landlordInspectionBlockedDatesIsLoading,
    refetch: refetchLandlordInspectionBlockedDates,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_INSPECTION_BLOCKED_DATES],
    queryFn: async () => await inspectionsService.getLandlordInspectionBlockedDatesService(),
    enabled: !!token && enabled,
  })

  return {
    landlordInspectionBlockedDatesData,
    landlordInspectionBlockedDatesIsLoading,
    refetchLandlordInspectionBlockedDates,
  }
}

export const UseGetLandlordInspectionsQuery = (
  params?: InspectionsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordInspectionsData,
    isLoading: landlordInspectionsIsLoading,
    isFetching: landlordInspectionsIsFetching,
    isError: landlordInspectionsIsError,
    refetch: refetchLandlordInspections,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_INSPECTIONS, params],
    queryFn: async () => await inspectionsService.getLandlordInspectionsService(params),
    enabled: !!token && enabled,
  })

  return {
    landlordInspectionsData,
    landlordInspectionsIsLoading,
    landlordInspectionsIsFetching,
    landlordInspectionsIsError,
    refetchLandlordInspections,
  }
}

export const UseGetLandlordInspectionByIdQuery = (id: string, enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordInspectionDetailData,
    isLoading: landlordInspectionDetailIsLoading,
    refetch: refetchLandlordInspectionDetail,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_INSPECTION_BY_ID, id],
    queryFn: async () => await inspectionsService.getLandlordInspectionByIdService(id),
    enabled: !!token && Boolean(id) && enabled,
  })

  return {
    landlordInspectionDetailData,
    landlordInspectionDetailIsLoading,
    refetchLandlordInspectionDetail,
  }
}
