import { useNavigate } from 'react-router-dom'
import {
  Palette, Sun, Moon, Monitor, Languages, Accessibility,
  ShieldCheck, Headphones, Sparkles, Lock, Check, RotateCcw, ArrowUpRight,
} from 'lucide-react'
import { useSettings } from '../hooks/useSettings'
import { languages } from '../utils/settingsTranslations'
import { AI_LANGUAGES, VOICE_LANGUAGES, genieText } from '../utils/genieLanguage'
import { RECOMMENDATION_MODES } from '../utils/recommendationPreferences'

const themeOptions = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
]

function Panel({ Icon, title, description, children }) {
  return (
    <section className="bg-app-surface border border-app-border rounded-2xl p-5 sm:p-6 shadow-soft">
      <div className="flex items-start gap-3 mb-5">
        <div className="shrink-0 rounded-xl bg-brand-100 text-brand-700 p-3">
          <Icon size={21} />
        </div>
        <div className="min-w-0">
          <h2 className="font-heading font-bold text-lg text-app-text">{title}</h2>
          {description && <p className="text-sm text-app-muted mt-1">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

function ThemePreview({ dark, system }) {
  return (
    <div aria-hidden="true" className="flex overflow-hidden rounded-lg border border-app-border h-20 sm:h-24"
      style={{ background: dark ? '#111827' : '#f8fafc' }}>
      <div className="w-[24%] p-2 space-y-1.5" style={{ background: dark || system ? '#1e293b' : '#e2e8f0' }}>
        <div className="h-2 rounded bg-emerald-500 mb-3" />
        {[1,2,3].map(i => <div key={i} className="h-1.5 rounded" style={{ background: '#94a3b8' }} />)}
      </div>
      <div className="flex-1 p-2 space-y-2">
        <div className="h-2 rounded w-3/5" style={{ background: dark ? '#94a3b8' : '#475569' }} />
        <div className="grid grid-cols-2 gap-1.5">
          {[1,2].map(i => <div key={i} className="h-8 rounded p-1.5" style={{ background: dark || (system && i === 2) ? '#334155' : '#ffffff', border: '1px solid #94a3b866' }}>
            <div className="h-1.5 w-3/4 rounded bg-emerald-500" />
            <div className="h-1 w-full rounded mt-2" style={{ background: '#94a3b8' }} />
          </div>)}
        </div>
      </div>
    </div>
  )
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <label className="flex gap-3 items-center justify-between py-4 cursor-pointer">
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-semibold text-app-text">{label}</span>
        <span className="block text-xs text-app-muted mt-1">{description}</span>
      </span>
      <input type="checkbox" className="h-5 w-5 shrink-0 accent-emerald-600" checked={checked}
        onChange={e => onChange(e.target.checked)} />
    </label>
  )
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const { settings, saved, updateSettings, resetSettings, t } = useSettings()

  const linkClass = 'inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline'
  const buttonClass = 'rounded-xl px-4 py-2 text-sm font-medium border transition-colors'
  return (
    <div lang={settings.language} className="max-w-6xl mx-auto space-y-6 pb-8 text-app-text">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl">{t('Settings & Preferences')}</h1>
          <p className="text-app-muted text-sm mt-2">{t('Customize your FoodPilot experience.')}</p>
        </div>
        <span role="status" className="inline-flex items-center gap-2 rounded-full bg-brand-100 text-brand-700 px-3 py-1.5 text-xs font-medium">
          {saved ? <><Check size={14} />{t('Saved on this device')}</> : 'Device storage unavailable'}
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel Icon={Palette} title={t('Appearance')} description={t('Choose the theme for your workspace.')}>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {themeOptions.map(({ value, label, Icon }) => (
              <button key={value} type="button" aria-pressed={settings.theme === value}
                onClick={() => updateSettings({ theme: value })}
                className={`min-w-0 flex flex-col gap-2 rounded-xl p-2 sm:p-3 border-2 text-left transition-colors ${settings.theme === value ? 'border-brand-600 bg-brand-50' : 'border-app-border hover:border-brand-400'}`}>
                <ThemePreview dark={value === 'dark'} system={value === 'system'} />
                <span className="flex flex-wrap items-center gap-1 text-sm font-semibold"><Icon size={16} />{t(label)}</span>
                {settings.theme === value && <span className="text-brand-700 text-xs">{t('Selected')}</span>}
              </button>
            ))}
          </div>
        </Panel>

        <Panel Icon={Languages} title={t('Language & Region')}>
          <label htmlFor="foodpilot-language" className="text-sm font-semibold">{t('Interface language')}</label>
          <select id="foodpilot-language" value={settings.language} onChange={e => updateSettings({ language: e.target.value })}
            className="w-full mt-2 rounded-xl border border-app-border p-3 bg-app-background text-app-text">
            {languages.map(item => <option key={item.value} value={item.value}>{item.native} ({item.label})</option>)}
          </select>
          <p className="text-xs text-app-muted mt-3">{t('Currently translates settings and navigation. Other screens may still use English.')}</p>
          <div className="mt-5 border-t border-app-border pt-4">
            <label htmlFor="foodpilot-ai-language" className="text-sm font-semibold">{genieText(settings.language,'aiPref')}</label>
            <select id="foodpilot-ai-language" value={settings.aiLanguage}
              onChange={e=>updateSettings({aiLanguage:e.target.value})}
              className="w-full mt-2 rounded-xl border border-app-border p-3 bg-app-background text-app-text">
              {AI_LANGUAGES.map(item=><option key={item.value} value={item.value}>{item.label || genieText(settings.language,'auto')}</option>)}
            </select>
            <p className="text-xs text-app-muted mt-2">{genieText(settings.language,'aiPrefHint')}</p>
            <label htmlFor="foodpilot-voice-language" className="block mt-4 text-sm font-semibold">{genieText(settings.language,'voicePref')}</label>
            <select id="foodpilot-voice-language" value={settings.voiceLanguage}
              onChange={e=>updateSettings({voiceLanguage:e.target.value})}
              className="w-full mt-2 rounded-xl border border-app-border p-3 bg-app-background text-app-text">
              {VOICE_LANGUAGES.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <p className="text-xs text-app-muted mt-2">{genieText(settings.language,'voiceHint')}</p>
          </div>
        </Panel>

        <Panel Icon={Sparkles} title={t('Personalize Your Genie')} description={t('Choose how Genie ranks matching dishes.')}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {RECOMMENDATION_MODES.map(option => (
              <button key={option.value} type="button"
                aria-pressed={settings.recommendationMode === option.value}
                onClick={() => updateSettings({ recommendationMode: option.value })}
                className={`rounded-xl border p-3 text-left transition-colors ${settings.recommendationMode === option.value ? 'border-brand-600 bg-brand-50' : 'border-app-border hover:border-brand-400'}`}>
                <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                  {t(option.label)}
                  {settings.recommendationMode === option.value && <Check size={16} className="text-brand-700 shrink-0" />}
                </span>
                <span className="block text-xs text-app-muted mt-1">{t(option.description)}</span>
              </button>
            ))}
          </div>
          <div className="mt-2">
            <Toggle label={t('Explain recommendations')} description={t('Show why matching options were ranked first.')} checked={settings.showRecommendationReasons}
              onChange={showRecommendationReasons => updateSettings({ showRecommendationReasons })} />
          </div>
          <p className="text-xs text-app-muted">{t('Your safety rules, budget, and explicit search filters still apply.')}</p>
          <button type="button" className={`${linkClass} mt-4`} onClick={() => navigate('/genie')}>{t('Try in Genie')} <ArrowUpRight size={16} /></button>
        </Panel>

        <Panel Icon={Accessibility} title={t('Accessibility')}>
          <p className="text-sm font-semibold mb-2">{t('Text size')}</p>
          <div className="flex flex-wrap gap-2">
            {['small', 'medium', 'large'].map(value => (
              <button key={value} type="button" aria-pressed={settings.fontSize === value}
                className={`${buttonClass} ${settings.fontSize === value ? 'border-brand-600 bg-brand-100 text-brand-700' : 'border-app-border text-app-text'}`}
                onClick={() => updateSettings({ fontSize: value })}>{t(value[0].toUpperCase() + value.slice(1))}</button>
            ))}
          </div>
          <div className="divide-y divide-app-border mt-3">
            <Toggle label={t('Reduce motion')} description={t('Limit animations and transitions.')} checked={settings.reduceMotion}
              onChange={reduceMotion => updateSettings({ reduceMotion })} />
            <Toggle label={t('High contrast')} description={t('Increase text and border contrast.')} checked={settings.highContrast}
              onChange={highContrast => updateSettings({ highContrast })} />
          </div>
        </Panel>

        <Panel Icon={ShieldCheck} title={t('SafePlate & Order Safety')} description={t('Core safeguards remain enabled.')}>
          <ul className="divide-y divide-app-border">
            {['Allergen protection', 'Dietary restrictions', 'Order confirmation', 'Budget limits'].map(label => (
              <li key={label} className="flex items-center gap-2 py-3 text-sm">
                <Check size={16} className="text-brand-700 shrink-0" />
                <span className="flex-1">{t(label)}</span>
                <Lock size={15} className="text-app-muted shrink-0" />
              </li>
            ))}
          </ul>
          <button type="button" className={`${linkClass} mt-4`} onClick={() => navigate('/safeplate')}>{t('View SafePlate')} <ArrowUpRight size={16} /></button>
        </Panel>

        <Panel Icon={Headphones} title={t('Help & Support')} description={t('Find answers about Genie, safety, and orders.')}>
          <div className="divide-y divide-app-border">
            <details className="py-3">
              <summary className="cursor-pointer text-sm font-semibold">{t('How do I find food?')}</summary>
              <p className="text-xs text-app-muted mt-2">{t('Ask Genie for a dish, cuisine, price, or delivery time. Review the returned options before adding a dish.')}</p>
              <button type="button" className={`${linkClass} mt-2`} onClick={() => navigate('/genie')}>{t('Open Genie')} <ArrowUpRight size={14} /></button>
            </details>
            <details className="py-3">
              <summary className="cursor-pointer text-sm font-semibold">{t('How does food safety work?')}</summary>
              <p className="text-xs text-app-muted mt-2">{t('SafePlate checks saved dietary preferences and listed allergens. Always review ingredient information; cross-contact may not be listed.')}</p>
              <button type="button" className={`${linkClass} mt-2`} onClick={() => navigate('/safeplate')}>{t('View SafePlate')} <ArrowUpRight size={14} /></button>
            </details>
            <details className="py-3">
              <summary className="cursor-pointer text-sm font-semibold">{t('How do I track or cancel an order?')}</summary>
              <p className="text-xs text-app-muted mt-2">{t('Open My Orders to view order status. Eligible orders can be cancelled after confirmation.')}</p>
              <button type="button" className={`${linkClass} mt-2`} onClick={() => navigate('/orders')}>{t('My Orders')} <ArrowUpRight size={14} /></button>
            </details>
          </div>
        </Panel>
      </div>

      <section className="bg-app-surface rounded-2xl border border-app-border p-5 flex flex-wrap gap-4 items-center justify-between">
        <div>
          <h2 className="font-heading font-semibold">{t('Reset application preferences')}</h2>
          <p className="text-xs text-app-muted mt-1">{t('Does not change your profile, cart, or orders.')}</p>
        </div>
        <button type="button" className="flex items-center gap-2 rounded-xl border border-app-border px-4 py-2.5 text-sm font-semibold hover:bg-app-background"
          onClick={() => { if (window.confirm(t('Reset appearance, language, accessibility, and Genie preferences?'))) resetSettings() }}>
          <RotateCcw size={16} />{t('Reset preferences')}
        </button>
      </section>
    </div>
  )
}
