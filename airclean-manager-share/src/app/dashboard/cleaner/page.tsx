import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardTitle } from '@/components/ui/Card'
import { CleanStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/formatters'
import { ClipboardList, Calendar } from 'lucide-react'

export default async function CleanerTodayPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = new Date().toISOString().split('T')[0]

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single()

  // Today's active cleans (checkout today + reminded or in_progress)
  const { data: todayCleans } = await supabase
    .from('cleans')
    .select(`
      *,
      bookings(checkout_date, guest_name),
      properties(nickname, address, owners(invoicing_name, profiles(full_name, mobile)))
    `)
    .eq('cleaner_id', user.id)
    .in('status', ['reminded', 'in_progress', 'scheduled'])
    .order('created_at', { ascending: true })

  // Filter to those where booking checkout is today
  const activeCleans = todayCleans?.filter(
    (c: any) => c.bookings?.checkout_date === today
  ) ?? []

  // Upcoming cleans (next 7 days, not today)
  const in7 = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  const { data: upcomingCleans } = await supabase
    .from('cleans')
    .select('*, bookings(checkout_date, guest_name), properties(nickname, address)')
    .eq('cleaner_id', user.id)
    .eq('status', 'scheduled')
    .gt('bookings.checkout_date', today)
    .lte('bookings.checkout_date', in7)
    .order('created_at', { ascending: true })
    .limit(3)

  return (
    <div className="p-4 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Hi, {profile?.full_name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Active clean card */}
      {activeCleans.length > 0 ? (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Today's clean{activeCleans.length > 1 ? 's' : ''}
          </h2>
          {activeCleans.map((clean: any) => (
            <Card key={clean.id} className="border-2 border-brand-300 bg-brand-50">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <CardTitle className="text-brand-800">{clean.properties?.nickname}</CardTitle>
                  <p className="text-sm text-brand-600 mt-0.5">{clean.properties?.address}</p>
                </div>
                <CleanStatusBadge status={clean.status} />
              </div>
              {clean.status !== 'complete' && (
                <Link href={`/dashboard/cleaner/report/${clean.id}`}>
                  <Button size="full" className="mt-1">
                    <ClipboardList className="w-5 h-5 mr-2" />
                    Open clean report
                  </Button>
                </Link>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-8">
          <ClipboardList className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 font-medium">No cleans scheduled today</p>
          <p className="text-gray-400 text-sm mt-1">You'll be notified when a clean is assigned</p>
        </Card>
      )}

      {/* Next few upcoming */}
      {upcomingCleans && upcomingCleans.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Coming up</h2>
            <Link href="/dashboard/cleaner/upcoming" className="text-sm text-brand-600 font-medium min-h-[48px] flex items-center">
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {upcomingCleans.map((clean: any) => (
              <Card key={clean.id}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 flex flex-col items-center justify-center shrink-0">
                    <span className="text-xs text-gray-500 leading-none">
                      {new Date(clean.bookings?.checkout_date).toLocaleDateString('en-AU', { month: 'short' })}
                    </span>
                    <span className="text-lg font-bold text-gray-700 leading-none">
                      {new Date(clean.bookings?.checkout_date).getDate()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{clean.properties?.nickname}</p>
                    <p className="text-xs text-gray-500">{formatDate(clean.bookings?.checkout_date)}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
