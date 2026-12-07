import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
export function Input({className, ...props}: ComponentProps<'input'>) {
  return <input className={cn('min-h-11 w-full rounded-md border border-input bg-card px-3 text-sm placeholder:text-muted-foreground disabled:opacity-50', className)} {...props} />
}
