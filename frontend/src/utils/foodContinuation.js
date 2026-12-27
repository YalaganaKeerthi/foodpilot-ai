// Search state is scoped to the most recent assistant search. All pagination
// goes through the authenticated, read-only MCP tools with the same filters.
const PAGE_SIZE = 12
const ALL_BATCH = 100
export const SEARCH_TOOLS = new Set(['search_food', 'search_restaurants'])

export function isMoreFoodRequest(message) {
  const value = String(message || '').normalize('NFKC').trim().toLowerCase()
    .replace(/[\p{P}\s]+$/gu, '').replace(/\s+/g, ' ')
  return /^(?:(?:please )?(?:(?:i (?:need|want|would like)|show me|show|give me|give|find me|find|list|get me|get|suggest|suggest me|recommend me|recommend) )?(?:some )?(?:more|more (?:restaurants|food|vegetarian food|veg food|dishes|options|results|recommendations|meals)|other (?:options|dishes|meals|recommendations)|alternatives|next(?: page| set| results)?)(?: please)?|any (?:more|other) (?:options|dishes|meals|recommendations|food)|anything else|what else|another set|ఇంకా|ఇంకా కావాలి|మరిన్ని|మరిన్ని చూపించు|ఇంకా చూపించు|ఇంకా కొన్ని చూపించు|और|और दिखाओ|और विकल्प|और चाहिए|कुछ और|और बताओ|இன்னும்|இன்னும் வேண்டும்|இன்னும் காட்டுங்கள்|ಇನ್ನಷ್ಟು|ಇನ್ನಷ್ಟು ತೋರಿಸಿ|കൂടുതൽ|കൂടുതൽ കാണിക്കൂ|আরও|আরও দেখান|आणखी|आणखी दाखवा|વધુ|વધુ બતાવો|ਹੋਰ|ਹੋਰ ਦਿਖਾਓ|ଆହୁରି|ଆହୁରି ଦେଖାନ୍ତୁ|مزید|مزید دکھائیں)$/u.test(value)
}

function normalized(message) {
  return String(message || '').normalize('NFKC').trim().toLowerCase()
    .replace(/[\p{P}\s]+$/gu, '').replace(/\s+/g, ' ')
}

export function isAllFollowup(message) {
  return /^(?:all|(?:please )?(?:(?:show(?: me)?|list|give(?: me)?|display|see|i (?:want|need)) )?all(?: (?:of them|options|results|recommendations|matching (?:options|results)|the (?:options|results|recommendations)))?(?: please)?|everything|show everything|అన్నీ|అన్నీ చూపించు|అన్నీ చూపండి|सब|सब दिखाओ|सभी दिखाओ|அனைத்தையும் காட்டு|ಎಲ್ಲವನ್ನೂ ತೋರಿಸಿ|എല്ലാം കാണിക്കൂ|সব দেখান|सर्व दाखवा|બધું બતાવો|ਸਭ ਦਿਖਾਓ|ସବୁ ଦେଖାନ୍ତୁ|سب دکھائیں)$/u.test(normalized(message))
}

export function wantsAllSearch(message) {
  const value = normalized(message)
  return isAllFollowup(value) || /\b(?:all|every|entire|complete list)\b/u.test(value) ||
    /అన్నీ|అన్ని|సమస్త|सभी|तमाम|அனைத்து|ಎಲ್ಲಾ|എല്ലാ|সমস্ত|সব|सर्व|બધા|બધી|ਸਾਰੇ|ସବୁ|تمام/u.test(value)
}

function filters(args) {
  // Strip pagination only; retain every originally validated search filter.
  return Object.fromEntries(Object.entries(args || {}).filter(([key]) => key !== 'offset' && key !== 'limit'))
}

