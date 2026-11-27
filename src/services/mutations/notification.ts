import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationService } from '../index'
import { QUERY_KEYS as NOTIFICATION_QUERY_KEYS } from '../queries/notification'
import { getApiErrorMessage } from '../utils'
import { showOruviaToast } from '../../utils/toast'

// ── Seeker Notification Mutations ────────────────────────────────────────────

export const UseMarkAllSeekerNotificationsReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => await notificationService.markAllSeekerNotificationsReadService(),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'All notifications marked as read.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark notifications as read.'))
    },
  })
}

export const UseClearReadSeekerNotificationsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => await notificationService.clearReadSeekerNotificationsService(),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Read notifications cleared.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to clear read notifications.'))
    },
  })
}

export const UseMarkSeekerNotificationReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await notificationService.markSeekerNotificationReadService(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark notification as read.'))
    },
  })
}

export const UseDeleteSeekerNotificationMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await notificationService.deleteSeekerNotificationService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Notification deleted.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_SEEKER_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to delete notification.'))
    },
  })
}

// ── Agent Notification Mutations ─────────────────────────────────────────────

export const UseMarkAllAgentNotificationsReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => await notificationService.markAllAgentNotificationsReadService(),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'All notifications marked as read.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark notifications as read.'))
    },
  })
}

export const UseClearReadAgentNotificationsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => await notificationService.clearReadAgentNotificationsService(),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Read notifications cleared.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to clear read notifications.'))
    },
  })
}

export const UseMarkAgentNotificationReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await notificationService.markAgentNotificationReadService(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark notification as read.'))
    },
  })
}

export const UseDeleteAgentNotificationMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => await notificationService.deleteAgentNotificationService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Notification deleted.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_AGENT_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to delete notification.'))
    },
  })
}

// ── Landlord Notification Mutations ──────────────────────────────────────────

export const UseMarkAllLandlordNotificationsReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => await notificationService.markAllLandlordNotificationsReadService(),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'All notifications marked as read.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark notifications as read.'))
    },
  })
}

export const UseClearReadLandlordNotificationsMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => await notificationService.clearReadLandlordNotificationsService(),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Read notifications cleared.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to clear read notifications.'))
    },
  })
}

export const UseMarkLandlordNotificationReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await notificationService.markLandlordNotificationReadService(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to mark notification as read.'))
    },
  })
}

export const UseDeleteLandlordNotificationMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      await notificationService.deleteLandlordNotificationService(id),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Notification deleted.')
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATIONS],
      })
      void queryClient.invalidateQueries({
        queryKey: [NOTIFICATION_QUERY_KEYS.GET_LANDLORD_NOTIFICATION_UNREAD_COUNT],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to delete notification.'))
    },
  })
}
