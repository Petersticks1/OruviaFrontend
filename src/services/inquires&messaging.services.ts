import { authorizedRequest } from './axios'
import type {
  APISuccessResponse,
  CreateSeekerInquiryPayload,
  InquiriesListResponseDto,
  InquiriesQueryParams,
  InquiryConversationDto,
  InquiryDetailQueryParams,
  InquiryMessageDto,
  InquiryUnreadCountDto,
  SendInquiryMessagePayload,
} from './types'

export class InquiriesMessagingService {
  // ── Seekers ────────────────────────────────────────────────────────────────
  static seekerInquiries = '/seekers/inquiries'
  static seekerUnreadCount = '/seekers/inquiries/unread-count'
  static seekerInquiryById = (id: string) => `/seekers/inquiries/${id}`
  static seekerInquiryMessages = (id: string) => `/seekers/inquiries/${id}/messages`
  static seekerInquiryClose = (id: string) => `/seekers/inquiries/${id}/close`

  // ── Agents ─────────────────────────────────────────────────────────────────
  static agentInquiries = '/agents/inquiries'
  static agentUnreadCount = '/agents/inquiries/unread-count'
  static agentInquiryById = (id: string) => `/agents/inquiries/${id}`
  static agentInquiryMessages = (id: string) => `/agents/inquiries/${id}/messages`
  static agentInquiryClose = (id: string) => `/agents/inquiries/${id}/close`

  // ── Landlords ──────────────────────────────────────────────────────────────
  static landlordInquiries = '/landlords/inquiries'
  static landlordUnreadCount = '/landlords/inquiries/unread-count'
  static landlordInquiryById = (id: string) => `/landlords/inquiries/${id}`
  static landlordInquiryMessages = (id: string) => `/landlords/inquiries/${id}/messages`
  static landlordInquiryClose = (id: string) => `/landlords/inquiries/${id}/close`

  private buildListQuery(params?: InquiriesQueryParams): string {
    if (!params) return ''
    const sp = new URLSearchParams()
    if (params.status) sp.set('status', params.status)
    if (params.listing_id) sp.set('listing_id', params.listing_id)
    if (params.unread_only !== undefined) sp.set('unread_only', String(params.unread_only))
    if (params.page !== undefined) sp.set('page', String(params.page))
    if (params.per_page !== undefined) sp.set('per_page', String(params.per_page))
    const qs = sp.toString()
    return qs ? `?${qs}` : ''
  }

  private buildDetailQuery(params?: InquiryDetailQueryParams): string {
    if (!params?.after) return ''
    const sp = new URLSearchParams({ after: params.after })
    return `?${sp.toString()}`
  }

  // ── Seeker Methods ─────────────────────────────────────────────────────────
  async createSeekerInquiryService(payload: CreateSeekerInquiryPayload) {
    return await authorizedRequest<
      CreateSeekerInquiryPayload,
      APISuccessResponse<InquiryConversationDto>
    >('POST', InquiriesMessagingService.seekerInquiries, payload)
  }

  async getSeekerInquiriesService(params?: InquiriesQueryParams) {
    const url = `${InquiriesMessagingService.seekerInquiries}${this.buildListQuery(params)}`
    return await authorizedRequest<
      null,
      APISuccessResponse<InquiriesListResponseDto | InquiryConversationDto[]>
    >('GET', url, null)
  }

  async getSeekerInquiryUnreadCountService() {
    return await authorizedRequest<null, APISuccessResponse<InquiryUnreadCountDto>>(
      'GET',
      InquiriesMessagingService.seekerUnreadCount,
      null,
    )
  }

  async getSeekerInquiryByIdService(id: string, params?: InquiryDetailQueryParams) {
    const url = `${InquiriesMessagingService.seekerInquiryById(id)}${this.buildDetailQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<InquiryConversationDto>>(
      'GET',
      url,
      null,
    )
  }

  async sendSeekerInquiryMessageService(id: string, payload: SendInquiryMessagePayload) {
    return await authorizedRequest<
      SendInquiryMessagePayload,
      APISuccessResponse<InquiryMessageDto>
    >('POST', InquiriesMessagingService.seekerInquiryMessages(id), payload)
  }

  async closeSeekerInquiryService(id: string) {
    return await authorizedRequest<
      Record<string, never>,
      APISuccessResponse<InquiryConversationDto>
    >('POST', InquiriesMessagingService.seekerInquiryClose(id), {})
  }

  // ── Agent Methods ──────────────────────────────────────────────────────────
  async getAgentInquiriesService(params?: InquiriesQueryParams) {
    const url = `${InquiriesMessagingService.agentInquiries}${this.buildListQuery(params)}`
    return await authorizedRequest<
      null,
      APISuccessResponse<InquiriesListResponseDto | InquiryConversationDto[]>
    >('GET', url, null)
  }

  async getAgentInquiryUnreadCountService() {
    return await authorizedRequest<null, APISuccessResponse<InquiryUnreadCountDto>>(
      'GET',
      InquiriesMessagingService.agentUnreadCount,
      null,
    )
  }

  async getAgentInquiryByIdService(id: string, params?: InquiryDetailQueryParams) {
    const url = `${InquiriesMessagingService.agentInquiryById(id)}${this.buildDetailQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<InquiryConversationDto>>(
      'GET',
      url,
      null,
    )
  }

  async sendAgentInquiryMessageService(id: string, payload: SendInquiryMessagePayload) {
    return await authorizedRequest<
      SendInquiryMessagePayload,
      APISuccessResponse<InquiryMessageDto>
    >('POST', InquiriesMessagingService.agentInquiryMessages(id), payload)
  }

  async closeAgentInquiryService(id: string) {
    return await authorizedRequest<
      Record<string, never>,
      APISuccessResponse<InquiryConversationDto>
    >('POST', InquiriesMessagingService.agentInquiryClose(id), {})
  }

  // ── Landlord Methods ───────────────────────────────────────────────────────
  async getLandlordInquiriesService(params?: InquiriesQueryParams) {
    const url = `${InquiriesMessagingService.landlordInquiries}${this.buildListQuery(params)}`
    return await authorizedRequest<
      null,
      APISuccessResponse<InquiriesListResponseDto | InquiryConversationDto[]>
    >('GET', url, null)
  }

  async getLandlordInquiryUnreadCountService() {
    return await authorizedRequest<null, APISuccessResponse<InquiryUnreadCountDto>>(
      'GET',
      InquiriesMessagingService.landlordUnreadCount,
      null,
    )
  }

  async getLandlordInquiryByIdService(id: string, params?: InquiryDetailQueryParams) {
    const url = `${InquiriesMessagingService.landlordInquiryById(id)}${this.buildDetailQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<InquiryConversationDto>>(
      'GET',
      url,
      null,
    )
  }

  async sendLandlordInquiryMessageService(id: string, payload: SendInquiryMessagePayload) {
    return await authorizedRequest<
      SendInquiryMessagePayload,
      APISuccessResponse<InquiryMessageDto>
    >('POST', InquiriesMessagingService.landlordInquiryMessages(id), payload)
  }

  async closeLandlordInquiryService(id: string) {
    return await authorizedRequest<
      Record<string, never>,
      APISuccessResponse<InquiryConversationDto>
    >('POST', InquiriesMessagingService.landlordInquiryClose(id), {})
  }
}
