import { useRef, useState } from 'react'
import FoodRecommendationList from './FoodRecommendationList'
import { genieText } from '../../utils/genieLanguage'

const PAGE_SIZE = 24

// Show every retrieved item via local pages instead of drawing hundreds
// of cards at once. Changing a page makes no order or cart mutation.
export default function PagedSearchResults({ message, onAddToCart }) {
  const [pageIndex, setPageIndex] = useState(0)
  const topRef = useRef(null)
  const isRestaurant = Array.isArray(message.restaurants)
  const items = isRestaurant ? message.restaurants : (message.dishes || [])
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const page = Math.min(pageIndex, pageCount - 1)
  const start = page * PAGE_SIZE
  const visible = items.slice(start, start + PAGE_SIZE)
  const t = key => genieText(message.language || 'en', key)
  function move(next) {
    setPageIndex(next)
    topRef.current?.scrollIntoView({block:'nearest'})
  }
  if (!items.length) return null

  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-app-border px-3 py-2">
      <span className="text-xs text-app-muted" aria-live="polite">
        {start + 1}–{start + visible.length} / {items.length}
      </span>
      <div className="flex gap-2">
        <button type="button" disabled={page === 0} onClick={() => move(page-1)}
          className="rounded-lg border border-app-border px-3 py-2 text-xs font-medium disabled:opacity-40">{t('previousPage')}</button>
        <button type="button" disabled={page >= pageCount-1} onClick={() => move(page+1)}
          className="rounded-lg border border-app-border px-3 py-2 text-xs font-medium disabled:opacity-40">{t('nextPage')}</button>
      </div>
    </div>
  )

  return (
    <section ref={topRef} className="space-y-3">
      {pageCount > 1 && controls}
      {isRestaurant ? (
        <ul className="space-y-2">
          {visible.map(restaurant => (
            <li key={restaurant.id} className="rounded-xl border border-app-border p-3 bg-app-surface">
              <p className="font-semibold text-app-text">{restaurant.name}</p>
              <p className="text-xs text-app-muted">{restaurant.cuisine}{restaurant.city ? ' · ' + restaurant.city : ''}</p>
              {restaurant.rating != null && <p className="text-sm text-brand-700 mt-1">{t('rating')}: {restaurant.rating}/5</p>}
            </li>
          ))}
        </ul>
      ) : <FoodRecommendationList dishes={visible} budget={message.budget ?? null} onAddToCart={onAddToCart} />}
      {pageCount > 1 && controls}
    </section>
  )
}
