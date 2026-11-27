import { authorizedRequest } from './axios'
import type {
  APISuccessResponse,
  NotificationDto,
  NotificationsListResponseDto,
  NotificationsQueryParams,
  NotificationUnreadCountDto,
} from './types'

export class NotificationService {
  // ── Seekers ────────────────────────────────────────────────────────────────
  static seekerNotifications = '/seekers/notifications'
  static seekerUnreadCount = '/seekers/notifications/unread-count'
  static seekerReadAll = '/seekers/notifications/read-all'
  static seekerClearRead = '/seekers/notifications/read'
  static seekerMarkRead = (id: string) => `/seekers/notifications/${id}/read`
  static seekerDelete = (id: string) => `/seekers/notifications/${id}`

  // ── Agents ─────────────────────────────────────────────────────────────────
  static agentNotifications = '/agents/notifications'
  static agentUnreadCount = '/agents/notifications/unread-count'
  static agentReadAll = '/agents/notifications/read-all'
  static agentClearRead = '/agents/notifications/read'
  static agentMarkRead = (id: string) => `/agents/notifications/${id}/read`
  static agentDelete = (id: string) => `/agents/notifications/${id}`

  // ── Landlords ──────────────────────────────────────────────────────────────
  static landlordNotifications = '/landlords/notifications'
  static landlordUnreadCount = '/landlords/notifications/unread-count'
  static landlordReadAll = '/landlords/notifications/read-all'
  static landlordClearRead = '/landlords/notifications/read'
  static landlordMarkRead = (id: string) => `/landlords/notifications/${id}/read`
  static landlordDelete = (id: string) => `/landlords/notifications/${id}`

  private buildQuery(params?: NotificationsQueryParams): string {
    if (!params) return ''
    const sp = new URLSearchParams()
    if (params.unread_only) sp.set('unread_only', params.unread_only)
    if (params.type) sp.set('type', params.type)
    if (params.page !== undefined) sp.set('page', String(params.page))
    if (params.per_page !== undefined) sp.set('per_page', String(params.per_page))
    const qs = sp.toString()
    return qs ? `?${qs}` : ''
  }

  // ── Seeker Methods ─────────────────────────────────────────────────────────
  async getSeekerNotificationsService(params?: NotificationsQueryParams) {
    const url = `${NotificationService.seekerNotifications}${this.buildQuery(params)}`
    return await authorizedRequest<
      null,
      APISuccessResponse<NotificationsListResponseDto | NotificationDto[]>
    >('GET', url, null)
  }

  async getSeekerUnreadCountService() {
    return await authorizedRequest<null, APISuccessResponse<NotificationUnreadCountDto>>(
      'GET',
      NotificationService.seekerUnreadCount,
      null,
    )
  }

  async markAllSeekerNotificationsReadService() {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<{ message?: string }>>(
      'POST',
      NotificationService.seekerReadAll,
      {},
    )
  }

  async clearReadSeekerNotificationsService() {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      NotificationService.seekerClearRead,
      null,
    )
  }

  async markSeekerNotificationReadService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<NotificationDto>>(
      'PATCH',
      NotificationService.seekerMarkRead(id),
      {},
    )
  }

  async deleteSeekerNotificationService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      NotificationService.seekerDelete(id),
      null,
    )
  }

  // ── Agent Methods ──────────────────────────────────────────────────────────
  async getAgentNotificationsService(params?: NotificationsQueryParams) {
    const url = `${NotificationService.agentNotifications}${this.buildQuery(params)}`
    return await authorizedRequest<
      null,
      APISuccessResponse<NotificationsListResponseDto | NotificationDto[]>
    >('GET', url, null)
  }

  async getAgentUnreadCountService() {
    return await authorizedRequest<null, APISuccessResponse<NotificationUnreadCountDto>>(
      'GET',
      NotificationService.agentUnreadCount,
      null,
    )
  }

  async markAllAgentNotificationsReadService() {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<{ message?: string }>>(
      'POST',
      NotificationService.agentReadAll,
      {},
    )
  }

  async clearReadAgentNotificationsService() {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      NotificationService.agentClearRead,
      null,
    )
  }

  async markAgentNotificationReadService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<NotificationDto>>(
      'PATCH',
      NotificationService.agentMarkRead(id),
      {},
    )
  }

  async deleteAgentNotificationService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      NotificationService.agentDelete(id),
      null,
    )
  }

  // ── Landlord Methods ───────────────────────────────────────────────────────
  async getLandlordNotificationsService(params?: NotificationsQueryParams) {
    const url = `${NotificationService.landlordNotifications}${this.buildQuery(params)}`
    return await authorizedRequest<
      null,
      APISuccessResponse<NotificationsListResponseDto | NotificationDto[]>
    >('GET', url, null)
  }

  async getLandlordUnreadCountService() {
    return await authorizedRequest<null, APISuccessResponse<NotificationUnreadCountDto>>(
      'GET',
      NotificationService.landlordUnreadCount,
      null,
    )
  }

  async markAllLandlordNotificationsReadService() {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<{ message?: string }>>(
      'POST',
      NotificationService.landlordReadAll,
      {},
    )
  }

  async clearReadLandlordNotificationsService() {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      NotificationService.landlordClearRead,
      null,
    )
  }

  async markLandlordNotificationReadService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<NotificationDto>>(
      'PATCH',
      NotificationService.landlordMarkRead(id),
      {},
    )
  }

  async deleteLandlordNotificationService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      NotificationService.landlordDelete(id),
      null,
    )
  }
}
