import { createFileRoute } from '@tanstack/react-router'
import AuctionBetPage from '@pages/auction-bet/auction-bet.component'

export const Route = createFileRoute('/auctions/$uuid/bet')({
  component: AuctionBetPage,
})
