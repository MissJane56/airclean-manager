import { createClient } from '@/lib/supabase/server'
import { Card, CardTitle } from '@/components/ui/Card'
import { AdminSyncButton } from '@/components/admin/AdminSyncButton'
import { Users, Building2, FileText, CheckSquare } from 'lucide-react'

export default async function AdminPage() {
  const supabase = await createClient()

  const [
    { count: userCount },
    { count: propertyCount },
    { count: invoiceCount },
    { count: paidCount },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('properties').select('*', { count: 'exact', head: true }),
    supabase.from('invoices').select('*', { count: 'exact', head: true }),
    supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('status', 'paid'),
  ])

  const stats = [
    { label: 'Total users', value: userCount ?? 0, icon: Users },
    { label: 'Properties', value: propertyCount ?? 0, icon: Building2 },
    { label: 'Invoices', value: invoiceCount ?? 0, icon: FileText },
    { label: 'Paid invoices', value: paidCount ?? 0, icon: CheckSquare },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <Card key={label}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                  <p className="text-sm text-gray-500">{label}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Actions</h2>
        <AdminSyncButton />
      </div>
    </div>
  )
}
