import { useMutation, useQueryClient } from '@tanstack/react-query'
import { reportsService } from '../index'
import { QUERY_KEYS as REPORT_QUERY_KEYS } from '../queries/reports'
import type { CreateReportPayload } from '../types'
import { getApiErrorMessage } from '../utils'
import { showOruviaToast } from '../../utils/toast'

export const UseCreateSeekerReportMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateReportPayload) =>
      await reportsService.createSeekerReportService(payload),
    onSuccess: (data) => {
      showOruviaToast(
        'success',
        data?.message || 'Report submitted. Our Trust & Safety team will review it shortly.',
      )
      void queryClient.invalidateQueries({ queryKey: [REPORT_QUERY_KEYS.GET_SEEKER_REPORTS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to submit report.'))
    },
  })
}

export const UseCreateAgentReportMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateReportPayload) =>
      await reportsService.createAgentReportService(payload),
    onSuccess: (data) => {
      showOruviaToast(
        'success',
        data?.message || 'Report submitted. Our Trust & Safety team will review it shortly.',
      )
      void queryClient.invalidateQueries({ queryKey: [REPORT_QUERY_KEYS.GET_AGENT_REPORTS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to submit report.'))
    },
  })
}

export const UseCreateLandlordReportMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateReportPayload) =>
      await reportsService.createLandlordReportService(payload),
    onSuccess: (data) => {
      showOruviaToast(
        'success',
        data?.message || 'Report submitted. Our Trust & Safety team will review it shortly.',
      )
      void queryClient.invalidateQueries({ queryKey: [REPORT_QUERY_KEYS.GET_LANDLORD_REPORTS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to submit report.'))
    },
  })
}
