import { authorizedRequest, unauthorizedRequest } from './axios'
import type {
  APISuccessResponse,
  CreateBlockedDatePayload,
  CreateSeekerInspectionPayload,
  InspectionAvailabilityWindowDto,
  InspectionBlockedDateDto,
  InspectionDto,
  InspectionReasonPayload,
  InspectionSettingsDto,
  InspectionsQueryParams,
  ListingInspectionSlotsParams,
  ListingInspectionSlotsResponseDto,
  RescheduleInspectionPayload,
  UpdateInspectionAvailabilityPayload,
  UpdateInspectionFeePayload,
  UpdateListingInspectionOptionsPayload,
  UpdateVirtualDetailsPayload,
} from './types'

export class InspectionsService {
  // ── Public ─────────────────────────────────────────────────────────────────
  static listingInspectionSlots = (idOrSlug: string) =>
    `/listings/${idOrSlug}/inspection-slots`

  // ── Seekers ────────────────────────────────────────────────────────────────
  static seekerInspections = '/seekers/inspections'
  static seekerInspectionById = (id: string) => `/seekers/inspections/${id}`
  static seekerReschedule = (id: string) => `/seekers/inspections/${id}/reschedule`
  static seekerRescheduleAccept = (id: string) => `/seekers/inspections/${id}/reschedule/accept`
  static seekerRescheduleReject = (id: string) => `/seekers/inspections/${id}/reschedule/reject`
  static seekerCancel = (id: string) => `/seekers/inspections/${id}/cancel`

  // ── Agents ─────────────────────────────────────────────────────────────────
  static agentSettings = '/agents/inspection-settings'
  static agentAvailability = '/agents/inspection-availability'
  static agentBlockedDates = '/agents/inspection-blocked-dates'
  static agentBlockedDateById = (id: string) => `/agents/inspection-blocked-dates/${id}`
  static agentListingOptions = (id: string) => `/agents/listings/${id}/inspection-options`
  static agentInspections = '/agents/inspections'
  static agentInspectionById = (id: string) => `/agents/inspections/${id}`
  static agentConfirm = (id: string) => `/agents/inspections/${id}/confirm`
  static agentDecline = (id: string) => `/agents/inspections/${id}/decline`
  static agentReschedule = (id: string) => `/agents/inspections/${id}/reschedule`
  static agentRescheduleAccept = (id: string) => `/agents/inspections/${id}/reschedule/accept`
  static agentRescheduleReject = (id: string) => `/agents/inspections/${id}/reschedule/reject`
  static agentCancel = (id: string) => `/agents/inspections/${id}/cancel`
  static agentVirtualDetails = (id: string) => `/agents/inspections/${id}/virtual-details`
  static agentComplete = (id: string) => `/agents/inspections/${id}/complete`
  static agentNoShow = (id: string) => `/agents/inspections/${id}/no-show`
  static agentFee = (id: string) => `/agents/inspections/${id}/fee`

  // ── Landlords ──────────────────────────────────────────────────────────────
  static landlordSettings = '/landlords/inspection-settings'
  static landlordAvailability = '/landlords/inspection-availability'
  static landlordBlockedDates = '/landlords/inspection-blocked-dates'
  static landlordBlockedDateById = (id: string) => `/landlords/inspection-blocked-dates/${id}`
  static landlordListingOptions = (id: string) => `/landlords/listings/${id}/inspection-options`
  static landlordInspections = '/landlords/inspections'
  static landlordInspectionById = (id: string) => `/landlords/inspections/${id}`
  static landlordConfirm = (id: string) => `/landlords/inspections/${id}/confirm`
  static landlordDecline = (id: string) => `/landlords/inspections/${id}/decline`
  static landlordReschedule = (id: string) => `/landlords/inspections/${id}/reschedule`
  static landlordRescheduleAccept = (id: string) => `/landlords/inspections/${id}/reschedule/accept`
  static landlordRescheduleReject = (id: string) => `/landlords/inspections/${id}/reschedule/reject`
  static landlordCancel = (id: string) => `/landlords/inspections/${id}/cancel`
  static landlordVirtualDetails = (id: string) => `/landlords/inspections/${id}/virtual-details`
  static landlordComplete = (id: string) => `/landlords/inspections/${id}/complete`
  static landlordNoShow = (id: string) => `/landlords/inspections/${id}/no-show`
  static landlordFee = (id: string) => `/landlords/inspections/${id}/fee`

