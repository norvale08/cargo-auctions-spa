import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { api } from '@shared/api/client'
import { AuctionListRequest } from '@shared/api/schema'
import AuctionCard from '@entities/auction/auction-card.component'
import AuctionFilters from '@entities/auction/auction-filters.component'
import AuctionListSkeleton from '@entities/auction/auction-list-skeleton.component'

export default function AuctionListPage() {
  const [filters, setFilters] = useState<AuctionListRequest>({
    page: 1,
    per_page: 20,
  })

  const { data, isLoading, error } = useQuery({
    queryKey: ['auctions', filters],
    queryFn: () => api.auctions.list(filters),
  })

  const handleFilterChange = (newFilters: Partial<AuctionListRequest>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }))
  }

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }))
  }

  if (isLoading) {
    return <AuctionListSkeleton />
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки аукционов</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Попробовать снова
        </button>
      </div>
    )
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Аукционы не найдены</p>
        <button
          onClick={() => setFilters({ page: 1, per_page: 20 })}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Сбросить фильтры
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <AuctionFilters filters={filters} onChange={handleFilterChange} />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.data.map((auction) => (
          <Link
            key={auction.main.order_uid}
            to="/auctions/$uuid"
            params={{ uuid: auction.main.order_uid }}
            className="block"
          >
            <AuctionCard auction={auction} />
          </Link>
        ))}
      </div>

      {data.meta.last_page > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <button
            onClick={() => handlePageChange(filters.page! - 1)}
            disabled={filters.page === 1}
            className="px-4 py-2 bg-white border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Назад
          </button>
          
          <span className="px-4 py-2">
            Страница {filters.page} из {data.meta.last_page}
          </span>
          
          <button
            onClick={() => handlePageChange(filters.page! + 1)}
            disabled={filters.page === data.meta.last_page}
            className="px-4 py-2 bg-white border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Вперёд
          </button>
        </div>
      )}
    </div>
  )
}
