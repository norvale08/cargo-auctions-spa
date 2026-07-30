import type {
  AuctionListItem,
  AuctionShowResponse,
  BetItem,
  SetBetRequest,
} from '../schema'

// Mock data store for MSW
interface AuctionStore {
  auctions: Map<string, AuctionShowResponse>
  bets: Map<string, BetItem[]>
  nextBetId: number
}

const createStore = (): AuctionStore => ({
  auctions: new Map(),
  bets: new Map(),
  nextBetId: 1,
})

// Initialize with some mock data
const store = createStore()

// Helper to generate mock auction
const generateMockAuction = (id: number, uuid: string): AuctionShowResponse => ({
  main: {
    id,
    cargo_num: `0000000${id.toString().padStart(5, '0')}`,
    cargo_date: '2026-05-04T14:49:09',
    order_uid: uuid,
    auc_type: ['Request', 'Up', 'Down', 'FixPrice'][id % 4] as any,
    created_at: '2026-05-25T11:48:20',
  },
  organizer: {
    subscriber_id: 98,
    subscriber_code: '12345',
    infobase_code: 'RU_Cargo_01',
    organization_name: 'ЛИМ',
    organization_inn: '7703769184',
    organization_kpp: '770301001',
    organization_id: 340,
  },
  contacts: [
    {
      name: 'Иванов Иван Иванович',
      phone: '+79001234567',
      work_phone: null,
      uid: '550e8400-e29b-41d4-a716-446655440000',
      email: 'ivanov@example.com',
    },
  ],
  cargo: {
    price: '50000',
    currency: 643,
    is_international: false,
    distance: 1500,
    truck_count: 1,
    body_type: 'тентованный',
    temp_from: null,
    temp_to: null,
    conics: null,
    belts: null,
    adr: null,
    coupling: null,
    air_pass: null,
    low_loader: null,
    additional_load: null,
    containered: false,
    container_type: null,
    container_size: null,
    loading_types: {
      side: false,
      top: false,
      rear: true,
      full: false,
    },
    docs: {
      tir: false,
      cmr: true,
      t1: false,
      med: false,
    },
    car: {
      type: 'Тягач',
      weight: 20,
      volume: 82,
      width: 2.4,
      length: 13.6,
      height: 2.7,
    },
  },
  trading: {
    status: ['Planning', 'Auction', 'DeterminateWinner', 'WaitDeal', 'InProgress', 'Finished'][id % 6] as any,
    status_mobile: ['NotParticipating', 'Leading', 'Losing', 'Winner', 'Confirmed'][id % 5] as any,
    start_time: '2026-05-25T16:03:00',
    stop_time: '2026-05-25T16:18:00',
    bid_measurement_type: 'PerRoute',
    can_set_bet: id % 2 === 0,
    allow_counter_bets: true,
    hide_bets_history: false,
    hide_places: false,
    no_view_cargo_price: false,
    hide_points_address_and_contacts: false,
    is_bidder: id % 3 === 0,
    is_favorite: false,
    is_last_bet_with_vat: null,
    red_bet_with_vat: false,
    red_bet_no_vat: false,
    send_deal_before_load: false,
    chat_id: null,
    price: {
      start: 30000,
      start_no_vat: 25000,
      current: 30000 + id * 1000,
      current_no_vat: 24590.16 + id * 1000,
      available: 29000,
      available_no_vat: 24166,
      min: 20000,
      min_no_vat: 16666.67,
      max: 50000,
      max_no_vat: 41666.67,
      step: 500,
      step_no_vat: 416.67,
      price_per_km: 16.39,
    },
    your: {
      bet: id % 3 === 0,
      last_bet: id % 3 === 0 ? 30000 + id * 1000 : null,
      last_bet_with_vat: null,
      win: false,
    },
    settings: {
      prolong_after_bet: 10,
      winner_confirm: 1,
      winner_counter_mode: null,
      transmission_time_in: 24,
      coefficient: 10,
    },
  },
  payment: {
    condition: 'По оригиналам накладных (ТН, ТТН, CMR)',
    condition_predefined: 'ПоОригиналамНаладных',
    form: 'Безналичная с НДС',
    delay: 30,
    delay_type: 'CalendarDays',
    currency_code: '643',
    prepay: '0',
  },
  assembly: {
    num: null,
    date: null,
  },
  routes: [
    {
      row_num: 1,
      op_type: 'Loading',
      start_date: '2026-05-26T09:00:00',
      end_date: '2026-05-26T18:00:00',
      comment: null,
      contractor: '',
      contractor_inn: '',
      location: {
        city_name: 'Пермь',
        city_full_name: 'Пермь, Россия',
        city_gc_id: 59,
        loading_address: 'Транспортная 9',
        lon: 56.238,
        lat: 58.01,
      },
      cargo: {
        name: 'Мороженое',
        package_name: '',
        weight: '1.000',
        volume: '1.000',
        length: '0',
        width: '0',
        height: '0',
        oversized: false,
        package_amount: null,
      },
      contact: {
        name: '',
        phone: '',
      },
    },
    {
      row_num: 2,
      op_type: 'Unloading',
      start_date: '2026-05-27T09:00:00',
      end_date: '2026-05-27T18:00:00',
      comment: null,
      contractor: '',
      contractor_inn: '',
      location: {
        city_name: 'Москва',
        city_full_name: 'Москва, Россия',
        city_gc_id: 100,
        loading_address: 'Ленина 1',
        lon: 37.618,
        lat: 55.753,
      },
      cargo: {
        name: 'Мороженое',
        package_name: '',
        weight: '1.000',
        volume: '1.000',
        length: '0',
        width: '0',
        height: '0',
        oversized: false,
        package_amount: null,
      },
      contact: {
        name: '',
        phone: '',
      },
    },
  ],
  admitted_organizations: [
    {
      id: 14,
      inn: '9616244307',
      is_main: true,
      name: 'ООО Перевозчик',
      full_name: 'Общество с ограниченной ответственностью Перевозчик',
      site: null,
      subscriber_id: 13,
      subscriber_code: '54321',
      subscriber_role: null,
      infobase_code: 'RU_Cargo_01',
      infobase_address: null,
      nalog_key: null,
      hide_me: false,
      current_vat_rate: '20',
    },
  ],
  hide_bets_history: false,
})

