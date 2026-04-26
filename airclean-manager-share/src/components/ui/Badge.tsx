import { cn } from '@/lib/utils'
import type { InvoiceStatus, CleanStatus, PropertyCleanerStatus } from '@/types'

type BadgeVariant = 'green' | 'red' | 'yellow' | 'blue' | 'gray'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        {
          'bg-green-100 text-green-800': variant === 'green',
          'bg-red-100 text-red-800': variant === 'red',
          'bg-yellow-100 text-yellow-800': variant === 'yellow',
          'bg-blue-100 text-blue-800': variant === 'blue',
          'bg-gray-100 text-gray-700': variant === 'gray',
        },
        className
      )}
    >
      {children}
    </span>
  )
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  const map: Record<InvoiceStatus, { label: string; variant: BadgeVariant }> = {
    unpaid: { label: 'Unpaid', variant: 'yellow' },
    paid: { label: 'Paid', variant: 'green' },
    overdue: { label: 'Overdue', variant: 'red' },
  }
  const { label, variant } = map[status]
  return <Badge variant={variant}>{label}</Badge>
}

export function CleanStatusBadge({ status }: { status: CleanStatus }) {
  const map: Record<CleanStatus, { label: string; variant: BadgeVariant }> = {
    scheduled: { label: 'Scheduled', variant: 'blue' },
    reminded: { label: 'Reminded', variant: 'yellow' },
    in_progress: { label: 'In Progress', variant: 'yellow' },
    complete: { label: 'Complete', variant: 'green' },
  }
  const { label, variant } = map[status]
  return <Badge variant={variant}>{label}</Badge>
}

export function PermissionStatusBadge({ status }: { status: PropertyCleanerStatus }) {
  const map: Record<PropertyCleanerStatus, { label: string; variant: BadgeVariant }> = {
    pending: { label: 'Pending', variant: 'yellow' },
    approved: { label: 'Approved', variant: 'green' },
    declined: { label: 'Declined', variant: 'red' },
  }
  const { label, variant } = map[status]
  return <Badge variant={variant}>{label}</Badge>
}
