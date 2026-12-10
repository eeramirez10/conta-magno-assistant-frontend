import { createTheme, ThemeProvider, type ThemeProviderProps } from '@mui/material/styles'
import type { ReactNode } from 'react'
import { readLocalPreference, writeLocalPreference } from '../lib/localPreferences'

const modeStorageKey = 'conta-magno:color-mode'

const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#007568' },
        background: { default: '#f8fafc', paper: '#ffffff' },
        text: { primary: '#0f172a', secondary: '#475569' },
      },
    },
    dark: {
      palette: {
        primary: { main: '#5eead4' },
        background: { default: '#0f172a', paper: '#1e293b' },
        text: { primary: '#f1f5f9', secondary: '#cbd5e1' },
      },
    },
  },
  typography: { fontFamily: 'inherit' },
})

function readMode() {
  return readLocalPreference(modeStorageKey) === 'light' ? 'light' : 'dark'
}

const storageManager: NonNullable<ThemeProviderProps['storageManager']> = ({ key, storageWindow }) => {
  // MUI also requests storage for custom schemes. The app persists only the mode.
  const storesMode = key === modeStorageKey

  return {
    get: (defaultValue) => storesMode ? readMode() : defaultValue,
    set: (value) => {
      if (storesMode && (value === 'light' || value === 'dark')) writeLocalPreference(key, value)
    },
    subscribe: (handler) => {
      const onStorage = (event: StorageEvent) => {
        if (event.key === key && event.storageArea === storageWindow?.localStorage) handler(readMode())
      }

      if (storesMode) storageWindow?.addEventListener('storage', onStorage)
      return () => storageWindow?.removeEventListener('storage', onStorage)
    },
  }
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme} defaultMode="dark" modeStorageKey={modeStorageKey} storageManager={storageManager} noSsr>
      {children}
    </ThemeProvider>
  )
}
