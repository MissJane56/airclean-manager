'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { showToast } from '@/components/ui/Toast'
import { Mail } from 'lucide-react'

interface Props {
  propertyId: string
  propertyNickname: string
}

export function InviteCleanerForm({ propertyId, propertyNickname }: Props) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const router = useRouter()

  async function handleInvite() {
    if (!email) return
    setLoading(true)
    try {
      const res = await fetch('/api/invite-cleaner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, propertyId, propertyNickname }),
      })
      if (res.ok) {
        showToast(`Invite sent to ${email}`, 'success')
        setEmail('')
        setOpen(false)
        router.refresh()
      } else {
        const { error } = await res.json()
        showToast(error || 'Failed to send invite', 'error')
      }
    } catch {
      showToast('Failed to send invite', 'error')
    }
    setLoading(false)
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="w-full gap-2">
        <Mail className="w-4 h-4" />
        Invite a cleaner
      </Button>
    )
  }

  return (
    <div className="bg-brand-50 rounded-2xl p-4 space-y-3">
      <h3 className="font-semibold text-gray-900">Invite cleaner to {propertyNickname}</h3>
      <Input
        type="email"
        label="Cleaner's email"
        placeholder="cleaner@example.com"
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <div className="flex gap-2">
        <Button size="md" onClick={handleInvite} disabled={loading || !email} className="flex-1">
          {loading ? 'Sending…' : 'Send invite'}
        </Button>
        <Button variant="secondary" size="md" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  )
}
