import { authorizedRequest } from './axios'
import type {
  APISuccessResponse,
  CreateReportPayload,
  ReportDto,
  ReportsQueryParams,
} from './types'

export class ReportsService {
  static seekerReports = '/seekers/reports'
  static agentReports = '/agents/reports'
  static landlordReports = '/landlords/reports'

  private buildQuery(params?: ReportsQueryParams): string {
    if (!params) return ''
    const sp = new URLSearchParams()
    if (params.status) sp.set('status', params.status)
    if (params.target_type) sp.set('target_type', params.target_type)
    if (params.page !== undefined) sp.set('page', String(params.page))
    if (params.per_page !== undefined) sp.set('per_page', String(params.per_page))
    const qs = sp.toString()
    return qs ? `?${qs}` : ''
  }

  // ── Seekers ────────────────────────────────────────────────────────────────
  async getSeekerReportsService(params?: ReportsQueryParams) {
    const url = `${ReportsService.seekerReports}${this.buildQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<ReportDto[]>>('GET', url, null)
  }

  async createSeekerReportService(payload: CreateReportPayload) {
    return await authorizedRequest<CreateReportPayload, APISuccessResponse<ReportDto>>(
      'POST',
      ReportsService.seekerReports,
      payload,
    )
  }

  // ── Agents ─────────────────────────────────────────────────────────────────
  async getAgentReportsService(params?: ReportsQueryParams) {
    const url = `${ReportsService.agentReports}${this.buildQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<ReportDto[]>>('GET', url, null)
  }

  async createAgentReportService(payload: CreateReportPayload) {
    return await authorizedRequest<CreateReportPayload, APISuccessResponse<ReportDto>>(
      'POST',
      ReportsService.agentReports,
      payload,
    )
  }

  // ── Landlords ──────────────────────────────────────────────────────────────
  async getLandlordReportsService(params?: ReportsQueryParams) {
    const url = `${ReportsService.landlordReports}${this.buildQuery(params)}`
    return await authorizedRequest<null, APISuccessResponse<ReportDto[]>>('GET', url, null)
  }

  async createLandlordReportService(payload: CreateReportPayload) {
    return await authorizedRequest<CreateReportPayload, APISuccessResponse<ReportDto>>(
      'POST',
      ReportsService.landlordReports,
      payload,
    )
  }
}
