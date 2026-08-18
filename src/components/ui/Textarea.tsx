import type { TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { CONTROL_CLASS } from './controlClass'

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(CONTROL_CLASS, 'h-auto py-2 min-h-20', className)} {...props} />
}
