import { createFileRoute } from '@tanstack/react-router'
import AuctionListPage from '@pages/auctions-list/auction-list.component'

export const Route = createFileRoute('/')({
  component: AuctionListPage,
})
