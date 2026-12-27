import assert from 'node:assert/strict'
import { getTimeSuggestion } from '../src/utils/timeSuggestions.js'

const at = (hour, minute=0) => getTimeSuggestion(new Date(`2026-12-27T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}:00+05:30`))
assert.equal(at(4,59).title, 'Late-night suggestion')
assert.equal(at(5).title, 'Breakfast suggestion')
assert.equal(at(10,59).title, 'Breakfast suggestion')
assert.equal(at(11).title, 'Lunch suggestion')
assert.equal(at(15).title, 'Evening snack suggestion')
assert.equal(at(18).title, 'Dinner suggestion')
assert.equal(at(22,59).title, 'Dinner suggestion')
assert.equal(at(23).title, 'Late-night suggestion')
assert.equal(at(0).title, 'Late-night suggestion')
for (const hour of [5,11,15,18,23]) {
  const suggestion=at(hour)
  assert.match(suggestion.prompt, /saved profile and budget/)
  assert.doesNotMatch(suggestion.prompt, /place order|confirm order/i)
}
console.log('PASS: India-time boundaries and profile-aware discovery prompts')
