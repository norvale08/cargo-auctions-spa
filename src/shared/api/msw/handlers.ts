import { http, HttpResponse } from 'msw'
import { auctionStore, getAuction, getBets, addBet, updateAuctionPrice } from './store'
import type { AuctionListRequest, AuctionListResponseBase, SetBetRequest, ValidationProblem } from '../schema'

// Helper to convert AuctionShowResponse to AuctionListItem
const toListItem = (auction: any) => ({
  main: auction.main,
  organizer: auction.organizer,
  route: {
    load: {
      city: auction.routes[0]?.location.city_name || '',
      address: auction.routes[0]?.location.loading_address || '',
      date: auction.routes[0]?.start_date || '',
      city_gc_id: auction.routes[0]?.location.city_gc_id || 0,
      points_count: 1,
    },
    unload: {
      city: auction.routes[auction.routes.length - 1]?.location.city_name || '',
      address: auction.routes[auction.routes.length - 1]?.location.loading_address || '',
      date: auction.routes[auction.routes.length - 1]?.start_date || '',
      city_gc_id: auction.routes[auction.routes.length - 1]?.location.city_gc_id || 0,
      points_count: 1,
    },
  },
  cargo: {
    name: auction.routes[0]?.cargo.name || '',
    weight: parseFloat(auction.routes[0]?.cargo.weight || '0'),
    volume: parseFloat(auction.routes[0]?.cargo.volume || '0'),
    body_type: auction.cargo.body_type,
    truck_count: auction.cargo.truck_count,
    is_cargo: true,
    is_international: auction.cargo.is_international,
    containered: auction.cargo.containered,
    incoterms: null,
    conics: auction.cargo.conics,
    belts: auction.cargo.belts,
    adr: auction.cargo.adr,
    coupling: auction.cargo.coupling,
    air_pass: auction.cargo.air_pass,
    low_loader: auction.cargo.low_loader,
    additional_load: auction.cargo.additional_load,
    temp_from: auction.cargo.temp_from,
    temp_to: auction.cargo.temp_to,
    loading_types: auction.cargo.loading_types,
    docs: auction.cargo.docs,
    car: auction.cargo.car,
  },
  trading: {
    status: auction.trading.status,
    status_mobile: auction.trading.status_mobile,
    start_time: auction.trading.start_time,
    stop_time: auction.trading.stop_time,
    bid_measurement_type: auction.trading.bid_measurement_type,
    can_set_bet: auction.trading.can_set_bet,
    allow_counter_bets: auction.trading.allow_counter_bets,
    hide_points_address_and_contacts: auction.trading.hide_points_address_and_contacts,
    direction: null,
    comment: null,
    is_bidder: auction.trading.is_bidder,
    is_available: auction.trading.can_set_bet,
    is_accredited: true,
    is_favorite: auction.trading.is_favorite,
    price: auction.trading.price,
    your: auction.trading.your,
    red_bet_with_vat: auction.trading.red_bet_with_vat,
    red_bet_no_vat: auction.trading.red_bet_no_vat,
    is_last_bet_with_vat: auction.trading.is_last_bet_with_vat,
  },
  payment: auction.payment,
})

// Mock city dictionary
const CITIES = ['Москва', 'Санкт-Петербург', 'Пермь', 'Новосибирск', 'Екатеринбург', 'Казань', 'Нижний Новгород', 'Челябинск']

