import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/Badge'
import { formatDateTime } from '@/lib/formatters'

export default async function AdminPropertiesPage() {
  const supabase = await createClient()
  const { data: properties } = await supabase
    .from('properties')
    .select('*, owners(profiles(full_name, email))')
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Properties ({properties?.length ?? 0})</h1>
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <thead>
            <tr className="bg-gray-50 text-sm text-gray-500 font-medium">
              <th className="text-left px-4 py-3">Nickname</th>
              <th className="text-left px-4 py-3">Owner</th>
              <th className="text-left px-4 py-3">Address</th>
              <th className="text-left px-4 py-3">Last synced</th>
              <th className="text-left px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {properties?.map((p: any) => (
              <tr key={p.id} className="text-sm hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{p.nickname}</td>
                <td className="px-4 py-3 text-gray-600">{p.owners?.profiles?.full_name}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{p.address}</td>
                <td className="px-4 py-3 text-gray-400">
                  {p.last_synced_at ? formatDateTime(p.last_synced_at) : '—'}
                </td>
                <td className="px-4 py-3">
                  {p.sync_error ? (
                    <Badge variant="red">Error</Badge>
                  ) : p.last_synced_at ? (
                    <Badge variant="green">OK</Badge>
                  ) : (
                    <Badge variant="gray">Not synced</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
