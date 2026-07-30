import { createFileRoute } from '@tanstack/react-router'
import AuctionDetailPage from '@pages/auction-detail/auction-detail.component'

export const Route = createFileRoute('/auctions/$uuid')({
  component: AuctionDetailPage,
})
