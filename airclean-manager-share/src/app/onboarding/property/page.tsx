'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z.object({
  nickname: z.string().min(2, 'Property nickname is required'),
  address: z.string().min(5, 'Full address is required'),
  airbnbUrl: z.string().url('Enter a valid URL').or(z.literal('')).optional(),
  icalUrl: z.string().url('Enter a valid iCal URL'),
})
type FormData = z.infer<typeof schema>

export default function OnboardingPropertyPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setError('')
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error: err } = await supabase.from('properties').insert({
      owner_id: user.id,
      nickname: data.nickname,
      address: data.address,
      airbnb_url: data.airbnbUrl || null,
      ical_url: data.icalUrl,
    })
    if (err) { setError(err.message); return }

    // Trigger initial iCal sync
    try {
      await fetch('/api/sync-ical', { method: 'POST' })
    } catch { /* non-fatal */ }

    router.push('/dashboard/owner')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white px-4 py-12">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-100 mb-4">
            <span className="text-2xl">🏠</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Add your first property</h1>
          <p className="text-gray-500 text-sm mt-1">Connect your Airbnb calendar to get started</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Property nickname"
              placeholder="e.g. Beach House, City Apt 2B"
              error={errors.nickname?.message}
              {...register('nickname')}
            />
            <Input
              label="Full address"
              placeholder="123 Ocean Drive, Gold Coast QLD 4217"
              error={errors.address?.message}
              {...register('address')}
            />
            <Input
              label="Airbnb listing URL (optional)"
              type="url"
              placeholder="https://www.airbnb.com.au/rooms/..."
              error={errors.airbnbUrl?.message}
              {...register('airbnbUrl')}
            />
            <div>
              <Input
                label="Airbnb iCal subscribe URL"
                type="url"
                placeholder="https://www.airbnb.com.au/calendar/ical/..."
                error={errors.icalUrl?.message}
                {...register('icalUrl')}
              />
              <p className="mt-1.5 text-xs text-gray-500">
                Find this in Airbnb → Your listings → Availability → Export calendar → Copy link
              </p>
            </div>
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
            )}
            <Button type="submit" size="full" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Add property & continue'}
            </Button>
          </form>
          <button
            onClick={() => router.push('/dashboard/owner')}
            className="mt-3 w-full text-center text-sm text-gray-400 hover:text-gray-600 min-h-[48px] flex items-center justify-center"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  )
}
