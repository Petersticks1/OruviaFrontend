import { useMutation, useQueryClient } from '@tanstack/react-query'
import { inquiriesMessagingService } from '../index'
import { QUERY_KEYS as INQUIRY_QUERY_KEYS } from '../queries/inquiry&messaging'
import type { CreateSeekerInquiryPayload, SendInquiryMessagePayload } from '../types'
import { getApiErrorMessage } from '../utils'
import { showOruviaToast } from '../../utils/toast'

// ── Seeker Inquiry Mutations ─────────────────────────────────────────────────

export const UseCreateSeekerInquiryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateSeekerInquiryPayload) =>
      await inquiriesMessagingService.createSeekerInquiryService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inquiry sent to the lister!')
      void queryClient.invalidateQueries({ queryKey: [INQUIRY_QUERY_KEYS.GET_SEEKER_INQUIRIES] })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_SEEKER_INQUIRY_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to send inquiry.'))
    },
  })
}

export const UseSendSeekerInquiryMessageMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: SendInquiryMessagePayload }) =>
      await inquiriesMessagingService.sendSeekerInquiryMessageService(id, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: [INQUIRY_QUERY_KEYS.GET_SEEKER_INQUIRIES] })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_SEEKER_INQUIRY_BY_ID, variables.id],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to send message.'))
    },
  })
}

export const UseCloseSeekerInquiryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inquiriesMessagingService.closeSeekerInquiryService(id),
    onSuccess: (data, id) => {
      showOruviaToast('info', data?.message || 'Conversation closed.')
      void queryClient.invalidateQueries({ queryKey: [INQUIRY_QUERY_KEYS.GET_SEEKER_INQUIRIES] })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_SEEKER_INQUIRY_BY_ID, id],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to close conversation.'))
    },
  })
}

// ── Agent Inquiry Mutations ──────────────────────────────────────────────────

export const UseSendAgentInquiryMessageMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: SendInquiryMessagePayload }) =>
      await inquiriesMessagingService.sendAgentInquiryMessageService(id, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: [INQUIRY_QUERY_KEYS.GET_AGENT_INQUIRIES] })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_AGENT_INQUIRY_BY_ID, variables.id],
      })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_AGENT_INQUIRY_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to send reply.'))
    },
  })
}

export const UseCloseAgentInquiryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inquiriesMessagingService.closeAgentInquiryService(id),
    onSuccess: (data, id) => {
      showOruviaToast('info', data?.message || 'Conversation closed.')
      void queryClient.invalidateQueries({ queryKey: [INQUIRY_QUERY_KEYS.GET_AGENT_INQUIRIES] })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_AGENT_INQUIRY_BY_ID, id],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to close conversation.'))
    },
  })
}

// ── Landlord Inquiry Mutations ───────────────────────────────────────────────

export const UseSendLandlordInquiryMessageMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: SendInquiryMessagePayload }) =>
      await inquiriesMessagingService.sendLandlordInquiryMessageService(id, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: [INQUIRY_QUERY_KEYS.GET_LANDLORD_INQUIRIES] })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_LANDLORD_INQUIRY_BY_ID, variables.id],
      })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_LANDLORD_INQUIRY_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to send reply.'))
    },
  })
}

export const UseCloseLandlordInquiryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await inquiriesMessagingService.closeLandlordInquiryService(id),
    onSuccess: (data, id) => {
      showOruviaToast('info', data?.message || 'Conversation closed.')
      void queryClient.invalidateQueries({ queryKey: [INQUIRY_QUERY_KEYS.GET_LANDLORD_INQUIRIES] })
      void queryClient.invalidateQueries({
        queryKey: [INQUIRY_QUERY_KEYS.GET_LANDLORD_INQUIRY_BY_ID, id],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to close conversation.'))
    },
  })
}
