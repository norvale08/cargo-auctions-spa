import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '@shared/api/client'
import { toast } from 'sonner'

const betSchema = z.object({
  price: z
    .number({
      required_error: 'Цена обязательна',
      invalid_type_error: 'Цена должна быть числом',
    })
    .min(1, 'Цена должна быть больше 0')
    .refine((val) => Number.isInteger(val), 'Цена должна быть целым числом'),
})

type BetFormData = z.infer<typeof betSchema>

export default function AuctionBetPage() {
  const { uuid } = useParams({ from: '/auctions/$uuid/bet' })
  const queryClient = useQueryClient()
  
  const { data: auction, isLoading: isLoadingAuction } = useQuery({
    queryKey: ['auction', uuid],
    queryFn: () => api.auctions.get(uuid),
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<BetFormData>({
    resolver: zodResolver(betSchema),
  })

  const watchedPrice = watch('price')

  const mutation = useMutation({
    mutationFn: (price: number) => api.auctions.setBet(uuid, { price }),
    onSuccess: () => {
      toast.success('Ставка успешно установлена')
      queryClient.invalidateQueries({ queryKey: ['auction', uuid] })
      queryClient.invalidateQueries({ queryKey: ['auction-bets', uuid] })
    },
    onError: (error: any) => {
      if (error.errors) {
        const firstError = error.errors[0]
        toast.error(firstError.message || 'Ошибка установки ставки')
      } else {
        toast.error('Ошибка установки ставки')
      }
    },
  })

  const onSubmit = (data: BetFormData) => {
    mutation.mutate(data.price)
  }

  if (isLoadingAuction) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48"></div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-4 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (!auction) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Аукцион не найден</p>
        <Link to="/auctions/$uuid" params={{ uuid }} className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Вернуться к аукциону
        </Link>
      </div>
    )
  }

  if (!auction.trading.can_set_bet) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Ставки недоступны для этого аукциона</p>
        <Link to="/auctions/$uuid" params={{ uuid }} className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Вернуться к аукциону
        </Link>
      </div>
    )
  }

  const { min, max, step, current, available } = auction.trading.price

  const getPriceSuggestion = () => {
    if (available) return available
    if (current && step) return current - step
    return min
  }

  const suggestedPrice = getPriceSuggestion()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/auctions/$uuid" params={{ uuid }} className="text-blue-600 hover:text-blue-700">
          ← Назад к аукциону
        </Link>
        <h1 className="text-2xl font-bold">Установка ставки</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h2 className="font-semibold text-blue-900 mb-2">Информация о ценах</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Текущая цена:</span>
              <div className="font-medium">{current?.toLocaleString('ru-RU')} ₽</div>
            </div>
            <div>
              <span className="text-gray-600">Доступная цена:</span>
              <div className="font-medium text-green-600">{available?.toLocaleString('ru-RU')} ₽</div>
            </div>
            <div>
              <span className="text-gray-600">Мин. цена:</span>
              <div className="font-medium">{min?.toLocaleString('ru-RU')} ₽</div>
            </div>
            <div>
              <span className="text-gray-600">Макс. цена:</span>
              <div className="font-medium">{max?.toLocaleString('ru-RU')} ₽</div>
            </div>
            {step && (
              <div className="col-span-2 md:col-span-4">
                <span className="text-gray-600">Шаг ставки:</span>
                <div className="font-medium">{step.toLocaleString('ru-RU')} ₽</div>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
              Ваша ставка (₽)
            </label>
            <input
              id="price"
              type="number"
              {...register('price', { valueAsNumber: true })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              placeholder="Введите ставку"
              min={min || 0}
              max={max || undefined}
              step={step || 1}
            />
            {errors.price && (
              <p className="mt-2 text-sm text-red-600">{errors.price.message}</p>
            )}
            
            {watchedPrice && (
              <div className="mt-2 text-sm text-gray-600">
                Предложенная цена: {suggestedPrice?.toLocaleString('ru-RU')} ₽
              </div>
            )}
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => {
                if (suggestedPrice) {
                  // @ts-ignore
                  document.getElementById('price').value = suggestedPrice
                  // @ts-ignore
                  document.getElementById('price').dispatchEvent(new Event('input', { bubbles: true }))
                }
              }}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Использовать предложенную цену
            </button>
            
            <button
              type="submit"
              disabled={isSubmitting || mutation.isPending}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isSubmitting || mutation.isPending ? 'Установка ставки...' : 'Установить ставку'}
            </button>
          </div>

          <div className="pt-4 border-t">
            <h3 className="font-medium text-gray-900 mb-2">Правила установки ставки:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Ставка должна быть целым числом</li>
              {min && <li>• Минимальная ставка: {min.toLocaleString('ru-RU')} ₽</li>}
              {max && <li>• Максимальная ставка: {max.toLocaleString('ru-RU')} ₽</li>}
              {step && <li>• Шаг ставки: {step.toLocaleString('ru-RU')} ₽ (значение должно быть кратно шагу)</li>}
              {auction.trading.allow_counter_bets && <li>• Контр-ставки разрешены</li>}
            </ul>
          </div>
        </form>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-medium text-yellow-900 mb-2">⚠️ Важно</h3>
        <p className="text-sm text-yellow-800">
          После установки ставки она станет обязательной. Убедитесь, что вы готовы выполнить условия перевозки по указанной цене.
        </p>
      </div>
    </div>
  )
}
