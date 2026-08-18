import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('px-4 pb-4', className)}>{children}</div>
}
