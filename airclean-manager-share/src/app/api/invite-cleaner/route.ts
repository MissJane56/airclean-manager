import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Resend } from 'resend'
import { InviteEmail } from '@/emails/InviteEmail'
import { randomUUID } from 'crypto'
import React from 'react'

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    const { email, propertyId, propertyNickname } = await req.json()
    if (!email || !propertyId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const { data: ownerProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const token = randomUUID()
    const { error: inviteError } = await supabase.from('invites').insert({
      property_id: propertyId,
      invited_by: user.id,
      email,
      token,
    })
    if (inviteError) return NextResponse.json({ error: inviteError.message }, { status: 500 })

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: `You've been invited to clean ${propertyNickname}`,
      react: React.createElement(InviteEmail, {
        propertyNickname,
        ownerName: ownerProfile?.full_name ?? 'A property owner',
        inviteUrl,
      }),
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
