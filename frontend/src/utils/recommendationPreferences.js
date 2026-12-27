import { genieText } from './genieLanguage'

export const RECOMMENDATION_MODES = [
  { value: 'balanced', label: 'Smart Balance', description: 'Keep the original matching order.' },
  { value: 'budget', label: 'Budget Saver', description: 'Show lower-priced matches first.' },
  { value: 'express', label: 'Express Delivery', description: 'Show shorter delivery estimates first.' },
  { value: 'rated', label: 'Top Rated', description: 'Show higher-rated matches first.' },
]

export function normalizeRecommendationMode(value) {
  return RECOMMENDATION_MODES.some(mode => mode.value === value) ? value : 'balanced'
}

// SettingsProvider keeps this snapshot synchronized even if browser storage is unavailable.
let current = { recommendationMode: 'balanced', showRecommendationReasons: true }

export function syncRecommendationPreferences(settings) {
  current = {
    recommendationMode: normalizeRecommendationMode(settings.recommendationMode),
    showRecommendationReasons: settings.showRecommendationReasons !== false,
  }
}

export function getRecommendationPreferences() {
  return { ...current }
}

const metric = {
  budget: { keys: ['price', 'unit_price'], direction: 1, label: 'listed price' },
  express: { keys: ['eta_minutes', 'eta', 'delivery_eta_minutes', 'delivery_time'], direction: 1, label: 'estimated delivery time' },
  rated: { keys: ['rating', 'restaurant_rating', 'dish_rating'], direction: -1, label: 'listed rating' },
}

function numberFor(dish, keys) {
  for (const key of keys) {
    const raw = dish[key]
    if (typeof raw !== 'number' && typeof raw !== 'string') continue
    if (typeof raw === 'string' && !raw.trim()) continue
    const n = Number(raw)
    if (Number.isFinite(n) && n >= 0) return n
  }
  return null
}

// Reorder ONLY the already filtered results. Never alter price, safety, or tool arguments.
export function rankRecommendations(dishes, mode) {
  const config = metric[normalizeRecommendationMode(mode)]
  if (!config) return [...dishes]
  return dishes.map((dish, index) => ({ dish, index, score: numberFor(dish, config.keys) }))
    .sort((a, b) => {
      if (a.score === null && b.score === null) return a.index - b.index
      if (a.score === null) return 1
      if (b.score === null) return -1
      return config.direction * (a.score - b.score) || a.index - b.index
    })
    .map(item => item.dish)
}

export function recommendationExplanation(dishes, mode, language = 'en') {
  if (language !== 'en') {
    if (!dishes.length) return ''
    const normalized=normalizeRecommendationMode(mode)
    const config=metric[normalized]
    if(!config) return genieText(language,'balanced')
    const modeLabel=genieText(language,{budget:'budgetMode',express:'expressMode',rated:'ratedMode'}[normalized])
    const metricLabel=genieText(language,{budget:'priceMetric',express:'etaMetric',rated:'ratingMetric'}[normalized])
    if(!dishes.some(dish=>numberFor(dish,config.keys)!==null)) return genieText(language,'missing',{mode:modeLabel,metric:metricLabel})
    const top=dishes[0]
    const value=numberFor(top,config.keys)
    const details=value===null?'':normalized==='budget'?` (₹${value})`:` (${value})`
    return genieText(language,'explain',{mode:modeLabel,metric:metricLabel,name:top.name,details})
  }
  if (!dishes.length) return ''
  const selected = RECOMMENDATION_MODES.find(item => item.value === normalizeRecommendationMode(mode))
  const config = metric[selected.value]
  if (!config) return 'Smart Balance: kept the original matching order of the returned options.'
  if (!dishes.some(dish => numberFor(dish, config.keys) !== null)) {
    return `${selected.label}: ${config.label} was not available, so the original matching order was retained.`
  }
  const top = dishes[0]
  const value = numberFor(top, config.keys)
  let display = ''
  if (value !== null) {
    if (selected.value === 'budget') display = ` (₹${value})`
    if (selected.value === 'express') display = ` (${value} min estimated)`
    if (selected.value === 'rated') display = ` (rated ${value})`
  }
  return `${selected.label}: ranked the returned matching options by ${config.label}. First option: ${top.name}${display}.`
}
