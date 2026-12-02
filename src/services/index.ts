import { AgentsService } from './agents.services'
import { FavoritesService } from './favorites.services'
import { InquiriesMessagingService } from './inquires&messaging.services'
import { InspectionsService } from './inspections.services'
import { LandlordsService } from './landlords.services'
import { ListingsService } from './listings.services'
import { MarketplaceService } from './marketplace.services'
import { NotificationService } from './notification.services'
import { ReportsService } from './reports.services'
import { ReviewsService } from './reviews.services'
import { SeekersService } from './seekers.services'

export const seekersService = new SeekersService()
export const agentsService = new AgentsService()
export const landlordsService = new LandlordsService()
export const marketplaceService = new MarketplaceService()
export const listingsService = new ListingsService()
export const inspectionsService = new InspectionsService()
export const favoritesService = new FavoritesService()
export const notificationService = new NotificationService()
export const reviewsService = new ReviewsService()
export const reportsService = new ReportsService()
export const inquiriesMessagingService = new InquiriesMessagingService()

export {
  AgentsService,
  FavoritesService,
  InquiriesMessagingService,
  InspectionsService,
  LandlordsService,
  ListingsService,
  MarketplaceService,
  NotificationService,
  ReportsService,
  ReviewsService,
  SeekersService,
}
export * from './types'
