import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      const user = data.user
      const meta = user.user_metadata

      // Use admin client for DB ops — session cookies aren't propagated within the same request
      const admin = await createAdminClient()

      const { data: profile } = await admin
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile && meta?.role === 'owner') {
        await admin.from('profiles').insert({
          id: user.id,
          role: 'owner',
          full_name: meta.full_name ?? '',
          email: user.email ?? '',
          mobile: meta.mobile ?? null,
        })
        await admin.from('owners').insert({
          id: user.id,
          invoicing_name: meta.invoicing_name ?? '',
        })
        return NextResponse.redirect(new URL('/onboarding/property', origin))
      }

      const role = profile?.role
      if (role === 'owner') return NextResponse.redirect(new URL('/dashboard/owner', origin))
      if (role === 'cleaner') return NextResponse.redirect(new URL('/dashboard/cleaner', origin))
      if (role === 'admin') return NextResponse.redirect(new URL('/admin', origin))
    }
  }

  return NextResponse.redirect(new URL('/login?error=auth', origin))
}
