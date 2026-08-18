import type { SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { CONTROL_CLASS } from './controlClass'

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(CONTROL_CLASS, 'pr-8 cursor-pointer', className)} {...props}>
      {children}
    </select>
  )
}
