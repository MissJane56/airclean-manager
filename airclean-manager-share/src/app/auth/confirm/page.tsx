'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Session } from '@supabase/supabase-js'

export default function AuthConfirmPage() {
  const router = useRouter()
  const [status, setStatus] = useState('Signing you in…')
  const handled = useRef(false)

  useEffect(() => {
    const supabase = createClient()

    async function handleSession(session: Session) {
      if (handled.current) return
      handled.current = true

      const user = session.user
      const meta = user.user_metadata

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile && meta?.role === 'owner') {
        setStatus('Setting up your account…')
        await supabase.from('profiles').insert({
          id: user.id,
          role: 'owner',
          full_name: meta.full_name ?? '',
          email: user.email ?? '',
          mobile: meta.mobile ?? null,
        })
        await supabase.from('owners').insert({
          id: user.id,
          invoicing_name: meta.invoicing_name ?? '',
        })
        router.push('/onboarding/property')
        return
      }

      const role = profile?.role
      if (role === 'owner') router.push('/dashboard/owner')
      else if (role === 'cleaner') router.push('/dashboard/cleaner')
      else if (role === 'admin') router.push('/admin')
      else router.push('/')
    }

    // Handle error params (expired link etc.)
    const params = new URLSearchParams(window.location.search)
    if (params.get('error')) {
      const desc = params.get('error_description')?.replace(/\+/g, ' ') ?? 'Link expired or invalid'
      router.push(`/login?error=${encodeURIComponent(desc)}`)
      return
    }

    // With implicit flow, the client processes the hash token automatically.
    // Listen for SIGNED_IN and also check existing session immediately.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) handleSession(session)
    })

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) handleSession(session)
    })

    const timeout = setTimeout(() => {
      if (!handled.current) router.push('/login?error=auth')
    }, 8000)

    return () => {
      subscription.unsubscribe()
      clearTimeout(timeout)
    }
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-white flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4">✨</div>
        <p className="text-gray-600 text-lg">{status}</p>
      </div>
    </div>
  )
}
