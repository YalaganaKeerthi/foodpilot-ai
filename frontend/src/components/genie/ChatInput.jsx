import { useRef, useEffect } from 'react'
import { Send, LoaderCircle, Mic, MicOff } from 'lucide-react'
import { useSettings } from '../../hooks/useSettings'
import { useVoiceInput } from '../../hooks/useVoiceInput'
import { VOICE_LANGUAGES, genieText } from '../../utils/genieLanguage'

function ChatInput({ value, onChange, onSend, isLoading = false }) {
  const textareaRef=useRef(null)
  const maxLength=500
  const {settings,updateSettings}=useSettings()
  const t=(key)=>genieText(settings.language,key)
  const voice=useVoiceInput({value,onChange,maxLength,language:settings.voiceLanguage,disabled:isLoading})
  useEffect(()=>{
    const textarea=textareaRef.current
    if(!textarea)return
    textarea.style.height='auto'
    textarea.style.height=`${Math.min(textarea.scrollHeight,160)}px`
  },[value])

  function handleSubmit(event) {
    event.preventDefault()
    if (!value.trim() || isLoading || voice.listening) return
    onSend(value.trim())
  }
  function handleKeyDown(event) {
    if(event.key==='Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      if(!isLoading && !voice.listening && value.trim()) onSend(value.trim())
    }
  }

  return (
    <div className="bg-white border-t border-app-border p-3 sm:p-5">
      <form onSubmit={handleSubmit} className="max-w-3xl mx-auto border border-app-border rounded-2xl p-3 focus-within:ring-2 focus-within:ring-emerald-200 transition-all">
        <textarea ref={textareaRef} value={value}
          onChange={event=>onChange(event.target.value)} onKeyDown={handleKeyDown}
          readOnly={voice.listening} maxLength={maxLength} rows={1}
          aria-label={t('placeholder')} placeholder={t('placeholder')}
          className="w-full resize-none min-h-12 max-h-40 overflow-y-auto bg-transparent outline-none text-sm sm:text-base px-2 py-3 placeholder:text-slate-400" />
        {voice.supported && (
          <div className="flex flex-wrap items-center gap-2 pb-2 px-2">
            <button type="button" aria-pressed={voice.listening}
              aria-label={t(voice.listening?'stopVoice':'startVoice')}
              disabled={isLoading}
              title={t(voice.listening?'stopVoice':'startVoice')}
              onClick={voice.listening?voice.stop:voice.start}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border disabled:opacity-40 ${voice.listening?'bg-red-50 text-red-700 border-red-200':'bg-brand-100 text-brand-700 border-app-border'}`}>
              {voice.listening?<MicOff size={17}/>:<Mic size={17}/>}
              <span className="hidden sm:inline">{t(voice.listening?'stopVoice':'startVoice')}</span>
            </button>
            <select aria-label={t('voicePref')} disabled={voice.listening||isLoading}
              value={settings.voiceLanguage} onChange={event=>updateSettings({voiceLanguage:event.target.value})}
              className="rounded-lg border border-app-border bg-app-surface text-app-text px-2 py-1.5 text-xs">
              {VOICE_LANGUAGES.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            {voice.status && <span role="status" className="text-xs text-app-muted flex-1 min-w-[130px]">{t(voice.status)}</span>}
          </div>
        )}
        {!voice.supported && <p className="text-xs text-app-muted px-2 pb-2">{t('voiceUnsupported')}</p>}
        {voice.supported && <p className="text-[10px] text-app-muted px-2 pb-2">{t('voiceHint')} {t('voiceUnsupportedLocale')}</p>}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-app-border">
          <div className="flex flex-col gap-1 px-2">
            <span className="text-xs text-app-muted">{value.length}/{maxLength} {t('characters')}</span>
            <span className="hidden sm:inline text-[10px] text-app-muted">{t('enter')}</span>
          </div>
          <button type="submit" disabled={!value.trim()||isLoading||voice.listening}
            aria-label={t('send')}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0">
            {isLoading?<><LoaderCircle size={18} className="animate-spin"/>{t('processing')}</>:<><Send size={18}/>{t('send')}</>}
          </button>
        </div>
      </form>
      <p className="text-[11px] text-app-muted text-center mt-3">{t('review')}</p>
    </div>
  )
}
export default ChatInput
