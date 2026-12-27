import { useContext } from 'react'
import { SettingsContext } from '../context/settingsContext'

export function useSettings() {
  const settings = useContext(SettingsContext)
  if (!settings) throw new Error('useSettings requires SettingsProvider')
  return settings
}
