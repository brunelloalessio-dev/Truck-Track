import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui'
import { useSettings } from '@/app/data'
import { settingsRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'

export function ThemeToggle() {
  const settings = useSettings()
  const isDark = settings.theme === 'dark'

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() =>
        void settingsRepo
          .update({ theme: isDark ? 'light' : 'dark' })
          .catch(reportFailure('Non è stato possibile cambiare tema.'))
      }
      aria-label={isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro'}
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
    </Button>
  )
}
