'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { showToast } from '@/components/ui/Toast'
import { LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

const schema = z.object({
  businessName: z.string().min(2),
  abn: z.string().optional(),
  address: z.string().optional(),
  mobile: z.string().optional(),
  stripeLink: z.string().url().or(z.literal('')).optional(),
  paypalLink: z.string().url().or(z.literal('')).optional(),
  zaiLink: z.string().url().or(z.literal('')).optional(),
  bankBsb: z.string().optional(),
  bankAccount: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function CleanerSettings() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const [{ data: profile }, { data: cleaner }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('cleaners').select('*').eq('id', user.id).single(),
      ])
      reset({
        businessName: cleaner?.business_name ?? '',
        abn: cleaner?.abn ?? '',
        address: cleaner?.address ?? '',
        mobile: profile?.mobile ?? '',
        stripeLink: cleaner?.stripe_link ?? '',
        paypalLink: cleaner?.paypal_link ?? '',
        zaiLink: cleaner?.zai_link ?? '',
        bankBsb: cleaner?.bank_bsb ?? '',
        bankAccount: cleaner?.bank_account ?? '',
      })
      setLoading(false)
    }
    load()
  }, [reset])

  async function onSubmit(data: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [profileResult, cleanerResult] = await Promise.all([
      supabase.from('profiles').update({ mobile: data.mobile }).eq('id', user.id),
      supabase.from('cleaners').update({
        business_name: data.businessName,
        abn: data.abn || null,
        address: data.address || null,
        stripe_link: data.stripeLink || null,
        paypal_link: data.paypalLink || null,
        zai_link: data.zaiLink || null,
        bank_bsb: data.bankBsb || null,
        bank_account: data.bankAccount || null,
      }).eq('id', user.id),
    ])

    if (profileResult.error || cleanerResult.error) {
      showToast('Failed to save settings', 'error')
    } else {
      showToast('Settings saved', 'success')
    }
  }

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <div className="p-4 animate-pulse space-y-4">{[...Array(6)].map((_, i) => <div key={i} className="h-14 bg-gray-200 rounded-xl" />)}</div>

  return (
    <div className="p-4 max-w-lg">
      <h1 className="text-xl font-bold text-gray-900 mb-5">Settings</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Business details</h2>
          <Input label="Business / trading name" error={errors.businessName?.message} {...register('businessName')} />
          <Input label="ABN" placeholder="12 345 678 901" {...register('abn')} />
          <Input label="Business address" {...register('address')} />
          <Input label="Mobile" type="tel" {...register('mobile')} />
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Payment links</h2>
          <Input label="Stripe payment link" type="url" placeholder="https://buy.stripe.com/..." {...register('stripeLink')} />
          <Input label="PayPal.Me URL" type="url" placeholder="https://paypal.me/yourbusiness" {...register('paypalLink')} />
          <Input label="Zai payment link" type="url" placeholder="https://..." {...register('zaiLink')} />
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Bank transfer</p>
            <div className="grid grid-cols-2 gap-2">
              <Input label="BSB" placeholder="000-000" {...register('bankBsb')} />
              <Input label="Account number" placeholder="12345678" {...register('bankAccount')} />
            </div>
            <p className="text-xs text-gray-400">Bank details are displayed on invoices as text only — not processed automatically.</p>
          </div>
        </div>

        <Button type="submit" size="full" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save settings'}
        </Button>
      </form>

      <button
        onClick={signOut}
        className="mt-6 w-full min-h-[48px] flex items-center justify-center gap-2 text-gray-500 hover:text-red-500 text-sm font-medium"
      >
        <LogOut className="w-4 h-4" />
        Sign out
      </button>
    </div>
  )
}
