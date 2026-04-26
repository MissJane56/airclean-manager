import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardTitle } from '@/components/ui/Card'
import { CleanStatusBadge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/formatters'
import { Calendar } from 'lucide-react'

export default async function UpcomingCleans() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = new Date().toISOString().split('T')[0]

  const { data: cleans } = await supabase
    .from('cleans')
    .select('*, bookings(checkout_date, checkin_date, guest_name), properties(nickname, address)')
    .eq('cleaner_id', user.id)
    .neq('status', 'complete')
    .order('created_at', { ascending: true })

  const upcoming = cleans?.filter((c: any) => (c.bookings?.checkout_date ?? '') >= today) ?? []

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Upcoming cleans</h1>
      {upcoming.length > 0 ? (
        <div className="space-y-3">
          {upcoming.map((clean: any) => (
            <Card key={clean.id}>
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-xl bg-brand-50 flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs text-brand-600 font-medium leading-none">
                    {new Date(clean.bookings?.checkout_date).toLocaleDateString('en-AU', { month: 'short' })}
                  </span>
                  <span className="text-xl font-bold text-brand-700 leading-tight">
                    {new Date(clean.bookings?.checkout_date).getDate()}
                  </span>
                </div>
                <div className="flex-1">
                  <CardTitle>{clean.properties?.nickname}</CardTitle>
                  <p className="text-sm text-gray-500 mt-0.5">{clean.properties?.address}</p>
                  <p className="text-sm text-gray-500 mt-1">Checkout: {formatDate(clean.bookings?.checkout_date)}</p>
                  <div className="mt-2">
                    <CleanStatusBadge status={clean.status} />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No upcoming cleans scheduled</p>
        </div>
      )}
    </div>
  )
}
