import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ClipboardList } from 'lucide-react'
import { ExpandableReport } from '@/components/dashboard/owner/ExpandableReport'

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: cleans } = await supabase
    .from('cleans')
    .select(`
      *,
      properties!inner(nickname, address, owner_id),
      cleaners(business_name, profiles(full_name))
    `)
    .eq('properties.owner_id', user.id)
    .eq('status', 'complete')
    .not('report', 'is', null)
    .order('created_at', { ascending: false })
    .limit(20)

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Clean reports</h1>
      {cleans && cleans.length > 0 ? (
        <div className="space-y-3">
          {cleans.map((clean) => (
            <ExpandableReport key={clean.id} clean={clean} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No completed clean reports yet</p>
        </div>
      )}
    </div>
  )
}
