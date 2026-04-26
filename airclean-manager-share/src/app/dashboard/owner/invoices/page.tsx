import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { InvoiceStatusBadge } from '@/components/ui/Badge'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { FileText } from 'lucide-react'
import { MarkPaidButton } from '@/components/dashboard/owner/MarkPaidButton'

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: { filter?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const filter = searchParams.filter ?? 'all'

  let query = supabase
    .from('invoices')
    .select(`
      *,
      cleaners(business_name, stripe_link, paypal_link, zai_link, bank_bsb, bank_account),
      cleans(arrival_time, departure_time, properties(nickname, address))
    `)
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  if (filter !== 'all') {
    query = query.eq('status', filter)
  }

  const { data: invoices } = await query

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Invoices</h1>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {['all', 'unpaid', 'paid', 'overdue'].map(f => (
          <a
            key={f}
            href={`?filter=${f}`}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-brand-500 text-white'
                : 'bg-white border border-gray-200 text-gray-600'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </a>
        ))}
      </div>

      {invoices && invoices.length > 0 ? (
        <div className="space-y-3">
          {invoices.map((inv: any) => {
            const property = inv.cleans?.properties
            return (
              <Card key={inv.id}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">#{inv.invoice_number}</span>
                      <InvoiceStatusBadge status={inv.status} />
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{inv.cleaners?.business_name}</p>
                    <p className="text-sm text-gray-500">{property?.nickname}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(inv.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(inv.amount)}</p>
                    {inv.pdf_url && (
                      <a
                        href={inv.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-600 hover:underline mt-1 block"
                      >
                        View PDF
                      </a>
                    )}
                  </div>
                </div>
                {inv.status === 'unpaid' && (
                  <MarkPaidButton invoiceId={inv.id} amount={inv.amount} cleanerName={inv.cleaners?.business_name} />
                )}
                {inv.status === 'paid' && inv.paid_at && (
                  <p className="text-xs text-green-600 mt-2">Paid {formatDate(inv.paid_at)}</p>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No {filter !== 'all' ? filter : ''} invoices</p>
        </div>
      )}
    </div>
  )
}
