import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from '@tanstack/react-router'
import { api } from '@shared/api/client'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

export default function AuctionBetsPage() {
  const { uuid } = useParams({ from: '/auctions/$uuid/bets' })
  
  const { data, isLoading, error } = useQuery({
    queryKey: ['auction-bets', uuid],
    queryFn: () => api.auctions.listBets(uuid),
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded w-48"></div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки ставок</p>
        <Link to="/auctions/$uuid" params={{ uuid }} className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Вернуться к аукциону
        </Link>
      </div>
    )
  }

  if (!data || data.bets.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Ставки не найдены</p>
        <Link to="/auctions/$uuid" params={{ uuid }} className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Вернуться к аукциону
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/auctions/$uuid" params={{ uuid }} className="text-blue-600 hover:text-blue-700">
          ← Назад к аукциону
        </Link>
        <h1 className="text-2xl font-bold">История ставок</h1>
        <div className="text-gray-600">
          Участников: {new Set(data.bets.map(b => b.subscriber_id)).size}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Место
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Перевозчик
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Цена с НДС
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Цена без НДС
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Дата
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Статус
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.bets.map((bet) => (
              <tr key={bet.id} className={bet.is_win ? 'bg-yellow-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {bet.place && (
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                        bet.place === 1 ? 'bg-yellow-100 text-yellow-800' :
                        bet.place === 2 ? 'bg-gray-100 text-gray-800' :
                        bet.place === 3 ? 'bg-orange-100 text-orange-800' :
                        'bg-gray-50 text-gray-600'
                      }`}>
                        {bet.place}
                      </span>
                    )}
                    {bet.is_win && (
                      <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                        Победитель
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{bet.organization_name}</div>
                  <div className="text-sm text-gray-500">{bet.contact_name}</div>
                  <div className="text-xs text-gray-400">{bet.organization_inn}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {bet.price_with_vat.toLocaleString('ru-RU')} ₽
                  </div>
                  {bet.price_info?.payment_type && (
                    <div className="text-xs text-gray-500">{bet.price_info.payment_type}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {bet.price_no_vat.toLocaleString('ru-RU')} ₽
                  </div>
                  {bet.price_info?.vat_rate && (
                    <div className="text-xs text-gray-500">НДС {bet.price_info.vat_rate}%</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {format(new Date(bet.created_at), 'dd MMM yyyy, HH:mm', { locale: ru })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {bet.is_rejected ? (
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                      Отменена
                    </span>
                  ) : (
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Активна
                    </span>
                  )}
                  {bet.cancel_reason && (
                    <div className="text-xs text-red-600 mt-1">{bet.cancel_reason}</div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
