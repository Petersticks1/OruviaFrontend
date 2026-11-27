import { QUERY_KEYS as SEEKER_QUERY_KEYS, UseGetSeekerMeQuery } from './seekers'
import {
  QUERY_KEYS as AGENT_QUERY_KEYS,
  UseGetAgentKycQuery,
  UseGetAgentMeQuery,
} from './agents'
import {
  QUERY_KEYS as LANDLORD_QUERY_KEYS,
  UseGetLandlordKycQuery,
  UseGetLandlordMeQuery,
} from './landlords'
import {
  QUERY_KEYS as MARKETPLACE_QUERY_KEYS,
  UseGetLocationsQuery,
  UseGetPropertyTypesQuery,
  UseGetMarketplaceListingsQuery,
  UseGetMarketplaceListingByIdOrSlugQuery,
} from './marketplace'
import {
  QUERY_KEYS as LISTING_QUERY_KEYS,
  UseGetAgentListingsQuery,
  UseGetAgentListingByIdQuery,
  UseGetLandlordListingsQuery,
  UseGetLandlordListingByIdQuery,
} from './listing'
import {
  QUERY_KEYS as INSPECTION_QUERY_KEYS,
  UseGetListingInspectionSlotsQuery,
  UseGetSeekerInspectionsQuery,
  UseGetSeekerInspectionByIdQuery,
  UseGetAgentInspectionSettingsQuery,
  UseGetAgentInspectionAvailabilityQuery,
  UseGetAgentInspectionBlockedDatesQuery,
  UseGetAgentInspectionsQuery,
  UseGetAgentInspectionByIdQuery,
  UseGetLandlordInspectionSettingsQuery,
  UseGetLandlordInspectionAvailabilityQuery,
  UseGetLandlordInspectionBlockedDatesQuery,
  UseGetLandlordInspectionsQuery,
  UseGetLandlordInspectionByIdQuery,
} from './inspection'

import {
  QUERY_KEYS as FAVORITES_QUERY_KEYS,
  UseGetSeekerFavoritesQuery,
} from './favorites'
import {
  QUERY_KEYS as NOTIFICATION_QUERY_KEYS,
  UseGetSeekerNotificationsQuery,
  UseGetSeekerNotificationUnreadCountQuery,
  UseGetAgentNotificationsQuery,
  UseGetAgentNotificationUnreadCountQuery,
  UseGetLandlordNotificationsQuery,
  UseGetLandlordNotificationUnreadCountQuery,
} from './notification'

export const QUERY_KEYS = {
  ...SEEKER_QUERY_KEYS,
  ...AGENT_QUERY_KEYS,
  ...LANDLORD_QUERY_KEYS,
  ...MARKETPLACE_QUERY_KEYS,
  ...LISTING_QUERY_KEYS,
  ...INSPECTION_QUERY_KEYS,
  ...FAVORITES_QUERY_KEYS,
  ...NOTIFICATION_QUERY_KEYS,
} as const

export {
  SEEKER_QUERY_KEYS,
  AGENT_QUERY_KEYS,
  LANDLORD_QUERY_KEYS,
  MARKETPLACE_QUERY_KEYS,
  LISTING_QUERY_KEYS,
  INSPECTION_QUERY_KEYS,
  FAVORITES_QUERY_KEYS,
  NOTIFICATION_QUERY_KEYS,
  UseGetSeekerMeQuery,
  UseGetAgentMeQuery,
  UseGetAgentKycQuery,
  UseGetLandlordMeQuery,
  UseGetLandlordKycQuery,
  UseGetLocationsQuery,
  UseGetPropertyTypesQuery,
  UseGetMarketplaceListingsQuery,
  UseGetMarketplaceListingByIdOrSlugQuery,
  UseGetAgentListingsQuery,
  UseGetAgentListingByIdQuery,
  UseGetLandlordListingsQuery,
  UseGetLandlordListingByIdQuery,
  UseGetListingInspectionSlotsQuery,
  UseGetSeekerInspectionsQuery,
  UseGetSeekerInspectionByIdQuery,
  UseGetAgentInspectionSettingsQuery,
  UseGetAgentInspectionAvailabilityQuery,
  UseGetAgentInspectionBlockedDatesQuery,
  UseGetAgentInspectionsQuery,
  UseGetAgentInspectionByIdQuery,
  UseGetLandlordInspectionSettingsQuery,
  UseGetLandlordInspectionAvailabilityQuery,
  UseGetLandlordInspectionBlockedDatesQuery,
  UseGetLandlordInspectionsQuery,
  UseGetLandlordInspectionByIdQuery,
  UseGetSeekerFavoritesQuery,
  UseGetSeekerNotificationsQuery,
  UseGetSeekerNotificationUnreadCountQuery,
  UseGetAgentNotificationsQuery,
  UseGetAgentNotificationUnreadCountQuery,
  UseGetLandlordNotificationsQuery,
  UseGetLandlordNotificationUnreadCountQuery,
}