  private buildQuery(params?: Record<string, string | undefined>): string {
    if (!params) return ''
    const sp = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v) sp.set(k, v)
    })
    const qs = sp.toString()
    return qs ? `?${qs}` : ''
  }

  // ── Public Slots ───────────────────────────────────────────────────────────
  async getListingInspectionSlotsService(
    idOrSlug: string,
    params?: ListingInspectionSlotsParams,
  ) {
    const url = `${InspectionsService.listingInspectionSlots(idOrSlug)}${this.buildQuery(params as Record<string, string | undefined>)}`
    return await unauthorizedRequest<null, APISuccessResponse<ListingInspectionSlotsResponseDto>>(
      'GET',
      url,
    )
  }

  // ── Seeker Methods ─────────────────────────────────────────────────────────
  async createSeekerInspectionService(payload: CreateSeekerInspectionPayload) {
    return await authorizedRequest<CreateSeekerInspectionPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.seekerInspections,
      payload,
    )
  }

  async getSeekerInspectionsService(params?: InspectionsQueryParams) {
    const url = `${InspectionsService.seekerInspections}${this.buildQuery(params as Record<string, string | undefined>)}`
    return await authorizedRequest<null, APISuccessResponse<InspectionDto[]>>('GET', url, null)
  }

  async getSeekerInspectionByIdService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<InspectionDto>>(
      'GET',
      InspectionsService.seekerInspectionById(id),
      null,
    )
  }

  async rescheduleSeekerInspectionService(id: string, payload: RescheduleInspectionPayload) {
    return await authorizedRequest<RescheduleInspectionPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.seekerReschedule(id),
      payload,
    )
  }

  async acceptSeekerRescheduleService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.seekerRescheduleAccept(id),
      {},
    )
  }

  async rejectSeekerRescheduleService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.seekerRescheduleReject(id),
      payload ?? {},
    )
  }

  async cancelSeekerInspectionService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.seekerCancel(id),
      payload ?? {},
    )
  }

  // ── Agent Methods ──────────────────────────────────────────────────────────
  async getAgentInspectionSettingsService() {
    return await authorizedRequest<null, APISuccessResponse<InspectionSettingsDto>>(
      'GET',
      InspectionsService.agentSettings,
      null,
    )
  }

  async updateAgentInspectionSettingsService(payload: InspectionSettingsDto) {
    return await authorizedRequest<InspectionSettingsDto, APISuccessResponse<InspectionSettingsDto>>(
      'PUT',
      InspectionsService.agentSettings,
      payload,
    )
  }

  async getAgentInspectionAvailabilityService() {
    return await authorizedRequest<null, APISuccessResponse<InspectionAvailabilityWindowDto[]>>(
      'GET',
      InspectionsService.agentAvailability,
      null,
    )
  }

  async updateAgentInspectionAvailabilityService(payload: UpdateInspectionAvailabilityPayload) {
    return await authorizedRequest<
      UpdateInspectionAvailabilityPayload,
      APISuccessResponse<InspectionAvailabilityWindowDto[]>
    >('PUT', InspectionsService.agentAvailability, payload)
  }

  async getAgentInspectionBlockedDatesService() {
    return await authorizedRequest<null, APISuccessResponse<InspectionBlockedDateDto[]>>(
      'GET',
      InspectionsService.agentBlockedDates,
      null,
    )
  }

  async createAgentInspectionBlockedDateService(payload: CreateBlockedDatePayload) {
    return await authorizedRequest<
      CreateBlockedDatePayload,
      APISuccessResponse<InspectionBlockedDateDto>
    >('POST', InspectionsService.agentBlockedDates, payload)
  }

  async deleteAgentInspectionBlockedDateService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      InspectionsService.agentBlockedDateById(id),
      null,
    )
  }

  async updateAgentListingInspectionOptionsService(
    id: string,
    payload: UpdateListingInspectionOptionsPayload,
  ) {
    return await authorizedRequest<
      UpdateListingInspectionOptionsPayload,
      APISuccessResponse<unknown>
    >('PATCH', InspectionsService.agentListingOptions(id), payload)
  }

  async getAgentInspectionsService(params?: InspectionsQueryParams) {
    const url = `${InspectionsService.agentInspections}${this.buildQuery(params as Record<string, string | undefined>)}`
    return await authorizedRequest<null, APISuccessResponse<InspectionDto[]>>('GET', url, null)
  }

  async getAgentInspectionByIdService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<InspectionDto>>(
      'GET',
      InspectionsService.agentInspectionById(id),
      null,
    )
  }

  async confirmAgentInspectionService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentConfirm(id),
      {},
    )
  }

  async declineAgentInspectionService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentDecline(id),
      payload ?? {},
    )
  }

  async rescheduleAgentInspectionService(id: string, payload: RescheduleInspectionPayload) {
    return await authorizedRequest<RescheduleInspectionPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentReschedule(id),
      payload,
    )
  }

  async acceptAgentRescheduleService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentRescheduleAccept(id),
      {},
    )
  }

  async rejectAgentRescheduleService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentRescheduleReject(id),
      payload ?? {},
    )
  }

  async cancelAgentInspectionService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentCancel(id),
      payload ?? {},
    )
  }

  async updateAgentVirtualDetailsService(id: string, payload: UpdateVirtualDetailsPayload) {
    return await authorizedRequest<UpdateVirtualDetailsPayload, APISuccessResponse<InspectionDto>>(
      'PATCH',
      InspectionsService.agentVirtualDetails(id),
      payload,
    )
  }

  async completeAgentInspectionService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentComplete(id),
      {},
    )
  }

  async noShowAgentInspectionService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.agentNoShow(id),
      {},
    )
  }

  async updateAgentInspectionFeeService(id: string, payload: UpdateInspectionFeePayload) {
    return await authorizedRequest<UpdateInspectionFeePayload, APISuccessResponse<InspectionDto>>(
      'PATCH',
      InspectionsService.agentFee(id),
      payload,
    )
  }

  // ── Landlord Methods ───────────────────────────────────────────────────────
  async getLandlordInspectionSettingsService() {
    return await authorizedRequest<null, APISuccessResponse<InspectionSettingsDto>>(
      'GET',
      InspectionsService.landlordSettings,
      null,
    )
  }

  async updateLandlordInspectionSettingsService(payload: InspectionSettingsDto) {
    return await authorizedRequest<InspectionSettingsDto, APISuccessResponse<InspectionSettingsDto>>(
      'PUT',
      InspectionsService.landlordSettings,
      payload,
    )
  }

  async getLandlordInspectionAvailabilityService() {
    return await authorizedRequest<null, APISuccessResponse<InspectionAvailabilityWindowDto[]>>(
      'GET',
      InspectionsService.landlordAvailability,
      null,
    )
  }

  async updateLandlordInspectionAvailabilityService(
    payload: UpdateInspectionAvailabilityPayload,
  ) {
    return await authorizedRequest<
      UpdateInspectionAvailabilityPayload,
      APISuccessResponse<InspectionAvailabilityWindowDto[]>
    >('PUT', InspectionsService.landlordAvailability, payload)
  }

  async getLandlordInspectionBlockedDatesService() {
    return await authorizedRequest<null, APISuccessResponse<InspectionBlockedDateDto[]>>(
      'GET',
      InspectionsService.landlordBlockedDates,
      null,
    )
  }

  async createLandlordInspectionBlockedDateService(payload: CreateBlockedDatePayload) {
    return await authorizedRequest<
      CreateBlockedDatePayload,
      APISuccessResponse<InspectionBlockedDateDto>
    >('POST', InspectionsService.landlordBlockedDates, payload)
  }

  async deleteLandlordInspectionBlockedDateService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      InspectionsService.landlordBlockedDateById(id),
      null,
    )
  }

  async updateLandlordListingInspectionOptionsService(
    id: string,
    payload: UpdateListingInspectionOptionsPayload,
  ) {
    return await authorizedRequest<
      UpdateListingInspectionOptionsPayload,
      APISuccessResponse<unknown>
    >('PATCH', InspectionsService.landlordListingOptions(id), payload)
  }

  async getLandlordInspectionsService(params?: InspectionsQueryParams) {
    const url = `${InspectionsService.landlordInspections}${this.buildQuery(params as Record<string, string | undefined>)}`
    return await authorizedRequest<null, APISuccessResponse<InspectionDto[]>>('GET', url, null)
  }

  async getLandlordInspectionByIdService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<InspectionDto>>(
      'GET',
      InspectionsService.landlordInspectionById(id),
      null,
    )
  }

  async confirmLandlordInspectionService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordConfirm(id),
      {},
    )
  }

  async declineLandlordInspectionService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordDecline(id),
      payload ?? {},
    )
  }

  async rescheduleLandlordInspectionService(id: string, payload: RescheduleInspectionPayload) {
    return await authorizedRequest<RescheduleInspectionPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordReschedule(id),
      payload,
    )
  }

  async acceptLandlordRescheduleService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordRescheduleAccept(id),
      {},
    )
  }

  async rejectLandlordRescheduleService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordRescheduleReject(id),
      payload ?? {},
    )
  }

  async cancelLandlordInspectionService(id: string, payload?: InspectionReasonPayload) {
    return await authorizedRequest<InspectionReasonPayload, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordCancel(id),
      payload ?? {},
    )
  }

  async updateLandlordVirtualDetailsService(id: string, payload: UpdateVirtualDetailsPayload) {
    return await authorizedRequest<UpdateVirtualDetailsPayload, APISuccessResponse<InspectionDto>>(
      'PATCH',
      InspectionsService.landlordVirtualDetails(id),
      payload,
    )
  }

  async completeLandlordInspectionService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordComplete(id),
      {},
    )
  }

  async noShowLandlordInspectionService(id: string) {
    return await authorizedRequest<Record<string, never>, APISuccessResponse<InspectionDto>>(
      'POST',
      InspectionsService.landlordNoShow(id),
      {},
    )
  }

  async updateLandlordInspectionFeeService(id: string, payload: UpdateInspectionFeePayload) {
    return await authorizedRequest<UpdateInspectionFeePayload, APISuccessResponse<InspectionDto>>(
      'PATCH',
      InspectionsService.landlordFee(id),
      payload,
    )
  }
}
