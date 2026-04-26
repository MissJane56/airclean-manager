'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  invoicingName: z.string().min(2, 'Invoicing name is required'),
  email: z.string().email('Enter a valid email'),
  mobile: z.string().min(8, 'Enter a valid mobile number'),
})
type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const [sent, setSent] = useState(false)
  const [sentEmail, setSentEmail] = useState('')
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email: data.email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
        shouldCreateUser: true,
        data: {
          full_name: data.fullName,
          invoicing_name: data.invoicingName,
          mobile: data.mobile,
          role: 'owner',
        },
      },
    })
    if (error) { setError(error.message); return }
    setSentEmail(data.email)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <div className="text-5xl mb-4">📧</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Check your email</h2>
        <p className="text-sm text-gray-500">
          We sent a magic link to <strong>{sentEmail}</strong>.<br />Click it to finish creating your account.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-1">Create owner account</h2>
      <p className="text-sm text-gray-500 mb-6">Register as a property owner</p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full name" placeholder="Jane Smith" error={errors.fullName?.message} {...register('fullName')} />
        <Input
          label="Invoicing name"
          placeholder="Jane Smith Property Management"
          hint="Name that appears on invoices (may differ from your name)"
          error={errors.invoicingName?.message}
          {...register('invoicingName')}
        />
        <Input label="Email" type="email" placeholder="jane@example.com" error={errors.email?.message} {...register('email')} />
        <Input label="Mobile" type="tel" placeholder="+61 400 000 000" error={errors.mobile?.message} {...register('mobile')} />
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        <Button type="submit" size="full" disabled={isSubmitting}>
          {isSubmitting ? 'Sending magic link…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  )
}
