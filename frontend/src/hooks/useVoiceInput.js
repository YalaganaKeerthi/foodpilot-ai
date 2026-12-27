import { useEffect, useRef, useState } from 'react'
import { voiceLocale } from '../utils/genieLanguage'
import { stopGenieSpeech } from '../utils/genieSpeech'

export function useVoiceInput({ value, onChange, maxLength, language, disabled }) {
  const recognitionRef = useRef(null)
  const mounted = useRef(true)
  const callbackRef = useRef(onChange)
  callbackRef.current = onChange
  const [listening,setListening] = useState(false)
  const [status,setStatus] = useState('')
  const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const supported = Boolean(Recognition)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      const instance=recognitionRef.current
      recognitionRef.current=null
      if(instance) {
        instance.onresult=null
        instance.onend=null
        instance.onstart=null
        instance.onerror=null
        try { instance.abort() } catch {}
      }
    }
  }, [])

  function stop() {
    const instance=recognitionRef.current
    if(instance) {
      try { instance.stop() } catch {
        try { instance.abort() } catch {}
      }
    }
  }

  function start() {
    if (disabled || !supported || recognitionRef.current) return
    stopGenieSpeech()
    let instance
    try {
      instance=new Recognition()
      recognitionRef.current=instance
      const existing=value.trimEnd()
      let recognized=false
      let error=false
      instance.lang=voiceLocale(language)
      instance.continuous=false
      instance.interimResults=true
      instance.maxAlternatives=1
      instance.onresult=event => {
        if (!mounted.current || recognitionRef.current!==instance) return
        const fragments=[]
        for(let i=0;i<event.results.length;i++) {
          const transcript=event.results[i]?.[0]?.transcript
          if(transcript) fragments.push(transcript.trim())
        }
        const text=fragments.join(' ').trim()
        if(text) {
          recognized=true
          callbackRef.current([existing,text].filter(Boolean).join(' ').slice(0,maxLength))
        }
      }
      instance.onstart=() => {
        if(mounted.current) {setListening(true);setStatus('listening')}
      }
      instance.onerror=event => {
        if(!mounted.current) return
        error=true
        const reason=event.error
        setStatus(['not-allowed','service-not-allowed'].includes(reason)?'voiceDenied':reason==='no-speech'?'voiceNoSpeech':'voiceFailure')
      }
      instance.onend=() => {
        if(recognitionRef.current===instance) recognitionRef.current=null
        if(mounted.current) {
          setListening(false)
          if(!error) setStatus(recognized?'voiceReady':'voiceNoSpeech')
        }
      }
      setListening(true)
      setStatus('listening')
      instance.start()
    } catch {
      recognitionRef.current=null
      setListening(false)
      setStatus('voiceFailure')
    }
  }

  return { supported,listening,status,start,stop }
}
