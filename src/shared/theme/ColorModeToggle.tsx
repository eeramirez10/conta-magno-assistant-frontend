import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlined from '@mui/icons-material/LightModeOutlined'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useColorScheme } from '@mui/material/styles'

export function ColorModeToggle() {
  const { mode, setMode } = useColorScheme()
  const nextMode = mode === 'light' ? 'dark' : 'light'
  const label = nextMode === 'light' ? 'Activar modo claro' : 'Activar modo oscuro'

  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        onClick={() => setMode(nextMode)}
        sx={{
          width: 40,
          height: 40,
          color: 'text.secondary',
          '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
        }}
      >
        {nextMode === 'light' ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}
      </IconButton>
    </Tooltip>
  )
}
