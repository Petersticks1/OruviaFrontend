import { useQuery } from '@tanstack/react-query'
import { reportsService } from '../index'
import { useOruviaAppSelector } from '../../Redux/store'
import type { ReportsQueryParams } from '../types'

export const QUERY_KEYS = {
  GET_SEEKER_REPORTS: 'getSeekerReports',
  GET_AGENT_REPORTS: 'getAgentReports',
  GET_LANDLORD_REPORTS: 'getLandlordReports',
} as const

export const UseGetSeekerReportsQuery = (
  params?: ReportsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerReportsData,
    isLoading: seekerReportsIsLoading,
    refetch: refetchSeekerReports,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_REPORTS, params],
    queryFn: async () => await reportsService.getSeekerReportsService(params),
    enabled: !!token && enabled,
  })

  return {
    seekerReportsData,
    seekerReportsIsLoading,
    refetchSeekerReports,
  }
}

export const UseGetAgentReportsQuery = (
  params?: ReportsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentReportsData,
    isLoading: agentReportsIsLoading,
    refetch: refetchAgentReports,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_REPORTS, params],
    queryFn: async () => await reportsService.getAgentReportsService(params),
    enabled: !!token && enabled,
  })

  return {
    agentReportsData,
    agentReportsIsLoading,
    refetchAgentReports,
  }
}

export const UseGetLandlordReportsQuery = (
  params?: ReportsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordReportsData,
    isLoading: landlordReportsIsLoading,
    refetch: refetchLandlordReports,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_REPORTS, params],
    queryFn: async () => await reportsService.getLandlordReportsService(params),
    enabled: !!token && enabled,
  })

  return {
    landlordReportsData,
    landlordReportsIsLoading,
    refetchLandlordReports,
  }
}
