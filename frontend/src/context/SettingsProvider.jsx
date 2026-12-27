import { useEffect, useState } from 'react'
import { SettingsContext } from './settingsContext'
import { translate } from '../utils/settingsTranslations'
import { normalizeAILanguage, normalizeVoiceLanguage, syncLanguagePreferences } from '../utils/genieLanguage'
import { normalizeRecommendationMode, syncRecommendationPreferences } from '../utils/recommendationPreferences'

const STORAGE_KEY = 'foodpilot.application-settings.v1'

const defaults = {
  theme: 'light',
  language: 'en',
  aiLanguage: 'auto',
  voiceLanguage: 'en',
  fontSize: 'medium',
  reduceMotion: false,
  highContrast: false,
  recommendationMode: 'balanced',
  showRecommendationReasons: true,
}

function normalize(value = {}) {
  return {
    theme: ['light', 'dark', 'system'].includes(value.theme) ? value.theme : defaults.theme,
    language: ['en', 'te', 'hi'].includes(value.language) ? value.language : defaults.language,
    aiLanguage: normalizeAILanguage(value.aiLanguage),
    voiceLanguage: normalizeVoiceLanguage(value.voiceLanguage),
    fontSize: ['small', 'medium', 'large'].includes(value.fontSize) ? value.fontSize : defaults.fontSize,
    reduceMotion: value.reduceMotion === true,
    highContrast: value.highContrast === true,
    recommendationMode: normalizeRecommendationMode(value.recommendationMode),
    showRecommendationReasons: value.showRecommendationReasons !== false,
  }
}

function initialSettings() {
  try {
    return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {})
  } catch {
    return { ...defaults }
  }
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(initialSettings)
  const [saved, setSaved] = useState(true)

  useEffect(() => {
    syncRecommendationPreferences(settings)
    syncLanguagePreferences(settings)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [settings])

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      root.dataset.theme = settings.theme === 'system'
        ? (media.matches ? 'dark' : 'light')
        : settings.theme
      root.dataset.fontSize = settings.fontSize
      root.dataset.reduceMotion = String(settings.reduceMotion)
      root.dataset.highContrast = String(settings.highContrast)
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [settings])

  function updateSettings(patch) {
    setSettings(current => normalize({ ...current, ...patch }))
  }

  function resetSettings() {
    setSettings({ ...defaults })
  }

  const t = (label) => translate(settings.language, label)

  return (
    <SettingsContext.Provider value={{ settings, saved, updateSettings, resetSettings, t }}>
      {children}
    </SettingsContext.Provider>
  )
}
