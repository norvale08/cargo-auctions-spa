// @ts-nocheck
import { Route as rootRoute } from './app/routes/__root'
import { Route as indexRoute } from './app/routes/index'
import { Route as auctionsUuidRoute } from './app/routes/auctions.$uuid'
import { Route as auctionsUuidBetsRoute } from './app/routes/auctions.$uuid.bets'
import { Route as auctionsUuidBetRoute } from './app/routes/auctions.$uuid.bet'

const routeTree = rootRoute.addChildren([
  indexRoute,
  auctionsUuidRoute.addChildren([
    auctionsUuidBetsRoute,
    auctionsUuidBetRoute,
  ]),
])

export { routeTree }
