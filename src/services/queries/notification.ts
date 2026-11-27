import { useQuery } from '@tanstack/react-query'
import { notificationService } from '../index'
import { useOruviaAppSelector } from '../../Redux/store'
import type { NotificationsQueryParams } from '../types'

export const QUERY_KEYS = {
  GET_SEEKER_NOTIFICATIONS: 'getSeekerNotifications',
  GET_SEEKER_NOTIFICATION_UNREAD_COUNT: 'getSeekerNotificationUnreadCount',
  GET_AGENT_NOTIFICATIONS: 'getAgentNotifications',
  GET_AGENT_NOTIFICATION_UNREAD_COUNT: 'getAgentNotificationUnreadCount',
  GET_LANDLORD_NOTIFICATIONS: 'getLandlordNotifications',
  GET_LANDLORD_NOTIFICATION_UNREAD_COUNT: 'getLandlordNotificationUnreadCount',
} as const

// ── Seeker Notification Queries ──────────────────────────────────────────────

export const UseGetSeekerNotificationsQuery = (
  params?: NotificationsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerNotificationsData,
    isLoading: seekerNotificationsIsLoading,
    isFetching: seekerNotificationsIsFetching,
    refetch: refetchSeekerNotifications,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_NOTIFICATIONS, params],
    queryFn: async () => await notificationService.getSeekerNotificationsService(params),
    enabled: !!token && enabled,
  })

  return {
    seekerNotificationsData,
    seekerNotificationsIsLoading,
    seekerNotificationsIsFetching,
    refetchSeekerNotifications,
  }
}

export const UseGetSeekerNotificationUnreadCountQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const { data: seekerUnreadCountData, refetch: refetchSeekerUnreadCount } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_NOTIFICATION_UNREAD_COUNT],
    queryFn: async () => await notificationService.getSeekerUnreadCountService(),
    enabled: !!token && enabled,
  })

  return {
    seekerUnreadCountData,
    refetchSeekerUnreadCount,
  }
}

// ── Agent Notification Queries ───────────────────────────────────────────────

export const UseGetAgentNotificationsQuery = (
  params?: NotificationsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: agentNotificationsData,
    isLoading: agentNotificationsIsLoading,
    isFetching: agentNotificationsIsFetching,
    refetch: refetchAgentNotifications,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_NOTIFICATIONS, params],
    queryFn: async () => await notificationService.getAgentNotificationsService(params),
    enabled: !!token && enabled,
  })

  return {
    agentNotificationsData,
    agentNotificationsIsLoading,
    agentNotificationsIsFetching,
    refetchAgentNotifications,
  }
}

export const UseGetAgentNotificationUnreadCountQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const { data: agentUnreadCountData, refetch: refetchAgentUnreadCount } = useQuery({
    queryKey: [QUERY_KEYS.GET_AGENT_NOTIFICATION_UNREAD_COUNT],
    queryFn: async () => await notificationService.getAgentUnreadCountService(),
    enabled: !!token && enabled,
  })

  return {
    agentUnreadCountData,
    refetchAgentUnreadCount,
  }
}

// ── Landlord Notification Queries ────────────────────────────────────────────

export const UseGetLandlordNotificationsQuery = (
  params?: NotificationsQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: landlordNotificationsData,
    isLoading: landlordNotificationsIsLoading,
    isFetching: landlordNotificationsIsFetching,
    refetch: refetchLandlordNotifications,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_NOTIFICATIONS, params],
    queryFn: async () => await notificationService.getLandlordNotificationsService(params),
    enabled: !!token && enabled,
  })

  return {
    landlordNotificationsData,
    landlordNotificationsIsLoading,
    landlordNotificationsIsFetching,
    refetchLandlordNotifications,
  }
}

export const UseGetLandlordNotificationUnreadCountQuery = (enabled: boolean = true) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const { data: landlordUnreadCountData, refetch: refetchLandlordUnreadCount } = useQuery({
    queryKey: [QUERY_KEYS.GET_LANDLORD_NOTIFICATION_UNREAD_COUNT],
    queryFn: async () => await notificationService.getLandlordUnreadCountService(),
    enabled: !!token && enabled,
  })

  return {
    landlordUnreadCountData,
    refetchLandlordUnreadCount,
  }
}
