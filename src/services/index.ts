import { AgentsService } from './agents.services'
import { FavoritesService } from './favorites.services'
import { InspectionsService } from './inspections.services'
import { LandlordsService } from './landlords.services'
import { ListingsService } from './listings.services'
import { MarketplaceService } from './marketplace.services'
import { NotificationService } from './notification.services'
import { SeekersService } from './seekers.services'

export const seekersService = new SeekersService()
export const agentsService = new AgentsService()
export const landlordsService = new LandlordsService()
export const marketplaceService = new MarketplaceService()
export const listingsService = new ListingsService()
export const inspectionsService = new InspectionsService()
export const favoritesService = new FavoritesService()
export const notificationService = new NotificationService()

export {
  AgentsService,
  FavoritesService,
  InspectionsService,
  LandlordsService,
  ListingsService,
  MarketplaceService,
  NotificationService,
  SeekersService,
}
export * from './types'