// Initialize store with mock auctions
const mockUuids = [
  '3a05d045-0e67-4f85-b20a-de81d18bba7a',
  '4b06e156-1f78-5g96-c31b-ef92e29cc8b',
  '5c17f267-2g89-6h07-d42c-fg03f30dd9c',
]

mockUuids.forEach((uuid, index) => {
  store.auctions.set(uuid, generateMockAuction(index + 1, uuid))
  store.bets.set(uuid, [])
})

// Add some mock bets
const addMockBets = (uuid: string) => {
  const bets: BetItem[] = [
    {
      id: store.nextBetId++,
      created_at: '2026-05-25T16:05:00',
      auction_id: 1,
      subscriber_id: 13,
      contact_name: 'Иванов Иван',
      contact_phone: '+79001234567',
      price_with_vat: 30000,
      price_no_vat: 24590.16,
      organization_id: 14,
      organization_inn: '9616244307',
      organization_name: 'ООО Перевозчик',
      transporter_comment: null,
      is_rejected: false,
      is_counter: false,
      place: 1,
      is_win: false,
      run_number: 0,
      cancel_reason: '',
      price_info: {
        price_with_vat: 30000,
        price_no_vat: 24590.16,
        payment_type: 'Безналичная с НДС',
        vat_rate: '20',
      },
    },
    {
      id: store.nextBetId++,
      created_at: '2026-05-25T16:06:00',
      auction_id: 1,
      subscriber_id: 14,
      contact_name: 'Петров Петр',
      contact_phone: '+79009876543',
      price_with_vat: 29500,
      price_no_vat: 24175.41,
      organization_id: 15,
      organization_inn: '9616244308',
      organization_name: 'ООО Транспорт',
      transporter_comment: null,
      is_rejected: false,
      is_counter: false,
      place: 2,
      is_win: false,
      run_number: 0,
      cancel_reason: '',
      price_info: {
        price_with_vat: 29500,
        price_no_vat: 24175.41,
        payment_type: 'Безналичная с НДС',
        vat_rate: '20',
      },
    },
  ]
  store.bets.set(uuid, bets)
}

addMockBets(mockUuids[0])

export const auctionStore = store

// Helper functions for MSW handlers
export const getAuction = (uuid: string) => auctionStore.auctions.get(uuid)
export const setAuction = (uuid: string, data: AuctionShowResponse) => auctionStore.auctions.set(uuid, data)
export const getBets = (uuid: string) => auctionStore.bets.get(uuid) || []
export const addBet = (uuid: string, bet: BetItem) => {
  const bets = getBets(uuid)
  bets.push(bet)
  auctionStore.bets.set(uuid, bets)
  return bet
}
export const updateAuctionPrice = (uuid: string, price: number) => {
  const auction = getAuction(uuid)
  if (auction) {
    auction.trading.price.current = price
    auction.trading.price.current_no_vat = price / 1.2
    auction.trading.your.bet = true
    auction.trading.your.last_bet = price
    auction.trading.status_mobile = 'Leading'
    setAuction(uuid, auction)
  }
}
