import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/lib/formatters'
import { Building2, RefreshCw, ChevronRight, Plus } from 'lucide-react'
import { SyncButton } from '@/components/dashboard/owner/SyncButton'

export default async function PropertiesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: properties } = await supabase
    .from('properties')
    .select('*')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: true })

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-900">Properties</h1>
        <Link href="/dashboard/owner/properties/new">
          <Button size="sm" className="gap-1.5">
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </Link>
      </div>

      {properties && properties.length > 0 ? (
        <div className="space-y-3">
          {properties.map((prop) => (
            <Card key={prop.id}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle>{prop.nickname}</CardTitle>
                  <p className="text-sm text-gray-500 mt-0.5">{prop.address}</p>
                  <div className="flex items-center gap-2 mt-2">
                    {prop.last_synced_at ? (
                      <span className="text-xs text-gray-400">
                        Last synced {formatDateTime(prop.last_synced_at)}
                      </span>
                    ) : (
                      <span className="text-xs text-orange-500">Not yet synced</span>
                    )}
                    {prop.sync_error && (
                      <span className="text-xs text-red-500">Sync error</span>
                    )}
                  </div>
                </div>
                <Link href={`/dashboard/owner/properties/${prop.id}`} className="min-h-[48px] min-w-[48px] flex items-center justify-center">
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </Link>
              </div>
              <div className="flex gap-2 mt-3">
                <SyncButton propertyId={prop.id} />
                <Link href={`/dashboard/owner/properties/${prop.id}/cleaners`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    Manage cleaners
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No properties yet</p>
          <p className="text-gray-400 text-sm mt-1">Add your first property to get started</p>
          <Link href="/dashboard/owner/properties/new">
            <Button className="mt-4">Add property</Button>
          </Link>
        </div>
      )}
    </div>
  )
}
