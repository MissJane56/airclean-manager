'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { showToast } from '@/components/ui/Toast'
import { ArrowLeft } from 'lucide-react'

const schema = z.object({
  nickname: z.string().min(2, 'Nickname is required'),
  address: z.string().min(5, 'Address is required'),
  airbnbUrl: z.string().url().or(z.literal('')).optional(),
  icalUrl: z.string().url('Enter a valid iCal subscribe URL'),
})
type FormData = z.infer<typeof schema>

export default function NewPropertyPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setError('')
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: err } = await supabase.from('properties').insert({
      owner_id: user.id,
      nickname: data.nickname,
      address: data.address,
      airbnb_url: data.airbnbUrl || null,
      ical_url: data.icalUrl,
    })
    if (err) { setError(err.message); return }

    // Trigger background sync
    fetch('/api/sync-ical', { method: 'POST' }).catch(() => {})

    showToast('Property added!', 'success')
    router.push('/dashboard/owner/properties')
  }

  return (
    <div className="p-4 max-w-lg">
      <button
        onClick={() => router.back()}
        className="min-h-[48px] flex items-center gap-2 text-gray-600 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>
      <h1 className="text-xl font-bold text-gray-900 mb-5">Add property</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Property nickname" placeholder="Beach House" error={errors.nickname?.message} {...register('nickname')} />
        <Input label="Full address" placeholder="123 Ocean Dr, Gold Coast QLD 4217" error={errors.address?.message} {...register('address')} />
        <Input label="Airbnb listing URL (optional)" type="url" placeholder="https://airbnb.com.au/rooms/..." error={errors.airbnbUrl?.message} {...register('airbnbUrl')} />
        <div>
          <Input label="Airbnb iCal subscribe URL" type="url" placeholder="https://www.airbnb.com.au/calendar/ical/..." error={errors.icalUrl?.message} {...register('icalUrl')} />
          <p className="mt-1.5 text-xs text-gray-500">
            Airbnb → Your listings → Availability → Export calendar → Copy link
          </p>
        </div>
        {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
        <Button type="submit" size="full" disabled={isSubmitting}>
          {isSubmitting ? 'Adding…' : 'Add property'}
        </Button>
      </form>
    </div>
  )
}
