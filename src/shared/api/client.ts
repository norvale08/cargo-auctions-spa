import type { AuctionListRequest, AuctionListResponseBase, AuctionShowResponse, BetListResponse, SetBetRequest, ValidationProblem } from './schema'

const API_BASE = '/api/v1'

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json()
    throw error
  }

  return response.json()
}

export const api = {
  auctions: {
    list: (data: AuctionListRequest) =>
      request<AuctionListResponseBase>('/auctions/list', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    get: (auctionUuid: string) =>
      request<AuctionShowResponse>(`/auctions/${auctionUuid}`, {
        method: 'GET',
      }),
    
    listBets: (auctionUuid: string, all?: boolean | null) =>
      request<BetListResponse>(`/auctions/${auctionUuid}/bets${all !== undefined ? `?all=${all}` : ''}`, {
        method: 'GET',
      }),
    
    setBet: (auctionUuid: string, data: SetBetRequest) =>
      request<void>(`/auctions/${auctionUuid}/bets`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
}

export type { ValidationProblem }
