import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardTitle } from '@/components/ui/Card'
import { CleanStatusBadge, InvoiceStatusBadge } from '@/components/ui/Badge'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { Clock } from 'lucide-react'

export default async function CleanHistory() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: cleans } = await supabase
    .from('cleans')
    .select(`
      *,
      properties(nickname, address),
      bookings(checkout_date),
      invoices(id, invoice_number, amount, status)
    `)
    .eq('cleaner_id', user.id)
    .eq('status', 'complete')
    .order('created_at', { ascending: false })
    .limit(30)

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Clean history</h1>
      {cleans && cleans.length > 0 ? (
        <div className="space-y-3">
          {cleans.map((clean: any) => {
            const invoice = clean.invoices?.[0]
            return (
              <Card key={clean.id}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle>{clean.properties?.nickname}</CardTitle>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {formatDate(clean.bookings?.checkout_date ?? clean.created_at)}
                    </p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <CleanStatusBadge status={clean.status} />
                      {invoice && <InvoiceStatusBadge status={invoice.status} />}
                    </div>
                  </div>
                  {invoice && (
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{formatCurrency(invoice.amount)}</p>
                      <p className="text-xs text-gray-400">#{invoice.invoice_number}</p>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16">
          <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No completed cleans yet</p>
        </div>
      )}
    </div>
  )
}
