import { useQuery } from '@tanstack/react-query'
import { favoritesService } from '../index'
import { useOruviaAppSelector } from '../../Redux/store'
import type { SeekerFavoritesQueryParams } from '../types'

export const QUERY_KEYS = {
  GET_SEEKER_FAVORITES: 'getSeekerFavorites',
} as const

export const UseGetSeekerFavoritesQuery = (
  params?: SeekerFavoritesQueryParams,
  enabled: boolean = true,
) => {
  const token = useOruviaAppSelector((state) => state.auth.token)
  const {
    data: seekerFavoritesData,
    isLoading: seekerFavoritesIsLoading,
    isFetching: seekerFavoritesIsFetching,
    isError: seekerFavoritesIsError,
    refetch: refetchSeekerFavorites,
  } = useQuery({
    queryKey: [QUERY_KEYS.GET_SEEKER_FAVORITES, params],
    queryFn: async () => await favoritesService.getSeekerFavoritesService(params),
    enabled: !!token && enabled,
  })

  return {
    seekerFavoritesData,
    seekerFavoritesIsLoading,
    seekerFavoritesIsFetching,
    seekerFavoritesIsError,
    refetchSeekerFavorites,
  }
}
