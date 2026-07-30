import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from '@tanstack/react-router'
import { api } from '@shared/api/client'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { toast } from 'sonner'

export default function AuctionDetailPage() {
  const { uuid } = useParams({ from: '/auctions/$uuid' })
  
  const { data, isLoading, error } = useQuery({
    queryKey: ['auction', uuid],
    queryFn: () => api.auctions.get(uuid),
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64"></div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-4 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ошибка загрузки аукциона</p>
        <Link to="/" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Вернуться к списку
        </Link>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Аукцион не найден</p>
        <Link to="/" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Вернуться к списку
        </Link>
      </div>
    )
  }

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

  const getPrimaryAction = () => {
    if (!data.trading.can_set_bet) {
      return { label: 'Смотреть ставки', to: `/auctions/${uuid}/bets`, disabled: false }
    }
    if (data.trading.your.bet) {
      return { label: 'Изменить ставку', to: `/auctions/${uuid}/bet`, disabled: false }
    }
    return { label: 'Сделать ставку', to: `/auctions/${uuid}/bet`, disabled: false }
  }

  const primaryAction = getPrimaryAction()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/" className="text-blue-600 hover:text-blue-700">
          ← Назад к списку
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{data.main.cargo_num}</h1>
            <p className="text-gray-500 mt-1">{aucTypeLabels[data.main.auc_type]}</p>
          </div>
          <div className="flex gap-2">
            <span className={`px-3 py-1 rounded text-sm font-medium ${statusColors[data.trading.status]}`}>
              {data.trading.status}
            </span>
            <span className={`px-3 py-1 rounded text-sm font-medium ${tradingStatusColors[data.trading.status_mobile]}`}>
              {data.trading.status_mobile}
            </span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Основная информация */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Основная информация</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Организатор:</span>
                <span className="font-medium">{data.organizer.organization_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ИНН:</span>
                <span className="font-medium">{data.organizer.organization_inn}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">КПП:</span>
                <span className="font-medium">{data.organizer.organization_kpp}</span>
              </div>
              {!data.trading.hide_points_address_and_contacts && data.contacts.length > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Контакт:</span>
                    <span className="font-medium">{data.contacts[0]?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Телефон:</span>
                    <span className="font-medium">{data.contacts[0]?.phone}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Параметры торгов */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Параметры торгов</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Начало торгов:</span>
                <span className="font-medium">
                  {format(new Date(data.trading.start_time), 'dd MMM yyyy, HH:mm', { locale: ru })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Окончание торгов:</span>
                <span className="font-medium">
                  {format(new Date(data.trading.stop_time), 'dd MMM yyyy, HH:mm', { locale: ru })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Единица измерения:</span>
                <span className="font-medium">
                  {data.trading.bid_measurement_type === 'PerRoute' ? 'За рейс' : 'За км'}
                </span>
              </div>
              {data.trading.price.step && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Шаг ставки:</span>
                  <span className="font-medium">{data.trading.price.step.toLocaleString('ru-RU')} ₽</span>
                </div>
              )}
            </div>
          </div>

          {/* Маршрут */}
          <div className="space-y-4 md:col-span-2">
            <h2 className="text-lg font-semibold">Маршрут</h2>
            <div className="space-y-3">
              {data.routes.map((point, index) => (
                <div key={point.row_num} className="flex items-start gap-3 p-3 bg-gray-50 rounded">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{point.location.city_name}</div>
                    <div className="text-sm text-gray-600">{point.location.loading_address}</div>
                    <div className="text-sm text-gray-500">
                      {format(new Date(point.start_date), 'dd MMM yyyy, HH:mm', { locale: ru })} -{' '}
                      {format(new Date(point.end_date), 'dd MMM yyyy, HH:mm', { locale: ru })}
                    </div>
                    <div className="text-sm text-gray-500">
                      {point.op_type === 'Loading' ? 'Погрузка' : 'Разгрузка'} • {point.cargo.name} • {point.cargo.weight} т • {point.cargo.volume} м³
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Груз */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Груз</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Название:</span>
                <span className="font-medium">{data.routes[0]?.cargo.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Вес:</span>
                <span className="font-medium">{data.cargo.weight} т</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Объём:</span>
                <span className="font-medium">{data.cargo.volume} м³</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Тип кузова:</span>
                <span className="font-medium">{data.cargo.body_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Количество ТС:</span>
                <span className="font-medium">{data.cargo.truck_count}</span>
              </div>
              {data.cargo.distance && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Расстояние:</span>
                  <span className="font-medium">{data.cargo.distance} км</span>
                </div>
              )}
            </div>
          </div>

          {/* Требования к ТС */}
          {data.cargo.car && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Требования к ТС</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Тип:</span>
                  <span className="font-medium">{data.cargo.car.type}</span>
                </div>
                {data.cargo.car.weight && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Грузоподъёмность:</span>
                    <span className="font-medium">{data.cargo.car.weight} т</span>
                  </div>
                )}
                {data.cargo.car.volume && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Объём:</span>
                    <span className="font-medium">{data.cargo.car.volume} м³</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Условия оплаты */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Условия оплаты</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Форма:</span>
                <span className="font-medium">{data.payment.form}</span>
              </div>
              {data.payment.condition && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Условие:</span>
                  <span className="font-medium">{data.payment.condition}</span>
                </div>
              )}
              {data.payment.delay && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Отсрочка:</span>
                  <span className="font-medium">{data.payment.delay} дней ({data.payment.delay_type === 'CalendarDays' ? 'календарных' : 'рабочих'})</span>
                </div>
              )}
            </div>
          </div>

          {/* Цены */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Цены</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Стартовая цена:</span>
                <span className="font-medium">{data.trading.price.start?.toLocaleString('ru-RU')} ₽</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Текущая цена:</span>
                <span className="font-medium text-lg text-green-600">{data.trading.price.current?.toLocaleString('ru-RU')} ₽</span>
              </div>
              {data.trading.price.available && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Доступная цена:</span>
                  <span className="font-medium">{data.trading.price.available.toLocaleString('ru-RU')} ₽</span>
                </div>
              )}
              {data.trading.price.min && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Мин. цена:</span>
                  <span className="font-medium">{data.trading.price.min.toLocaleString('ru-RU')} ₽</span>
                </div>
              )}
              {data.trading.price.max && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Макс. цена:</span>
                  <span className="font-medium">{data.trading.price.max.toLocaleString('ru-RU')} ₽</span>
                </div>
              )}
              {data.trading.price.price_per_km > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Цена за км:</span>
                  <span className="font-medium">{data.trading.price.price_per_km.toFixed(2)} ₽/км</span>
                </div>
              )}
            </div>
          </div>

          {/* Ваша ставка */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Ваша ставка</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Ставка есть:</span>
                <span className={`font-medium ${data.trading.your.bet ? 'text-green-600' : 'text-gray-400'}`}>
                  {data.trading.your.bet ? 'Да' : 'Нет'}
                </span>
              </div>
              {data.trading.your.last_bet && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Последняя ставка:</span>
                  <span className="font-medium">{data.trading.your.last_bet.toLocaleString('ru-RU')} ₽</span>
                </div>
              )}
              {data.trading.your.win && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Победитель:</span>
                  <span className="font-medium text-green-600">Да</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Primary Action */}
        <div className="mt-6 pt-6 border-t">
          <Link
            to={primaryAction.to as any}
            className={`inline-block px-6 py-3 rounded-lg font-medium ${
              primaryAction.disabled
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
            onClick={() => primaryAction.disabled && toast.error('Действие недоступно')}
          >
            {primaryAction.label}
          </Link>
        </div>
      </div>
    </div>
  )
}
