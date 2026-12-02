import { authorizedRequest, unauthorizedRequest } from './axios'
import type {
  APISuccessResponse,
  CreateSeekerReviewPayload,
  ReplyReviewPayload,
  ReviewDto,
  ReviewsListResponseDto,
  ReviewsQueryParams,
  UpdateSeekerReviewPayload,
} from './types'

export class ReviewsService {
  // ── Public ─────────────────────────────────────────────────────────────────
  static listingReviews = (id: string) => `/listings/${id}/reviews`
  static listerReviews = (listerType: string, listerId: string) =>
    `/listers/${listerType}/${listerId}/reviews`

  // ── Seekers ────────────────────────────────────────────────────────────────
  static seekerReviews = '/seekers/reviews'
  static seekerReviewById = (id: string) => `/seekers/reviews/${id}`

  // ── Agents ─────────────────────────────────────────────────────────────────
  static agentReviews = '/agents/reviews'
  static agentReviewReply = (id: string) => `/agents/reviews/${id}/reply`

  // ── Landlords ──────────────────────────────────────────────────────────────
  static landlordReviews = '/landlords/reviews'
  static landlordReviewReply = (id: string) => `/landlords/reviews/${id}/reply`

  private buildQuery(params?: ReviewsQueryParams): string {
    if (!params) return ''
    const sp = new URLSearchParams()
    if (params.page !== undefined) sp.set('page', String(params.page))
    if (params.per_page !== undefined) sp.set('per_page', String(params.per_page))
    if (params.rating !== undefined) sp.set('rating', String(params.rating))
    const qs = sp.toString()
    return qs ? `?${qs}` : ''
  }

  // ── Public Methods ─────────────────────────────────────────────────────────
  async getListingReviewsService(id: string, params?: ReviewsQueryParams) {
    const url = `${ReviewsService.listingReviews(id)}${this.buildQuery(params)}`
    return await unauthorizedRequest<
      null,
      APISuccessResponse<ReviewsListResponseDto | ReviewDto[]>
    >('GET', url)
  }

  async getListerReviewsService(
    listerType: string,
    listerId: string,
    params?: ReviewsQueryParams,
  ) {
    const url = `${ReviewsService.listerReviews(listerType, listerId)}${this.buildQuery(params)}`
    return await unauthorizedRequest<
      null,
      APISuccessResponse<ReviewsListResponseDto | ReviewDto[]>
    >('GET', url)
  }

  // ── Seeker Methods ─────────────────────────────────────────────────────────
  async getSeekerReviewsService(params?: ReviewsQueryParams) {
    const url = `${ReviewsService.seekerReviews}${this.buildQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<ReviewsListResponseDto | ReviewDto[]>>(
      'GET',
      url,
      null,
    )
  }

  async createSeekerReviewService(payload: CreateSeekerReviewPayload) {
    return await authorizedRequest<CreateSeekerReviewPayload, APISuccessResponse<ReviewDto>>(
      'POST',
      ReviewsService.seekerReviews,
      payload,
    )
  }

  async updateSeekerReviewService(id: string, payload: UpdateSeekerReviewPayload) {
    return await authorizedRequest<UpdateSeekerReviewPayload, APISuccessResponse<ReviewDto>>(
      'PATCH',
      ReviewsService.seekerReviewById(id),
      payload,
    )
  }

  async deleteSeekerReviewService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      ReviewsService.seekerReviewById(id),
      null,
    )
  }

  // ── Agent Methods ──────────────────────────────────────────────────────────
  async getAgentReviewsService(params?: ReviewsQueryParams) {
    const url = `${ReviewsService.agentReviews}${this.buildQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<ReviewsListResponseDto | ReviewDto[]>>(
      'GET',
      url,
      null,
    )
  }

  async replyAgentReviewService(id: string, payload: ReplyReviewPayload) {
    return await authorizedRequest<ReplyReviewPayload, APISuccessResponse<ReviewDto>>(
      'POST',
      ReviewsService.agentReviewReply(id),
      payload,
    )
  }

  async deleteAgentReviewReplyService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      ReviewsService.agentReviewReply(id),
      null,
    )
  }

  // ── Landlord Methods ───────────────────────────────────────────────────────
  async getLandlordReviewsService(params?: ReviewsQueryParams) {
    const url = `${ReviewsService.landlordReviews}${this.buildQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<ReviewsListResponseDto | ReviewDto[]>>(
      'GET',
      url,
      null,
    )
  }

  async replyLandlordReviewService(id: string, payload: ReplyReviewPayload) {
    return await authorizedRequest<ReplyReviewPayload, APISuccessResponse<ReviewDto>>(
      'POST',
      ReviewsService.landlordReviewReply(id),
      payload,
    )
  }

  async deleteLandlordReviewReplyService(id: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      ReviewsService.landlordReviewReply(id),
      null,
    )
  }
}
