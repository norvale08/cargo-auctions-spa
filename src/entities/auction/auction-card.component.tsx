import { AuctionListItem } from '@shared/api/schema'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface AuctionCardProps {
  auction: AuctionListItem
}

export default function AuctionCard({ auction }: AuctionCardProps) {
  const statusColors: Record<string, string> = {
    Planning: 'bg-blue-100 text-blue-800',
    Auction: 'bg-green-100 text-green-800',
    DeterminateWinner: 'bg-yellow-100 text-yellow-800',
    WaitDeal: 'bg-orange-100 text-orange-800',
    InProgress: 'bg-purple-100 text-purple-800',
    Finished: 'bg-gray-100 text-gray-800',
    Stopped: 'bg-red-100 text-red-800',
    Canceled: 'bg-red-100 text-red-800',
    Unknown: 'bg-gray-100 text-gray-800',
  }

  const tradingStatusColors: Record<string, string> = {
    NotParticipating: 'bg-gray-100 text-gray-800',
    Leading: 'bg-green-100 text-green-800',
    Losing: 'bg-red-100 text-red-800',
    Winner: 'bg-yellow-100 text-yellow-800',
    Confirmed: 'bg-blue-100 text-blue-800',
    Unknown: 'bg-gray-100 text-gray-800',
  }

  const aucTypeLabels: Record<string, string> = {
    Request: 'Заявочный',
    Up: 'На повышение',
    Down: 'На понижение',
    FixPrice: 'Фиксированная цена',
    Unknown: 'Неизвестно',
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{auction.main.cargo_num}</h3>
          <p className="text-sm text-gray-500">{aucTypeLabels[auction.main.auc_type]}</p>
        </div>
        <div className="flex gap-2">
          <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[auction.trading.status]}`}>
            {auction.trading.status}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-medium ${tradingStatusColors[auction.trading.status_mobile]}`}>
            {auction.trading.status_mobile}
          </span>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <span className="font-medium">Маршрут:</span>
          <span>{auction.route.load.city} → {auction.route.unload.city}</span>
        </div>

        <div className="flex items-center gap-2 text-gray-600">
          <span className="font-medium">Груз:</span>
          <span>{auction.cargo.name}</span>
          <span className="text-gray-400">•</span>
          <span>{auction.cargo.weight} т</span>
          <span className="text-gray-400">•</span>
          <span>{auction.cargo.volume} м³</span>
        </div>

        <div className="flex items-center gap-2 text-gray-600">
          <span className="font-medium">Тип кузова:</span>
          <span>{auction.cargo.body_type}</span>
        </div>

        <div className="flex items-center gap-2 text-gray-600">
          <span className="font-medium">Дата погрузки:</span>
          <span>
            {format(new Date(auction.route.load.date), 'dd MMM yyyy, HH:mm', { locale: ru })}
          </span>
        </div>

        {auction.trading.price && (
          <div className="flex items-center justify-between pt-2 border-t">
            <div>
              <span className="font-medium text-gray-900">
                {auction.trading.price.current.toLocaleString('ru-RU')} ₽
              </span>
              {auction.main.price_per_km && (
                <span className="text-sm text-gray-500 ml-2">
                  ({auction.main.price_per_km} ₽/км)
                </span>
              )}
            </div>
            {auction.trading.your?.bet && (
              <span className="text-xs text-green-600 font-medium">Ваша ставка есть</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
