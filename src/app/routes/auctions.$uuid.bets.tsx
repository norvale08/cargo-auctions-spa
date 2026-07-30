import { createFileRoute } from '@tanstack/react-router'
import AuctionBetsPage from '@pages/auction-bets/auction-bets.component'

export const Route = createFileRoute('/auctions/$uuid/bets')({
  component: AuctionBetsPage,
})
