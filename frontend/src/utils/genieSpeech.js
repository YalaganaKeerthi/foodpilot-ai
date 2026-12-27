import { voiceLocale, resolveGenieLanguage } from './genieLanguage'

let active = null
export function genieSpeechSupported() {
  return typeof window !== 'undefined' && Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance)
}
export function stopGenieSpeech(owner, notify = true) {
  if(!active || (owner && active.owner!==owner)) return
  const previous=active
  active=null
  try {window.speechSynthesis.cancel()} catch {}
  if(notify) previous.onChange('idle')
}
export function playGenieSpeech({owner, text, language, onChange}) {
  if(!genieSpeechSupported() || !text?.trim()) {onChange('speechUnavailable');return}
  try {
    const synth=window.speechSynthesis
    const locale=voiceLocale(language || resolveGenieLanguage(text,'auto')).toLowerCase()
    const base=locale.split('-')[0]
    const voices=synth.getVoices()
    // Never read an Indian language with an unrelated default English voice.
    const selected=voices.find(v=>v.lang.toLowerCase().replaceAll('_','-')===locale) ||
      voices.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===base)
    if(!selected) {onChange('speechUnavailable');return}
    stopGenieSpeech()
    const utterance=new window.SpeechSynthesisUtterance(text)
    utterance.lang=selected.lang
    utterance.voice=selected
    utterance.rate=1
    const item={owner,utterance,onChange}
    active=item
    const finish=status=>{
      if(active!==item) return
      active=null
      onChange(status)
    }
    utterance.onend=()=>finish('idle')
    utterance.onerror=()=>finish('speechFailed')
    onChange('reading')
    synth.speak(utterance)
  } catch {
    stopGenieSpeech(owner)
    onChange('speechFailed')
  }
}