export const handlers = [
  // POST /auctions/list
  http.post('/api/v1/auctions/list', async ({ request }) => {
    const body = (await request.json()) as AuctionListRequest
    
    // Get all auctions from store
    const allAuctions = Array.from(auctionStore.auctions.values())
    
    // Apply filters
    let filtered = allAuctions
    
    if (body.cargo_num) {
      filtered = filtered.filter(a => a.main.cargo_num.includes(body.cargo_num!))
    }
    
    if (body.status && body.status.length > 0) {
      filtered = filtered.filter(a => body.status!.includes(a.trading.status_mobile))
    }
    
    if (body.statuses && body.statuses.length > 0) {
      const statusMap: Record<number, string> = {
        1: 'Planning',
        2: 'Auction',
        3: 'DeterminateWinner',
        4: 'WaitDeal',
        5: 'InProgress',
        6: 'Finished',
        7: 'Stopped',
        8: 'Canceled',
      }
      filtered = filtered.filter(a => body.statuses!.includes(statusMap[a.trading.status as keyof typeof statusMap] ? 1 : 0))
    }
    
    if (body.auc_type && body.auc_type.length > 0) {
      filtered = filtered.filter(a => body.auc_type!.includes(a.main.auc_type))
    }
    
    if (body.load_city) {
      filtered = filtered.filter(a => 
        a.routes[0]?.location.city_name.toLowerCase().includes(body.load_city!.toLowerCase())
      )
    }
    
    if (body.unload_city) {
      filtered = filtered.filter(a => 
        a.routes[a.routes.length - 1]?.location.city_name.toLowerCase().includes(body.unload_city!.toLowerCase())
      )
    }
    
    if (body.is_available) {
      filtered = filtered.filter(a => a.trading.can_set_bet)
    }
    
    if (body.is_bidder) {
      filtered = filtered.filter(a => a.trading.is_bidder)
    }
    
    if (body.current_price_from) {
      filtered = filtered.filter(a => a.trading.price.current >= body.current_price_from!)
    }
    
    if (body.current_price_to) {
      filtered = filtered.filter(a => a.trading.price.current <= body.current_price_to!)
    }
    
    // Pagination
    const page = body.page || 1
    const perPage = body.per_page || 20
    const total = filtered.length
    const lastPage = Math.ceil(total / perPage)
    const from = (page - 1) * perPage + 1
    const to = Math.min(page * perPage, total)
    
    const paginated = filtered.slice(from - 1, to)
    
    const response: AuctionListResponseBase = {
      data: paginated.map(toListItem),
      meta: {
        current_page: page,
        from: total > 0 ? from : 0,
        last_page: lastPage,
        per_page: perPage,
        to: total > 0 ? to : 0,
        total,
      },
    }
    
    return HttpResponse.json(response)
  }),
  
  // GET /auctions/{auctionUuid}
  http.get('/api/v1/auctions/:auctionUuid', ({ params }) => {
    const auction = getAuction(params.auctionUuid as string)
    
    if (!auction) {
      return HttpResponse.json(
        {
          code: 'resource_not_found',
          title: 'Не найдено',
          message: 'Заявка не найдена',
          trace_id: null,
        },
        { status: 404 }
      )
    }
    
    return HttpResponse.json(auction)
  }),
  
  // GET /auctions/{auctionUuid}/bets
  http.get('/api/v1/auctions/:auctionUuid/bets', ({ params, request }) => {
    const url = new URL(request.url)
    const allParam = url.searchParams.get('all')
    const all = allParam === 'true' || allParam === null ? true : allParam === 'true'
    
    const auction = getAuction(params.auctionUuid as string)
    
    if (!auction) {
      return HttpResponse.json(
        {
          code: 'resource_not_found',
          title: 'Не найдено',
          message: 'Заявка не найдена',
          trace_id: null,
        },
        { status: 404 }
      )
    }
    
    if (auction.hide_bets_history) {
      return HttpResponse.json({ bets: [] })
    }
    
    let bets = getBets(params.auctionUuid as string)
    
    if (!all) {
      bets = bets.filter(b => !b.is_rejected)
    }
    
    return HttpResponse.json({ bets })
  }),
  
  // POST /auctions/{auctionUuid}/bets
  http.post('/api/v1/auctions/:auctionUuid/bets', async ({ params, request }) => {
    const auction = getAuction(params.auctionUuid as string)
    
    if (!auction) {
      return HttpResponse.json(
        {
          code: 'resource_not_found',
          title: 'Не найдено',
          message: 'Заявка не найдена',
          trace_id: null,
        },
        { status: 404 }
      )
    }
    
    if (!auction.trading.can_set_bet) {
      const error: ValidationProblem = {
        code: 'validation_failed',
        title: 'Ошибка валидации',
        message: 'Нельзя установить ставку в этом аукционе',
        trace_id: null,
        errors: [
          {
            field: 'can_set_bet',
            message: 'Ставки недоступны',
            code: 'cannot_set_bet',
          },
        ],
      }
      return HttpResponse.json(error, { status: 422 })
    }
    
    const body = (await request.json()) as SetBetRequest
    
    // Validate price
    if (!body.price || body.price <= 0) {
      const error: ValidationProblem = {
        code: 'validation_failed',
        title: 'Ошибка валидации',
        message: 'Цена должна быть больше 0',
        trace_id: null,
        errors: [
          {
            field: 'price',
            message: 'Значение должно быть больше 0.',
            code: 'min_value',
          },
        ],
      }
      return HttpResponse.json(error, { status: 422 })
    }
    
    const { min, max, step } = auction.trading.price
    
    if (min && body.price < min) {
      const error: ValidationProblem = {
        code: 'validation_failed',
        title: 'Ошибка валидации',
        message: `Цена должна быть не меньше ${min}`,
        trace_id: null,
        errors: [
          {
            field: 'price',
            message: `Значение должно быть не меньше ${min}.`,
            code: 'min_value',
          },
        ],
      }
      return HttpResponse.json(error, { status: 422 })
    }
    
    if (max && body.price > max) {
      const error: ValidationProblem = {
        code: 'validation_failed',
        title: 'Ошибка валидации',
        message: `Цена должна быть не больше ${max}`,
        trace_id: null,
        errors: [
          {
            field: 'price',
            message: `Значение должно быть не больше ${max}.`,
            code: 'max_value',
          },
        ],
      }
      return HttpResponse.json(error, { status: 422 })
    }
    
    if (step && body.price % step !== 0) {
      const error: ValidationProblem = {
        code: 'validation_failed',
        title: 'Ошибка валидации',
        message: `Цена должна быть кратна ${step}`,
        trace_id: null,
        errors: [
          {
            field: 'price',
            message: `Значение должно быть кратно ${step}.`,
            code: 'step_value',
          },
        ],
      }
      return HttpResponse.json(error, { status: 422 })
    }
    
    // Add bet
    const newBet = addBet(params.auctionUuid as string, {
      id: auctionStore.nextBetId++,
      created_at: new Date().toISOString(),
      auction_id: auction.main.id,
      subscriber_id: 13,
      contact_name: 'Текущий пользователь',
      contact_phone: '+79001234567',
      price_with_vat: body.price,
      price_no_vat: body.price / 1.2,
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
        price_with_vat: body.price,
        price_no_vat: body.price / 1.2,
        payment_type: 'Безналичная с НДС',
        vat_rate: '20',
      },
    })
    
    // Update auction price and status
    updateAuctionPrice(params.auctionUuid as string, body.price)
    
    return HttpResponse.json(newBet)
  }),
]
