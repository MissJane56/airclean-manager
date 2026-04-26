import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Card, CardTitle } from '@/components/ui/Card'
import { PermissionStatusBadge } from '@/components/ui/Badge'
import { InviteCleanerForm } from '@/components/dashboard/owner/InviteCleanerForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default async function PropertyCleanersPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: property } = await supabase
    .from('properties')
    .select('*')
    .eq('id', params.id)
    .eq('owner_id', user.id)
    .single()

  if (!property) notFound()

  const { data: cleanerLinks } = await supabase
    .from('property_cleaners')
    .select('*, cleaners(business_name, abn, profiles(full_name, email, mobile))')
    .eq('property_id', params.id)
    .order('created_at', { ascending: true })

  return (
    <div className="p-4 max-w-lg">
      <Link href="/dashboard/owner/properties" className="min-h-[48px] flex items-center gap-2 text-gray-600 mb-4">
        <ArrowLeft className="w-4 h-4" />
        {property.nickname}
      </Link>
      <h1 className="text-xl font-bold text-gray-900 mb-1">Cleaners</h1>
      <p className="text-sm text-gray-500 mb-5">{property.address}</p>

      <InviteCleanerForm propertyId={property.id} propertyNickname={property.nickname} />

      {cleanerLinks && cleanerLinks.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Linked cleaners</h2>
          <div className="space-y-3">
            {cleanerLinks.map((link: any) => (
              <Card key={link.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{link.cleaners?.business_name}</CardTitle>
                    <p className="text-sm text-gray-500 mt-0.5">{link.cleaners?.profiles?.email}</p>
                    {link.rate_type && (
                      <p className="text-sm text-gray-600 mt-1">
                        {link.rate_type === 'hourly'
                          ? `$${link.rate_amount}/hr`
                          : `$${link.rate_amount} fixed`}
                        {link.linen_included && ` + $${link.linen_fee} linen`}
                      </p>
                    )}
                  </div>
                  <PermissionStatusBadge status={link.status} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
