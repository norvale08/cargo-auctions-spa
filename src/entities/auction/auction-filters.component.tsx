import { AuctionListRequest } from '@shared/api/schema'

interface AuctionFiltersProps {
  filters: AuctionListRequest
  onChange: (filters: Partial<AuctionListRequest>) => void
}

const CITIES = ['Москва', 'Санкт-Петербург', 'Пермь', 'Новосибирск', 'Екатеринбург', 'Казань', 'Нижний Новгород', 'Челябинск']

const AUCTION_TYPES = ['Request', 'Up', 'Down', 'FixPrice'] as const

const TRADING_STATUSES = ['NotParticipating', 'Leading', 'Losing', 'Winner', 'Confirmed'] as const

export default function AuctionFilters({ filters, onChange }: AuctionFiltersProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h2 className="text-lg font-semibold mb-4">Фильтры</h2>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Номер заявки */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Номер заявки
          </label>
          <input
            type="text"
            value={filters.cargo_num || ''}
            onChange={(e) => onChange({ cargo_num: e.target.value || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="00000001059"
          />
        </div>

        {/* Тип аукциона */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Тип аукциона
          </label>
          <select
            value={filters.auc_type?.[0] || ''}
            onChange={(e) => onChange({ auc_type: e.target.value ? [e.target.value as any] : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Все типы</option>
            {AUCTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type === 'Request' ? 'Заявочный' : 
                 type === 'Up' ? 'На повышение' : 
                 type === 'Down' ? 'На понижение' : 
                 type === 'FixPrice' ? 'Фиксированная цена' : type}
              </option>
            ))}
          </select>
        </div>

        {/* Торговый статус */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Торговый статус
          </label>
          <select
            value={filters.status?.[0] || ''}
            onChange={(e) => onChange({ status: e.target.value ? [e.target.value as any] : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Все статусы</option>
            {TRADING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === 'NotParticipating' ? 'Не участвует' :
                 status === 'Leading' ? 'Лидирует' :
                 status === 'Losing' ? 'Перебит' :
                 status === 'Winner' ? 'Победитель' :
                 status === 'Confirmed' ? 'Подтверждён' : status}
              </option>
            ))}
          </select>
        </div>

        {/* Город погрузки */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Город погрузки
          </label>
          <select
            value={filters.load_city || ''}
            onChange={(e) => onChange({ load_city: e.target.value || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Все города</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Город выгрузки */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Город выгрузки
          </label>
          <select
            value={filters.unload_city || ''}
            onChange={(e) => onChange({ unload_city: e.target.value || undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Все города</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Цена от */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Цена от (₽)
          </label>
          <input
            type="number"
            value={filters.current_price_from || ''}
            onChange={(e) => onChange({ current_price_from: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
        </div>

        {/* Цена до */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Цена до (₽)
          </label>
          <input
            type="number"
            value={filters.current_price_to || ''}
            onChange={(e) => onChange({ current_price_to: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="100000"
          />
        </div>

        {/* Дата погрузки от */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Дата погрузки от
          </label>
          <input
            type="datetime-local"
            value={filters.load_date_from?.slice(0, 16) || ''}
            onChange={(e) => onChange({ load_date_from: e.target.value ? e.target.value + ':00' : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Дата погрузки до */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Дата погрузки до
          </label>
          <input
            type="datetime-local"
            value={filters.load_date_to?.slice(0, 16) || ''}
            onChange={(e) => onChange({ load_date_to: e.target.value ? e.target.value + ':00' : undefined })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Чекбоксы */}
        <div className="flex gap-4 items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.is_available || false}
              onChange={(e) => onChange({ is_available: e.target.checked || undefined })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Доступные</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.is_bidder || false}
              onChange={(e) => onChange({ is_bidder: e.target.checked || undefined })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Мои ставки</span>
          </label>
        </div>
      </div>
    </div>
  )
}
