import { useMutation, useQueryClient } from '@tanstack/react-query'
import { inspectionsService } from '../index'
import { QUERY_KEYS as INSPECTION_QUERY_KEYS } from '../queries/inspection'
import { QUERY_KEYS as LISTING_QUERY_KEYS } from '../queries/listing'
import { QUERY_KEYS as MARKETPLACE_QUERY_KEYS } from '../queries/marketplace'
import type {
  CreateBlockedDatePayload,
  CreateSeekerInspectionPayload,
  InspectionReasonPayload,
  InspectionSettingsDto,
  RescheduleInspectionPayload,
  UpdateInspectionAvailabilityPayload,
  UpdateInspectionFeePayload,
  UpdateListingInspectionOptionsPayload,
  UpdateVirtualDetailsPayload,
} from '../types'
import { getApiErrorMessage } from '../utils'
import { showOruviaToast } from '../../utils/toast'

// ── Seeker Inspection Mutations ──────────────────────────────────────────────

export const UseCreateSeekerInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateSeekerInspectionPayload) =>
      await inspectionsService.createSeekerInspectionService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection request sent!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_SEEKER_INSPECTIONS] })
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LISTING_INSPECTION_SLOTS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to request inspection.'))
    },
  })
}

export const UseRescheduleSeekerInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: RescheduleInspectionPayload }) =>
      await inspectionsService.rescheduleSeekerInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Reschedule proposal sent!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_SEEKER_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to propose reschedule.'))
    },
  })
}

export const UseAcceptSeekerRescheduleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.acceptSeekerRescheduleService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Rescheduled time accepted!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_SEEKER_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to accept reschedule.'))
    },
  })
}

export const UseRejectSeekerRescheduleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.rejectSeekerRescheduleService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Reschedule proposal declined.')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_SEEKER_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to reject reschedule.'))
    },
  })
}

export const UseCancelSeekerInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.cancelSeekerInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Inspection cancelled.')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_SEEKER_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to cancel inspection.'))
    },
  })
}

// ── Agent Inspection Mutations ───────────────────────────────────────────────

export const UseUpdateAgentInspectionSettingsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: InspectionSettingsDto) =>
      await inspectionsService.updateAgentInspectionSettingsService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection settings updated!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTION_SETTINGS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update settings.'))
    },
  })
}

export const UseUpdateAgentInspectionAvailabilityMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: UpdateInspectionAvailabilityPayload) =>
      await inspectionsService.updateAgentInspectionAvailabilityService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Weekly availability updated!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTION_AVAILABILITY],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update availability.'))
    },
  })
}

export const UseCreateAgentBlockedDateMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateBlockedDatePayload) =>
      await inspectionsService.createAgentInspectionBlockedDateService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Blocked date added!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTION_BLOCKED_DATES],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to block date.'))
    },
  })
}

export const UseDeleteAgentBlockedDateMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await inspectionsService.deleteAgentInspectionBlockedDateService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Blocked date removed!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTION_BLOCKED_DATES],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to remove blocked date.'))
    },
  })
}

export const UseUpdateAgentListingInspectionOptionsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateListingInspectionOptionsPayload
    }) => await inspectionsService.updateAgentListingInspectionOptionsService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Listing inspection options updated!')
      void queryClient.invalidateQueries({ queryKey: [LISTING_QUERY_KEYS.GET_AGENT_LISTINGS] })
      void queryClient.invalidateQueries({
        queryKey: [MARKETPLACE_QUERY_KEYS.GET_MARKETPLACE_LISTINGS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update listing options.'))
    },
  })
}

export const UseConfirmAgentInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.confirmAgentInspectionService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection confirmed!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to confirm inspection.'))
    },
  })
}

export const UseDeclineAgentInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.declineAgentInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Inspection declined.')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to decline inspection.'))
    },
  })
}

export const UseRescheduleAgentInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: RescheduleInspectionPayload }) =>
      await inspectionsService.rescheduleAgentInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Reschedule proposal sent!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to propose reschedule.'))
    },
  })
}

export const UseAcceptAgentRescheduleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.acceptAgentRescheduleService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Reschedule accepted!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to accept reschedule.'))
    },
  })
}

export const UseRejectAgentRescheduleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.rejectAgentRescheduleService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Reschedule rejected.')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to reject reschedule.'))
    },
  })
}

export const UseCancelAgentInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.cancelAgentInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Inspection cancelled.')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to cancel inspection.'))
    },
  })
}

export const UseUpdateAgentVirtualDetailsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateVirtualDetailsPayload }) =>
      await inspectionsService.updateAgentVirtualDetailsService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Virtual meeting details updated!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update virtual details.'))
    },
  })
}

export const UseCompleteAgentInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.completeAgentInspectionService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection marked as completed!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to complete inspection.'))
    },
  })
}

export const UseNoShowAgentInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.noShowAgentInspectionService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Inspection marked as no-show.')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark no-show.'))
    },
  })
}

export const UseUpdateAgentInspectionFeeMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateInspectionFeePayload }) =>
      await inspectionsService.updateAgentInspectionFeeService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection fee updated!')
      void queryClient.invalidateQueries({ queryKey: [INSPECTION_QUERY_KEYS.GET_AGENT_INSPECTIONS] })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update fee.'))
    },
  })
}

// ── Landlord Inspection Mutations ────────────────────────────────────────────

export const UseUpdateLandlordInspectionSettingsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: InspectionSettingsDto) =>
      await inspectionsService.updateLandlordInspectionSettingsService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection settings updated!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTION_SETTINGS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update settings.'))
    },
  })
}

export const UseUpdateLandlordInspectionAvailabilityMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: UpdateInspectionAvailabilityPayload) =>
      await inspectionsService.updateLandlordInspectionAvailabilityService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Weekly availability updated!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTION_AVAILABILITY],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update availability.'))
    },
  })
}

export const UseCreateLandlordBlockedDateMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateBlockedDatePayload) =>
      await inspectionsService.createLandlordInspectionBlockedDateService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Blocked date added!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTION_BLOCKED_DATES],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to block date.'))
    },
  })
}

export const UseDeleteLandlordBlockedDateMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await inspectionsService.deleteLandlordInspectionBlockedDateService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Blocked date removed!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTION_BLOCKED_DATES],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to remove blocked date.'))
    },
  })
}

export const UseUpdateLandlordListingInspectionOptionsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateListingInspectionOptionsPayload
    }) => await inspectionsService.updateLandlordListingInspectionOptionsService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Listing inspection options updated!')
      void queryClient.invalidateQueries({ queryKey: [LISTING_QUERY_KEYS.GET_LANDLORD_LISTINGS] })
      void queryClient.invalidateQueries({
        queryKey: [MARKETPLACE_QUERY_KEYS.GET_MARKETPLACE_LISTINGS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update listing options.'))
    },
  })
}

export const UseConfirmLandlordInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.confirmLandlordInspectionService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection confirmed!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to confirm inspection.'))
    },
  })
}

export const UseDeclineLandlordInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.declineLandlordInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Inspection declined.')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to decline inspection.'))
    },
  })
}

export const UseRescheduleLandlordInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: RescheduleInspectionPayload }) =>
      await inspectionsService.rescheduleLandlordInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Reschedule proposal sent!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to propose reschedule.'))
    },
  })
}

export const UseAcceptLandlordRescheduleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.acceptLandlordRescheduleService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Reschedule accepted!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to accept reschedule.'))
    },
  })
}

export const UseRejectLandlordRescheduleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.rejectLandlordRescheduleService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Reschedule rejected.')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to reject reschedule.'))
    },
  })
}

export const UseCancelLandlordInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload?: InspectionReasonPayload }) =>
      await inspectionsService.cancelLandlordInspectionService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Inspection cancelled.')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to cancel inspection.'))
    },
  })
}

export const UseUpdateLandlordVirtualDetailsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateVirtualDetailsPayload }) =>
      await inspectionsService.updateLandlordVirtualDetailsService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Virtual meeting details updated!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update virtual details.'))
    },
  })
}

export const UseCompleteLandlordInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await inspectionsService.completeLandlordInspectionService(id),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection marked as completed!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to complete inspection.'))
    },
  })
}

export const UseNoShowLandlordInspectionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await inspectionsService.noShowLandlordInspectionService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Inspection marked as no-show.')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark no-show.'))
    },
  })
}

export const UseUpdateLandlordInspectionFeeMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateInspectionFeePayload }) =>
      await inspectionsService.updateLandlordInspectionFeeService(id, payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Inspection fee updated!')
      void queryClient.invalidateQueries({
        queryKey: [INSPECTION_QUERY_KEYS.GET_LANDLORD_INSPECTIONS],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update fee.'))
    },
  })
}