export function getFoodContinuation(messages) {
  const last = messages[messages.length - 1]
  const page = last?.role === 'assistant' ? last.foodContinuation : null
  return page?.version === 2 && SEARCH_TOOLS.has(page.kind) &&
    page.args && typeof page.args === 'object' && !Array.isArray(page.args) &&
    Array.isArray(page.seen) && (page.nextOffset === null ||
      Number.isSafeInteger(page.nextOffset) && page.nextOffset >= 0) ? page : null
}

export function searchArgs(args, previous, allMode) {
  return {
    ...filters(previous?.args || args),
    limit: allMode ? ALL_BATCH : PAGE_SIZE,
    offset: allMode ? 0 : previous?.nextOffset ?? 0,
  }
}

function listFor(kind, result) {
  const list = kind === 'search_food' ? result?.results : result?.restaurants
  return Array.isArray(list) ? list : []
}

function identity(kind, item) {
  const id = kind === 'search_food' ? (item?.dish_id ?? item?.id) : item?.id
  return id == null || !String(id).trim() ? null : String(id)
}

// Require a coherent server page before advancing. Never assume the first
// 12/100 results represent the entire catalog on an older server.
export function pageInfo(kind, result, args) {
  const entries = listFor(kind, result)
  const offset = result?.offset
  const total = result?.total_count
  const next = result?.next_offset
  const length = entries.length
  if (!Number.isSafeInteger(total) || total < 0 ||
      offset !== args.offset || result.limit !== args.limit ||
      result.count !== length || length > args.limit ||
      length !== Math.min(args.limit, Math.max(0,total-offset))) return null
  const more = offset + length < total
  if (result.has_more !== more ||
      (more ? !length || next !== offset + length : next !== null)) return null
  return {total, next: more ? next : null}
}

// For an explicit "all" request, gather successive real pages, retaining
// actual execution traces. A failure or changed catalog is disclosed, not
// mistaken for a complete result. Progress is bounded by the initial total.
export async function collectAllPages(kind, firstResult, args, execute, onProgress) {
  const entries = [...listFor(kind, firstResult)]
  const first = pageInfo(kind, firstResult, args)
  const executions = []
  let next = first?.next ?? null
  let incomplete = !first
  if (first) {
    const total = first.total
    const maxAdditional = Math.ceil(total / args.limit)
    for (let i = 0; next !== null && i < maxAdditional; i++) {
      onProgress(`Loading matching results · ${Math.min(next, total)}/${total}`)
      const callArgs = {...args, offset: next}
      const execution = await execute(kind, callArgs)
      executions.push(execution)
      if (execution.status !== 'success') {
        incomplete = true
        break
      }
      const info = pageInfo(kind, execution.result, callArgs)
      if (!info || info.total !== total) {
        incomplete = true
        break
      }
      entries.push(...listFor(kind, execution.result))
      next = info.next
    }
    if (next !== null) incomplete = true
  }
  const key = kind === 'search_food' ? 'results' : 'restaurants'
  return {
    result: {...firstResult, [key]: entries},
    info: first ? {total: first.total, next} : null,
    incomplete,
    executions,
  }
}

export function selectSearchPage(kind, ranked, args, previous, info, allMode, incomplete = false) {
  // "Show all" starts at the beginning; "more" excludes previous IDs.
  const seen = new Set(allMode ? [] : previous?.seen || [])
  const items = []
  for (const item of ranked) {
    const key = identity(kind, item)
    if (!key || seen.has(key)) continue
    seen.add(key)
    items.push(item)
  }
  const total = info?.total ?? null
  const catalogChanged = !allMode && previous?.total != null && total != null && previous.total !== total
  const next = info?.next ?? null
  const complete = Boolean(allMode && info && !incomplete && next === null && items.length === total)
  const exhausted = Boolean(info && next === null)
  return {
    items,
    summary: {total, count: items.length, seenCount: seen.size, hasMore: next !== null, allMode, complete, catalogChanged},
    continuation: {
      version: 2,
      kind,
      args: filters(args),
      seen: Array.from(seen),
      nextOffset: next,
      total,
      exhausted,
      unavailable: !info,
    },
  }
}
