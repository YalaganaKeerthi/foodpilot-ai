// All currently supported delivery cities are in India.
// The browser clock determines the current time, formatted in IST.
const indiaHour = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23',
})

const suggestions = [
  { start: 5, end: 11, title: 'Breakfast suggestion', description: 'Explore dosa options', prompt: 'Find dosa options using my saved profile and budget' },
  { start: 11, end: 15, title: 'Lunch suggestion', description: 'Explore dal dishes', prompt: 'Find dal dishes using my saved profile and budget' },
  { start: 15, end: 18, title: 'Evening snack suggestion', description: 'Explore pav bhaji options', prompt: 'Find pav bhaji options using my saved profile and budget' },
  { start: 18, end: 23, title: 'Dinner suggestion', description: 'Explore biryani options', prompt: 'Find biryani options using my saved profile and budget' },
]
const late = { title: 'Late-night suggestion', description: 'Explore open restaurants with quick delivery', prompt: 'Find food with estimated delivery within 30 minutes using my saved profile and budget' }

export function getTimeSuggestion(now = new Date()) {
  const hour = Number(indiaHour.formatToParts(now).find(part => part.type === 'hour')?.value)
  return { ...(suggestions.find(item => hour >= item.start && hour < item.end) || late) }
}
