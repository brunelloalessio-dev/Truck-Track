import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui'
import { PageContainer } from './layout/PageContainer'

export function NotFoundPage() {
  return (
    <PageContainer>
      <EmptyState
        icon={<Compass size={20} />}
        title="Pagina non trovata"
        description="Il percorso richiesto non esiste. Può capitare dopo un aggiornamento dell'applicazione."
        action={
          <Link to="/">
            <Button variant="primary">Torna al cruscotto</Button>
          </Link>
        }
      />
    </PageContainer>
  )
}
