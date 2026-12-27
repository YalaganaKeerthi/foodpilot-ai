// Read-only continuation: repeat the last validated filters, increasing the
// existing search_food result limit within a bounded window. Never reuse a
// cart/order mutation or claim the complete underlying catalog is exhausted.
const PAGE_SIZE = 12
export const MAX_SEARCH_WINDOW = 50

export function isMoreFoodRequest(message) {
  const value = String(message || '').normalize('NFKC').trim().toLowerCase()
    .replace(/[\p{P}\s]+$/gu, '').replace(/\s+/g, ' ')
  return /^(?:(?:please )?(?:(?:i (?:need|want|would like)|show me|show|give me|give|find me|find|list|get me|get|suggest|suggest me|recommend me|recommend) )?(?:some )?(?:more|more (?:food|vegetarian food|veg food|dishes|options|results|recommendations|meals)|other (?:options|dishes|meals|recommendations)|alternatives|next(?: page| set| results)?)(?: please)?|any (?:more|other) (?:options|dishes|meals|recommendations|food)|anything else|what else|another set|ఇంకా|ఇంకా కావాలి|మరిన్ని|మరిన్ని చూపించు|ఇంకా చూపించు|ఇంకా కొన్ని చూపించు|और|और दिखाओ|और विकल्प|और चाहिए|कुछ और|और बताओ|இன்னும்|இன்னும் வேண்டும்|இன்னும் காட்டுங்கள்|ಇನ್ನಷ್ಟು|ಇನ್ನಷ್ಟು ತೋರಿಸಿ|കൂടുതൽ|കൂടുതൽ കാണിക്കൂ|আরও|আরও দেখান|आणखी|आणखी दाखवा|વધુ|વધુ બતાવો|ਹੋਰ|ਹੋਰ ਦਿਖਾਓ|ଆହୁରି|ଆହୁରି ଦେଖାନ୍ତୁ|مزید|مزید دکھائیں)$/u.test(value)
}

function dishKey(dish) {
  const id = dish?.dish_id ?? dish?.id
  if (id !== null && id !== undefined && String(id).trim()) return 'id:' + String(id)
  const restaurant = dish?.restaurant_id ?? dish?.restaurant_name ?? dish?.restaurant?.id
  const name = dish?.name ?? dish?.dish_name
  // Do not use a changing price as identity.
  return restaurant && name ? 'menu:' + String(restaurant) + ':' + String(name) : null
}

export function getFoodContinuation(messages) {
  const last = messages[messages.length - 1]
  const page = last?.role === 'assistant' ? last.foodContinuation : null
  return page && typeof page.args === 'object' && page.args !== null &&
    !Array.isArray(page.args) && Array.isArray(page.seen) &&
    Number.isInteger(page.requestedLimit) && page.requestedLimit > 0
    ? page : null
}

export function moreSearchArgs(page) {
  // Preserve the original server-validated filters, including the requested
  // upper price cap. The backend still enforces the current saved profile.
  return {
    ...page.args,
    limit: Math.min(MAX_SEARCH_WINDOW, Math.max(PAGE_SIZE, page.requestedLimit + PAGE_SIZE)),
  }
}

export function selectFoodPage(ranked, args, previous = null) {
  const seen = new Set(previous?.seen || [])
  const requestLimit = Math.min(MAX_SEARCH_WINDOW, Math.max(1, Number(args?.limit) || PAGE_SIZE))
  const unseen = []
  const inWindow = new Set()
  for (const dish of ranked) {
    const key = dishKey(dish)
    if (!key) {
      // Unknown identities cannot be guaranteed unique across follow-ups.
      // Preserve the original display behavior on the initial search only.
      if (!previous) unseen.push({ dish, key: null })
      continue
    }
    if (seen.has(key) || inWindow.has(key)) continue
    inWindow.add(key)
    unseen.push({ dish, key })
  }
  const page = unseen.slice(0, PAGE_SIZE)
  for (const item of page) if (item.key) seen.add(item.key)
  const remaining = unseen.length > page.length
  // Try one expanded search after the original result. If a follow-up
  // returns less than the requested window and no buffered results remain,
  // or the bounded maximum is reached, stop instead of cycling forever.
  const mayExpand = requestLimit < MAX_SEARCH_WINDOW &&
    (ranked.length >= requestLimit || (!previous && ranked.length > 0))
  const noProgress = Boolean(previous && page.length === 0)
  return {
    dishes: page.map(item => item.dish),
    continuation: {
      args: { ...args },
      seen: Array.from(seen),
      requestedLimit: requestLimit,
      exhausted: noProgress || (!remaining && !mayExpand),
    },
  }
}

