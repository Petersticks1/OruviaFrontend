import { useEffect, useMemo } from 'react'
import {
  UseRemoveSeekerFavoriteMutation,
  UseSaveSeekerFavoriteMutation,
  UseToggleSeekerFavoriteMutation,
} from '@/services/mutations'
import { UseGetSeekerFavoritesQuery } from '@/services/queries'
import type { FavoriteListingItemDto, SeekerFavoritesQueryParams } from '@/services/types'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { addToast, setSavedListings, toggleSavedListing } from '@/store/slices/uiSlice'

export function extractFavoriteListingId(item: FavoriteListingItemDto): string {
  return item.listing?.id ?? item.listing_id ?? item.id ?? ''
}

export function useFavorites(params?: SeekerFavoritesQueryParams) {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const token = useAppSelector((state) => state.auth.token)
  const savedIds = useAppSelector((state) => state.ui.savedListingIds)

  const isSeeker = Boolean(token && user?.role === 'seeker')

  const {
    seekerFavoritesData,
    seekerFavoritesIsLoading,
    seekerFavoritesIsFetching,
    refetchSeekerFavorites,
  } = UseGetSeekerFavoritesQuery(params ?? { page: 1, per_page: 50 }, isSeeker)

  const saveMutation = UseSaveSeekerFavoriteMutation()
  const toggleMutation = UseToggleSeekerFavoriteMutation()
  const removeMutation = UseRemoveSeekerFavoriteMutation()

  const favoriteItems = useMemo(
    () => seekerFavoritesData?.data ?? [],
    [seekerFavoritesData],
  )

  useEffect(() => {
    if (!isSeeker || !seekerFavoritesData?.data || params?.availability_status) return
    const ids = seekerFavoritesData.data
      .map(extractFavoriteListingId)
      .filter((id): id is string => Boolean(id))
    dispatch(setSavedListings(ids))
  }, [isSeeker, seekerFavoritesData, params?.availability_status, dispatch])

  const toggleFavorite = async (listingId: string) => {
    if (user && user.role !== 'seeker') {
      dispatch(
        addToast({
          title: 'Seeker feature',
          description: 'Wishlist saving is available for Seeker accounts.',
          tone: 'info',
        }),
      )
      return
    }

    dispatch(toggleSavedListing(listingId))

    if (isSeeker) {
      try {
        await toggleMutation.mutateAsync({ listing_id: listingId })
      } catch {
        // Revert optimistic toggle on failure
        dispatch(toggleSavedListing(listingId))
      }
    }
  }

  const saveFavorite = async (listingId: string) => {
    if (!isSeeker) {
      if (!savedIds.includes(listingId)) {
        dispatch(toggleSavedListing(listingId))
      }
      return
    }
    try {
      await saveMutation.mutateAsync({ listing_id: listingId })
    } catch {
      // Handled by mutation toast
    }
  }

  const removeFavorite = async (listingId: string) => {
    if (savedIds.includes(listingId)) {
      dispatch(toggleSavedListing(listingId))
    }
    if (isSeeker) {
      try {
        await removeMutation.mutateAsync(listingId)
      } catch {
        dispatch(toggleSavedListing(listingId))
      }
    }
  }

  return {
    savedIds,
    isSeeker,
    favoriteItems,
    isLoadingFavorites: seekerFavoritesIsLoading,
    isFetchingFavorites: seekerFavoritesIsFetching,
    refetchFavorites: refetchSeekerFavorites,
    toggleFavorite,
    saveFavorite,
    removeFavorite,
    isToggling: toggleMutation.isPending || removeMutation.isPending || saveMutation.isPending,
  }
}
