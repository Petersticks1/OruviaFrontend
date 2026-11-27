import { useMutation, useQueryClient } from '@tanstack/react-query'
import { favoritesService } from '../index'
import { QUERY_KEYS as FAVORITES_QUERY_KEYS } from '../queries/favorites'
import type { FavoriteListingPayload } from '../types'
import { getApiErrorMessage } from '../utils'
import { showOruviaToast } from '../../utils/toast'

// POST /seekers/favorites
export const UseSaveSeekerFavoriteMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: FavoriteListingPayload) =>
      await favoritesService.saveSeekerFavoriteService(payload),
    onSuccess: (data) => {
      showOruviaToast('success', data?.message || 'Property saved to wishlist!')
      void queryClient.invalidateQueries({
        queryKey: [FAVORITES_QUERY_KEYS.GET_SEEKER_FAVORITES],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to save property to wishlist.'))
    },
  })
}

// POST /seekers/favorites/toggle
export const UseToggleSeekerFavoriteMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: FavoriteListingPayload) =>
      await favoritesService.toggleSeekerFavoriteService(payload),
    onSuccess: (data) => {
      const isFavorited = data?.data?.is_favorited
      showOruviaToast(
        isFavorited ? 'success' : 'info',
        data?.message || (isFavorited ? 'Saved to wishlist!' : 'Removed from wishlist.'),
      )
      void queryClient.invalidateQueries({
        queryKey: [FAVORITES_QUERY_KEYS.GET_SEEKER_FAVORITES],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to update wishlist.'))
    },
  })
}

// DELETE /seekers/favorites/{listingId}
export const UseRemoveSeekerFavoriteMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (listingId: string) =>
      await favoritesService.removeSeekerFavoriteService(listingId),
    onSuccess: (data) => {
      showOruviaToast('info', data?.message || 'Removed from wishlist.')
      void queryClient.invalidateQueries({
        queryKey: [FAVORITES_QUERY_KEYS.GET_SEEKER_FAVORITES],
      })
    },
    onError: (error: unknown) => {
      showOruviaToast('error', getApiErrorMessage(error, 'Failed to remove from wishlist.'))
    },
  })
}
