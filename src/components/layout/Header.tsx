import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import oruviaLogoUrl from '@/assets/Oruvia-Assets-v2/logo.svg'
import { KycRequiredModal } from '@/components/shared/KycRequiredModal'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Counter } from '@/components/ui/Counter'
import { Divider } from '@/components/ui/Divider'
import { Icon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { Popover } from '@/components/ui/Popover'
import { RangeSlider } from '@/components/ui/RangeSlider'
import { Select } from '@/components/ui/Select'
import { mapProfileDtoToDomain } from '@/features/listings/api/mappers'
import { cn } from '@/lib/cn'
import { formatCompactNaira } from '@/lib/formatters'
import {
  UseGetAgentInquiryUnreadCountQuery,
  UseGetAgentKycQuery,
  UseGetAgentMeQuery,
  UseGetAgentNotificationUnreadCountQuery,
  UseGetLandlordInquiryUnreadCountQuery,
  UseGetLandlordKycQuery,
  UseGetLandlordMeQuery,
  UseGetLandlordNotificationUnreadCountQuery,
  UseGetLocationsQuery,
  UseGetSeekerInquiryUnreadCountQuery,
  UseGetSeekerMeQuery,
  UseGetSeekerNotificationUnreadCountQuery,
} from '@/services/queries'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { updateUserProfile } from '@/store/slices/authSlice'
import {
  resetSearchFilters,
  setBedsFilter,
  setCitySlugFilter,
  setListingTypeFilter,
  setLocationFilter,
  setPriceRangeFilter,
} from '@/store/slices/searchFiltersSlice'
import { setFilterModalOpen, setMobileSearchOpen } from '@/store/slices/uiSlice'
import { performFullLogout } from '@/utils/logout'

function OruviaLogo() {
  return (
    <img
      src={oruviaLogoUrl}
      alt="Oruvia"
      className="h-8 w-auto shrink-0 object-contain"
    />
  )
}

export function Header() {
  const [isCompact, setIsCompact] = useState(false)
  const [expandedSearchPanel, setExpandedSearchPanel] = useState(false)
  const [kycModalOpen, setKycModalOpen] = useState(false)
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isHome = pathname === '/'

  const user = useAppSelector((state) => state.auth.user)
  const token = useAppSelector((state) => state.auth.token)
  const filters = useAppSelector((state) => state.searchFilters)
  const savedCount = useAppSelector((state) => state.ui.savedListingIds.length)

  const { locationsData } = UseGetLocationsQuery()
  const statesWithCities = locationsData?.data ?? []
  const cityOptions = statesWithCities.flatMap((state) =>
    state.cities.map((city) => ({
      slug: city.slug,
      label: `${city.name}, ${state.name}`,
      cityName: city.name,
    })),
  )

  const { seekerMeData } = UseGetSeekerMeQuery(Boolean(token) && user?.role === 'seeker')
  const { agentMeData } = UseGetAgentMeQuery(Boolean(token) && user?.role === 'agent')
  const { landlordMeData } = UseGetLandlordMeQuery(Boolean(token) && user?.role === 'landlord')
  const { agentKycData } = UseGetAgentKycQuery(Boolean(token) && user?.role === 'agent')
  const { landlordKycData } = UseGetLandlordKycQuery(Boolean(token) && user?.role === 'landlord')

  const { seekerUnreadCountData } = UseGetSeekerNotificationUnreadCountQuery(
    Boolean(token) && user?.role === 'seeker',
  )
  const { agentUnreadCountData } = UseGetAgentNotificationUnreadCountQuery(
    Boolean(token) && user?.role === 'agent',
  )
  const { landlordUnreadCountData } = UseGetLandlordNotificationUnreadCountQuery(
    Boolean(token) && user?.role === 'landlord',
  )

  const unreadNotificationCount =
    user?.role === 'landlord'
      ? (landlordUnreadCountData?.data?.unread_count ?? 0)
      : user?.role === 'agent'
        ? (agentUnreadCountData?.data?.unread_count ?? 0)
        : (seekerUnreadCountData?.data?.unread_count ?? 0)

  const { seekerInquiryUnreadCountData } = UseGetSeekerInquiryUnreadCountQuery(
    Boolean(token) && user?.role === 'seeker',
  )
  const { agentInquiryUnreadCountData } = UseGetAgentInquiryUnreadCountQuery(
    Boolean(token) && user?.role === 'agent',
  )
  const { landlordInquiryUnreadCountData } = UseGetLandlordInquiryUnreadCountQuery(
    Boolean(token) && user?.role === 'landlord',
  )

  const unreadInquiryCount =
    user?.role === 'landlord'
      ? (landlordInquiryUnreadCountData?.data?.unread_count ?? 0)
      : user?.role === 'agent'
        ? (agentInquiryUnreadCountData?.data?.unread_count ?? 0)
        : (seekerInquiryUnreadCountData?.data?.unread_count ?? 0)

  const isLister = Boolean(user && (user.role === 'agent' || user.role === 'landlord'))
  const isListerVerified = Boolean(
    (user?.role === 'landlord'
      ? landlordKycData?.data?.is_verified
      : agentKycData?.data?.is_verified) ?? user?.verified,
  )

  const handleListPropertyClick = () => {
    if (!isLister) {
      navigate({ to: '/signup' })
      return
    }
    if (!isListerVerified) {
      setKycModalOpen(true)
      return
    }
    navigate({ to: '/dashboard/listings/new' })
  }

  useEffect(() => {
    const profileDto = seekerMeData?.data ?? agentMeData?.data ?? landlordMeData?.data
    if (profileDto) {
      dispatch(updateUserProfile(mapProfileDtoToDomain(profileDto)))
    }
  }, [seekerMeData, agentMeData, landlordMeData, dispatch])

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 48) {
        setIsCompact(true)
      } else if (window.scrollY < 16) {
        setIsCompact(false)
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearchSubmit = () => {
    setExpandedSearchPanel(false)
    navigate({ to: '/search' })
  }

  const priceSummary =
    filters.minPrice === 0 && filters.maxPrice >= 150_000_000
      ? 'Any price'
      : `${formatCompactNaira(filters.minPrice)}–${formatCompactNaira(filters.maxPrice)}`

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur-md transition-shadow duration-200">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        {/* Brand Logo */}
        <Link
          to="/"
          className="hidden md:inline-flex items-center gap-2 rounded-[var(--radius-sm)] py-1 pr-2"
          aria-label="Oruvia home — your path to a roof"
        >
          <OruviaLogo />
        </Link>

        {/* Mobile Full-Width Search Pill (<768px) */}
        <div className="flex flex-1 items-center gap-2 md:hidden">
          {!isHome ? (
            <button
              type="button"
              onClick={() => {
                if (window.history.length > 1) {
                  window.history.back()
                } else {
                  navigate({ to: '/' })
                }
              }}
              aria-label="Navigate back"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-900 shadow-[var(--shadow-card)] active:scale-95 transition-transform cursor-pointer"
            >
              <Icon name="chevronLeft" size={20} />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => dispatch(setMobileSearchOpen(true))}
            className="flex flex-1 items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-2 text-left shadow-[var(--shadow-card)] transition-shadow active:scale-[0.99] cursor-pointer min-w-0"
          >
            <Icon name="search" size={17} className="text-brand-500 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-ink-900">
                {filters.location || 'Search city or area...'}
              </p>
              <p className="truncate text-[10px] text-ink-500">
                {filters.type === 'all' ? 'Rent or Buy' : `For ${filters.type}`} · {priceSummary} ·{' '}
                {filters.beds > 0 ? `${filters.beds}+ beds` : 'Any beds'}
              </p>
            </div>
          </button>

          <button
            type="button"
            aria-label="Open filters"
            onClick={() => dispatch(setFilterModalOpen(true))}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-900 shadow-[var(--shadow-card)] cursor-pointer active:scale-95 transition-transform"
          >
            <Icon name="filter" size={18} />
          </button>

          {user ? (
            <Link
              to="/profile/$userId"
              params={{ userId: user.id }}
              aria-label="View Profile details"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-900 shadow-[var(--shadow-card)] cursor-pointer overflow-hidden p-0.5 active:scale-95 transition-transform"
            >
              <Avatar name={user.name} src={user.avatarUrl} verified={user.verified} size="sm" />
            </Link>
          ) : (
            <Link
              to="/login"
              aria-label="Log in"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink-700 shadow-[var(--shadow-card)] cursor-pointer active:scale-95 transition-transform"
            >
              <Icon name="user" size={18} />
            </Link>
          )}
        </div>

        {/* Desktop Centered Pill Search Bar (Location | Type | Price | Beds) */}
        <div className="hidden md:flex items-center justify-center flex-1 max-w-2xl">
          <div
            className={cn(
              'flex items-center rounded-full border border-line bg-surface shadow-[var(--shadow-card)] transition-all duration-200 hover:shadow-[var(--shadow-hover)]',
              isCompact ? 'py-1 pl-4 pr-1.5 scale-[0.96]' : 'py-1.5 pl-5 pr-2',
            )}
          >
            <button
              type="button"
              onClick={() => setExpandedSearchPanel((prev) => !prev)}
              className="flex flex-col text-left pr-4 border-r border-line cursor-pointer"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-900">
                Location
              </span>
              <span className="text-xs font-medium text-ink-500 truncate max-w-32">
                {filters.location || 'Anywhere'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setExpandedSearchPanel((prev) => !prev)}
              className="flex flex-col text-left px-4 border-r border-line cursor-pointer"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-900">
                Type
              </span>
              <span className="text-xs font-medium capitalize text-ink-500">
                {filters.type === 'all' ? 'Rent or Sale' : `For ${filters.type}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setExpandedSearchPanel((prev) => !prev)}
              className="flex flex-col text-left px-4 border-r border-line cursor-pointer"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-900">
                Price
              </span>
              <span className="text-xs font-medium text-ink-500">{priceSummary}</span>
            </button>

            <button
              type="button"
              onClick={() => setExpandedSearchPanel((prev) => !prev)}
              className="flex flex-col text-left pl-4 pr-3 cursor-pointer"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-900">
                Beds
              </span>
              <span className="text-xs font-medium text-ink-500">
                {filters.beds > 0 ? `${filters.beds}+ beds` : 'Any beds'}
              </span>
            </button>

            <button
              type="button"
              aria-label="Search properties"
              onClick={handleSearchSubmit}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-surface transition-colors hover:bg-brand-600 cursor-pointer"
            >
              <Icon name="search" size={16} />
            </button>
          </div>
        </div>

        {/* Right Actions: List a property, Notification Bell, User Menu Pill */}
        <div className="hidden md:flex items-center gap-2">
          {user?.role !== 'seeker' ? (
            <button
              type="button"
              onClick={handleListPropertyClick}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-ink-900 transition-colors hover:bg-surface-muted cursor-pointer"
            >
              List a property
            </button>
          ) : null}

          {user ? (
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-surface-muted hover:text-ink-900"
            >
              <Icon name="bell" size={20} />
              {unreadNotificationCount > 0 ? (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-surface">
                  {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                </span>
              ) : null}
            </Link>
          ) : null}

          <Popover
            align="right"
            trigger={({ open, toggle, setTriggerEl }) => (
              <button
                ref={setTriggerEl}
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="Account menu"
                onClick={toggle}
                className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1.5 pl-3 pr-1.5 transition-shadow hover:shadow-[var(--shadow-card)] cursor-pointer"
              >
                <Icon name="menu" size={18} className="text-ink-700" />
                {user ? (
                  <Avatar name={user.name} src={user.avatarUrl} verified={user.verified} size="xs" />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-300 text-surface">
                    <Icon name="user" size={16} />
                  </span>
                )}
              </button>
            )}
          >
            {({ close }) => (
              <div className="w-64 space-y-1 py-1 text-sm">
                {user ? (
                  <div className="px-3 py-2 border-b border-line">
                    <p className="font-bold text-ink-900 truncate">{user.name}</p>
                    <p className="text-xs text-ink-500 capitalize">
                      Role: {user.role} {user.verified ? '· Verified' : ''}
                    </p>
                  </div>
                ) : null}

                {user ? (
                  <>
                    {user.role === 'seeker' ? (
                      <Link
                        to="/saved"
                        onClick={close}
                        className="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 font-medium text-ink-900 hover:bg-surface-muted"
                      >
                        <span>Saved Wishlists</span>
                        {savedCount > 0 ? (
                          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-600">
                            {savedCount}
                          </span>
                        ) : null}
                      </Link>
                    ) : null}
                    <Link
                      to="/inspections"
                      onClick={close}
                      className="block rounded-[var(--radius-sm)] px-3 py-2 font-medium text-ink-900 hover:bg-surface-muted"
                    >
                      Inspections
                    </Link>
                    <Link
                      to="/inbox"
                      onClick={close}
                      className="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 font-medium text-ink-900 hover:bg-surface-muted"
                    >
                      <span>Messages & Inquiries</span>
                      {unreadInquiryCount > 0 ? (
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-600">
                          {unreadInquiryCount}
                        </span>
                      ) : null}
                    </Link>

                    {user.role === 'agent' || user.role === 'landlord' ? (
                      <>
                        <Link
                          to="/dashboard"
                          onClick={close}
                          className="block rounded-[var(--radius-sm)] px-3 py-2 font-medium text-ink-900 hover:bg-surface-muted"
                        >
                          Lister Dashboard
                        </Link>
                        <Link
                          to="/verify"
                          onClick={close}
                          className="block rounded-[var(--radius-sm)] px-3 py-2 font-medium text-ink-900 hover:bg-surface-muted"
                        >
                          KYC Verification
                        </Link>
                      </>
                    ) : null}

                    {user.role === 'admin' ? (
                      <Link
                        to="/admin"
                        onClick={close}
                        className="block rounded-[var(--radius-sm)] px-3 py-2 font-semibold text-brand-600 hover:bg-brand-50"
                      >
                        Admin Moderation
                      </Link>
                    ) : null}

                    <Divider />
                    <Link
                      to="/profile/$userId"
                      params={{ userId: user.id }}
                      onClick={close}
                      className="block rounded-[var(--radius-sm)] px-3 py-2 text-ink-700 hover:bg-surface-muted"
                    >
                      Profile & Settings
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        performFullLogout()
                        close()
                        navigate({ to: '/' })
                      }}
                      className="w-full text-left rounded-[var(--radius-sm)] px-3 py-2 font-medium text-danger hover:bg-surface-muted cursor-pointer"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={close}
                      className="block rounded-[var(--radius-sm)] px-3 py-2 font-semibold text-ink-900 hover:bg-surface-muted"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={close}
                      className="block rounded-[var(--radius-sm)] px-3 py-2 text-ink-700 hover:bg-surface-muted"
                    >
                      Sign up
                    </Link>
                    <Divider />
                    <Link
                      to="/search"
                      onClick={close}
                      className="block rounded-[var(--radius-sm)] px-3 py-2 text-ink-700 hover:bg-surface-muted"
                    >
                      Explore Properties
                    </Link>
                  </>
                )}
              </div>
            )}
          </Popover>
        </div>
      </div>

      {/* Desktop Expandable Quick Search Panel */}
      {expandedSearchPanel ? (
        <div className="hidden md:block border-t border-line bg-surface shadow-[var(--shadow-hover)]">
          <div className="mx-auto max-w-4xl px-6 py-5 space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-700">
                  Location
                </label>
                <Input
                  leftIcon="location"
                  placeholder="Search city or neighbourhood..."
                  value={filters.location}
                  onChange={(e) => {
                    dispatch(setLocationFilter(e.target.value))
                    dispatch(setCitySlugFilter(''))
                  }}
                />
                {cityOptions.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {cityOptions.map((loc) => (
                      <button
                        key={loc.slug}
                        type="button"
                        onClick={() => {
                          dispatch(setLocationFilter(loc.cityName))
                          dispatch(setCitySlugFilter(loc.slug))
                        }}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                          filters.citySlug === loc.slug
                            ? 'bg-ink-900 text-surface'
                            : 'bg-surface-muted text-ink-700 hover:bg-line',
                        )}
                      >
                        {loc.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-700">
                  Listing Type
                </label>
                <Select
                  value={filters.type}
                  onChange={(e) =>
                    dispatch(setListingTypeFilter(e.target.value as 'all' | 'rent' | 'sale'))
                  }
                  options={[
                    { value: 'all', label: 'All (Rent & Sale)' },
                    { value: 'rent', label: 'For Rent (Annual / Monthly)' },
                    { value: 'sale', label: 'For Sale (Outright)' },
                  ]}
                />
                <div className="mt-3">
                  <Counter
                    label="Minimum Bedrooms"
                    value={filters.beds}
                    onChange={(val) => dispatch(setBedsFilter(val))}
                  />
                </div>
              </div>

              <div>
                <RangeSlider
                  min={0}
                  max={150_000_000}
                  step={500_000}
                  value={[filters.minPrice, filters.maxPrice]}
                  onChange={(range) => dispatch(setPriceRangeFilter(range))}
                  formatLabel={formatCompactNaira}
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => dispatch(resetSearchFilters())}
              >
                Reset all
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setExpandedSearchPanel(false)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon="search"
                  onClick={handleSearchSubmit}
                >
                  Search homes
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <KycRequiredModal
        open={kycModalOpen}
        onClose={() => setKycModalOpen(false)}
        onVerifiedContinue={() => navigate({ to: '/dashboard/listings/new' })}
      />
    </header>
  )
}
