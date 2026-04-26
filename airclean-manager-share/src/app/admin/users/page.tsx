import { createClient } from '@/lib/supabase/server'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/formatters'
import { Users } from 'lucide-react'

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Users ({profiles?.length ?? 0})</h1>
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <thead>
            <tr className="bg-gray-50 text-sm text-gray-500 font-medium">
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Role</th>
              <th className="text-left px-4 py-3">Mobile</th>
              <th className="text-left px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {profiles?.map((p) => (
              <tr key={p.id} className="text-sm hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{p.full_name}</td>
                <td className="px-4 py-3 text-gray-600">{p.email}</td>
                <td className="px-4 py-3">
                  <Badge variant={p.role === 'owner' ? 'blue' : p.role === 'admin' ? 'red' : 'green'}>
                    {p.role}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-gray-500">{p.mobile ?? '—'}</td>
                <td className="px-4 py-3 text-gray-400">{formatDate(p.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
