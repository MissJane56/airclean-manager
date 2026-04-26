'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { Invite, Property } from '@/types'

const schema = z.object({
  businessName: z.string().min(2, 'Business name is required'),
  abn: z.string().optional(),
  address: z.string().min(5, 'Address is required'),
  mobile: z.string().min(8, 'Mobile number is required'),
  preferredContact: z.enum(['sms', 'email', 'app']),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})
type FormData = z.infer<typeof schema>

export default function InvitePage() {
  const { token } = useParams<{ token: string }>()
  const router = useRouter()
  const [invite, setInvite] = useState<Invite | null>(null)
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [step, setStep] = useState<'register' | 'rates'>('register')
  const [pcId, setPcId] = useState('')

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { preferredContact: 'email' },
  })

  useEffect(() => {
    async function loadInvite() {
      const supabase = createClient()
      const { data: inv } = await supabase
        .from('invites')
        .select('*, properties(*)')
        .eq('token', token)
        .eq('used', false)
        .single()
      if (!inv) { setError('This invite link is invalid or has already been used.') }
      else {
        setInvite(inv)
        setProperty(inv.properties as unknown as Property)
      }
      setLoading(false)
    }
    loadInvite()
  }, [token])

  async function onRegister(data: FormData) {
    if (!invite) return
    setError('')
    const supabase = createClient()

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: invite.email,
      password: data.password,
    })
    if (signUpError || !authData.user) {
      setError(signUpError?.message ?? 'Registration failed')
      return
    }

    const userId = authData.user.id

    const { error: profileError } = await supabase.from('profiles').insert({
      id: userId, role: 'cleaner', full_name: data.businessName,
      email: invite.email, mobile: data.mobile,
    })
    if (profileError) { setError(profileError.message); return }

    const { error: cleanerError } = await supabase.from('cleaners').insert({
      id: userId, business_name: data.businessName, abn: data.abn || null,
      address: data.address, preferred_contact: data.preferredContact,
    })
    if (cleanerError) { setError(cleanerError.message); return }

    const { data: pc, error: pcError } = await supabase.from('property_cleaners').insert({
      property_id: invite.property_id, cleaner_id: userId, status: 'pending',
    }).select().single()
    if (pcError) { setError(pcError.message); return }

    // Mark invite used
    await supabase.from('invites').update({ used: true }).eq('id', invite.id)

    setPcId(pc.id)
    setStep('rates')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-500 border-t-transparent" />
      </div>
    )
  }

  if (error && !invite) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl p-8 text-center max-w-sm shadow-sm border border-gray-100">
          <div className="text-4xl mb-4">🔗</div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Invalid invite</h2>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white px-4 py-12">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-500 mb-4">
            <svg className="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">AirClean Manager</h1>
          <p className="text-gray-500 text-sm mt-1">
            You&apos;ve been invited to clean <strong>{property?.nickname}</strong>
          </p>
        </div>

        {step === 'register' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-semibold mb-1">Create your cleaner account</h2>
            <p className="text-sm text-gray-500 mb-6">Registering for: {invite?.email}</p>
            <form onSubmit={handleSubmit(onRegister)} className="space-y-4">
              <Input label="Business / trading name" placeholder="Smith Cleaning Services" error={errors.businessName?.message} {...register('businessName')} />
              <Input label="ABN (optional)" placeholder="12 345 678 901" error={errors.abn?.message} {...register('abn')} />
              <Input label="Business address" placeholder="123 Main St, Brisbane QLD 4000" error={errors.address?.message} {...register('address')} />
              <Input label="Mobile" type="tel" placeholder="+61 400 000 000" error={errors.mobile?.message} {...register('mobile')} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred contact method</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['email', 'sms', 'app'] as const).map(method => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setValue('preferredContact', method)}
                      className={`min-h-[48px] rounded-xl border-2 text-sm font-medium capitalize transition-colors
                        ${watch('preferredContact') === method
                          ? 'border-brand-500 bg-brand-50 text-brand-700'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                    >
                      {method === 'app' ? 'App' : method.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <Input label="Password" type="password" placeholder="Min. 8 characters" error={errors.password?.message} {...register('password')} />
              <Input label="Confirm password" type="password" placeholder="Repeat password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
              {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
              <Button type="submit" size="full" disabled={isSubmitting}>
                {isSubmitting ? 'Creating account…' : 'Create account & set rates'}
              </Button>
            </form>
          </div>
        )}

        {step === 'rates' && (
          <RateSetupStep
            pcId={pcId}
            propertyNickname={property?.nickname ?? ''}
            onComplete={() => router.push('/dashboard/cleaner')}
          />
        )}
      </div>
    </div>
  )
}

function RateSetupStep({ pcId, propertyNickname, onComplete }: {
  pcId: string
  propertyNickname: string
  onComplete: () => void
}) {
  const [rateType, setRateType] = useState<'hourly' | 'fixed'>('hourly')
  const [rateAmount, setRateAmount] = useState('')
  const [linenIncluded, setLinenIncluded] = useState(false)
  const [linenFee, setLinenFee] = useState('')
  const [extraCharges, setExtraCharges] = useState<{ label: string; amount: string }[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    setSaving(true)
    setError('')
    const supabase = createClient()
    const { error: err } = await supabase.from('property_cleaners').update({
      rate_type: rateType,
      rate_amount: parseFloat(rateAmount) || null,
      linen_included: linenIncluded,
      linen_fee: linenIncluded ? (parseFloat(linenFee) || null) : null,
      extra_charges: extraCharges
        .filter(c => c.label && c.amount)
        .map(c => ({ label: c.label, amount: parseFloat(c.amount) })),
    }).eq('id', pcId)
    if (err) { setError(err.message); setSaving(false); return }
    onComplete()
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Set your rates</h2>
        <p className="text-sm text-gray-500 mt-1">For cleaning <strong>{propertyNickname}</strong></p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Rate type</label>
        <div className="grid grid-cols-2 gap-3">
          {(['hourly', 'fixed'] as const).map(type => (
            <button
              key={type}
              onClick={() => setRateType(type)}
              className={`min-h-[48px] rounded-xl border-2 text-sm font-medium capitalize transition-colors
                ${rateType === type
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-gray-200 text-gray-600'}`}
            >
              {type === 'hourly' ? 'Hourly rate' : 'Fixed per clean'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {rateType === 'hourly' ? 'Hourly rate (AUD)' : 'Fixed rate per clean (AUD)'}
        </label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={rateAmount}
          onChange={e => setRateAmount(e.target.value)}
          placeholder="0.00"
          className="w-full h-14 px-4 rounded-xl border border-gray-300 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Linen fee</label>
        <div className="grid grid-cols-2 gap-3">
          {[true, false].map(val => (
            <button
              key={String(val)}
              onClick={() => setLinenIncluded(val)}
              className={`min-h-[48px] rounded-xl border-2 text-sm font-medium transition-colors
                ${linenIncluded === val
                  ? val ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-400 bg-gray-100 text-gray-700'
                  : 'border-gray-200 text-gray-600'}`}
            >
              {val ? 'Yes — add fee' : 'No linen fee'}
            </button>
          ))}
        </div>
        {linenIncluded && (
          <input
            type="number"
            min="0"
            step="0.01"
            value={linenFee}
            onChange={e => setLinenFee(e.target.value)}
            placeholder="Linen fee amount (AUD)"
            className="mt-3 w-full h-14 px-4 rounded-xl border border-gray-300 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">Additional surcharges</label>
          <button
            onClick={() => setExtraCharges(prev => [...prev, { label: '', amount: '' }])}
            className="text-sm text-brand-600 font-medium min-h-[48px] px-3"
          >
            + Add
          </button>
        </div>
        {extraCharges.map((charge, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input
              type="text"
              placeholder="Label"
              value={charge.label}
              onChange={e => setExtraCharges(prev => prev.map((c, idx) => idx === i ? { ...c, label: e.target.value } : c))}
              className="flex-1 h-12 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <input
              type="number"
              placeholder="$"
              value={charge.amount}
              onChange={e => setExtraCharges(prev => prev.map((c, idx) => idx === i ? { ...c, amount: e.target.value } : c))}
              className="w-24 h-12 px-3 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              onClick={() => setExtraCharges(prev => prev.filter((_, idx) => idx !== i))}
              className="min-h-[48px] min-w-[48px] flex items-center justify-center text-gray-400 hover:text-red-500"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

      <Button size="full" onClick={save} disabled={saving}>
        {saving ? 'Saving…' : 'Save rates & go to dashboard'}
      </Button>
    </div>
  )
}
