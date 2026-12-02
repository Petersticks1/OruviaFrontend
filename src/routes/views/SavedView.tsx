import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { EmptyStateCard } from '@/components/cards/EmptyStateCard'
import { PropertyCard, PropertyCardSkeleton } from '@/components/cards/PropertyCard'
import { PageContainer } from '@/components/shared/PageContainer'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Tabs } from '@/components/ui/Tabs'
import { mapPropertyListingDtoToDomain } from '@/features/listings/api/mappers'
import { useFavorites } from '@/hooks/useFavorites'
import { UseGetMarketplaceListingsQuery } from '@/services/queries'
import type { FavoriteAvailabilityStatus, PropertyListingDto } from '@/services/types'

export default function SavedView() {
  const navigate = useNavigate()
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | FavoriteAvailabilityStatus>(
    'all',
  )

  const {
    savedIds,
    isSeeker,
    favoriteItems,
    isLoadingFavorites,
    removeFavorite,
  } = useFavorites(
    availabilityFilter === 'all'
      ? { page: 1, per_page: 50 }
      : { availability_status: availabilityFilter, page: 1, per_page: 50 },
  )

  const { marketplaceListingsData, marketplaceListingsIsLoading } = UseGetMarketplaceListingsQuery(
    { per_page: 100 },
    !isSeeker && savedIds.length > 0,
  )

  const savedListings = useMemo(() => {
    if (isSeeker) {
      return favoriteItems
        .map((item) => {
          const dto = (item.listing ?? item) as PropertyListingDto
          const resolvedId = item.listing?.id ?? item.listing_id ?? dto?.id
          if (!resolvedId) return null
          return mapPropertyListingDtoToDomain({ ...dto, id: resolvedId })
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
    }

    const raw = marketplaceListingsData?.data ?? []
    return raw
      .map(mapPropertyListingDtoToDomain)
      .filter((item) => savedIds.includes(item.id))
  }, [isSeeker, favoriteItems, marketplaceListingsData, savedIds])

  const isLoading = isSeeker
    ? isLoadingFavorites
    : marketplaceListingsIsLoading && savedIds.length > 0

  if (!isSeeker) {
    return (
      <PageContainer className="py-10 space-y-6">
        <EmptyStateCard
          icon="heart"
          title="Wishlists are for Seeker accounts"
          description="Sign in with a Seeker account to save properties and track your shortlisted homes."
          actionLabel="Explore homes"
          onAction={() => navigate({ to: '/' })}
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Wishlists"
        title={`Saved Properties (${isSeeker ? savedListings.length : savedIds.length})`}
        subtitle="Compare your shortlisted homes and request virtual or physical inspections when ready. Saved homes remain visible even if rented or sold."
      />

      {isSeeker ? (
        <Tabs
          items={[
            { id: 'all', label: 'All saved' },
            { id: 'available', label: 'Available' },
            { id: 'rented', label: 'Rented' },
            { id: 'sold', label: 'Sold' },
            { id: 'unavailable', label: 'Unavailable' },
          ]}
          activeId={availabilityFilter}
          onChange={(id) => setAvailabilityFilter(id as 'all' | FavoriteAvailabilityStatus)}
        />
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: Math.max(Math.min(savedIds.length, 4), 2) }, (_, idx) => (
            <PropertyCardSkeleton key={idx} />
          ))}
        </div>
      ) : savedListings.length === 0 ? (
        <EmptyStateCard
          icon="heart"
          title={
            availabilityFilter === 'all'
              ? 'No saved homes yet'
              : `No ${availabilityFilter} saved homes`
          }
          description="Tap the heart icon on any verified property to shortlist it here."
          actionLabel={availabilityFilter === 'all' ? 'Explore homes' : 'Show all saved'}
          onAction={() =>
            availabilityFilter === 'all' ? navigate({ to: '/' }) : setAvailabilityFilter('all')
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {savedListings.map((listing) => (
            <PropertyCard
              key={listing.id}
              listing={listing}
              isSaved
              onToggleSave={(id) => {
                void removeFavorite(id)
              }}
              onSelect={(id) =>
                navigate({ to: '/listing/$listingId', params: { listingId: id } })
              }
            />
          ))}
        </div>
      )}
    </PageContainer>
  )
}
