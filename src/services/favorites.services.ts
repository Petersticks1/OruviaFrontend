import { authorizedRequest } from './axios'
import type {
  APISuccessResponse,
  FavoriteListingItemDto,
  FavoriteListingPayload,
  FavoriteMutationResultDto,
  SeekerFavoritesQueryParams,
} from './types'

export class FavoritesService {
  static seekerFavorites = '/seekers/favorites'
  static seekerFavoritesToggle = '/seekers/favorites/toggle'
  static seekerFavoriteByListingId = (listingId: string) => `/seekers/favorites/${listingId}`

  async getSeekerFavoritesService(params?: SeekerFavoritesQueryParams) {
    const sp = new URLSearchParams()
    if (params?.availability_status) sp.set('availability_status', params.availability_status)
    if (params?.page !== undefined) sp.set('page', String(params.page))
    if (params?.per_page !== undefined) sp.set('per_page', String(params.per_page))
    const qs = sp.toString()
    const url = qs
      ? `${FavoritesService.seekerFavorites}?${qs}`
      : FavoritesService.seekerFavorites

    return await authorizedRequest<null, APISuccessResponse<FavoriteListingItemDto[]>>(
      'GET',
      url,
      null,
    )
  }

  async saveSeekerFavoriteService(payload: FavoriteListingPayload) {
    return await authorizedRequest<
      FavoriteListingPayload,
      APISuccessResponse<FavoriteMutationResultDto>
    >('POST', FavoritesService.seekerFavorites, payload)
  }

  async toggleSeekerFavoriteService(payload: FavoriteListingPayload) {
    return await authorizedRequest<
      FavoriteListingPayload,
      APISuccessResponse<FavoriteMutationResultDto>
    >('POST', FavoritesService.seekerFavoritesToggle, payload)
  }

  async removeSeekerFavoriteService(listingId: string) {
    return await authorizedRequest<null, APISuccessResponse<{ message?: string }>>(
      'DELETE',
      FavoritesService.seekerFavoriteByListingId(listingId),
      null,
    )
  }
}
