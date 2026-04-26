import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardTitle } from '@/components/ui/Card'
import { Badge, PermissionStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/formatters'
import { Calendar, ChevronRight, CheckCircle, XCircle } from 'lucide-react'
import { ApproveDeclineButtons } from '@/components/dashboard/owner/ApproveDeclineButtons'

export default async function OwnerHomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Upcoming bookings (next 30 days)
  const today = new Date().toISOString().split('T')[0]
  const in30 = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, properties!inner(nickname, address, owner_id)')
    .eq('properties.owner_id', user.id)
    .gte('checkout_date', today)
    .lte('checkout_date', in30)
    .order('checkout_date', { ascending: true })
    .limit(5)

  // Pending permission requests
  const { data: pendingRequests } = await supabase
    .from('property_cleaners')
    .select('*, properties!inner(nickname, owner_id), cleaners(business_name, profiles(full_name, email))')
    .eq('properties.owner_id', user.id)
    .eq('status', 'pending')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single()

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

      {/* Pending permission requests */}
      {pendingRequests && pendingRequests.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Cleaner requests ({pendingRequests.length})
          </h2>
          <div className="space-y-3">
            {pendingRequests.map((req: any) => (
              <Card key={req.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{req.cleaners?.business_name}</CardTitle>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Wants to clean <strong>{req.properties?.nickname}</strong>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{req.cleaners?.profiles?.email}</p>
                  </div>
                  <PermissionStatusBadge status={req.status} />
                </div>
                <ApproveDeclineButtons pcId={req.id} />
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming bookings */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Upcoming checkouts</h2>
          <Link href="/dashboard/owner/bookings" className="text-sm text-brand-600 font-medium min-h-[48px] flex items-center">
            View all
          </Link>
        </div>
        {bookings && bookings.length > 0 ? (
          <div className="space-y-3">
            {bookings.map((booking: any) => (
              <Card key={booking.id}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 flex flex-col items-center justify-center shrink-0">
                    <span className="text-xs text-brand-600 font-medium leading-none">
                      {new Date(booking.checkout_date).toLocaleDateString('en-AU', { month: 'short' })}
                    </span>
                    <span className="text-lg font-bold text-brand-700 leading-none">
                      {new Date(booking.checkout_date).getDate()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{booking.properties?.nickname}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Checkout {formatDate(booking.checkout_date)}
                      {booking.guest_name && ` · ${booking.guest_name}`}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-8">
            <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm">No upcoming checkouts in the next 30 days</p>
            <Link href="/dashboard/owner/properties">
              <Button variant="secondary" size="sm" className="mt-3">Manage properties</Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  )
}
