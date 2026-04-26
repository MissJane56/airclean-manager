'use client'

import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { showToast } from '@/components/ui/Toast'
import { useRouter } from 'next/navigation'

export function SyncButton({ propertyId }: { propertyId: string }) {
  const [syncing, setSyncing] = useState(false)
  const router = useRouter()

  async function handleSync() {
    setSyncing(true)
    try {
      const res = await fetch('/api/sync-ical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ propertyId }),
      })
      if (res.ok) {
        showToast('Calendar synced successfully', 'success')
        router.refresh()
      } else {
        showToast('Sync failed — check iCal URL', 'error')
      }
    } catch {
      showToast('Sync failed', 'error')
    }
    setSyncing(false)
  }

  return (
    <Button variant="secondary" size="sm" onClick={handleSync} disabled={syncing} className="gap-1.5">
      <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
      {syncing ? 'Syncing…' : 'Sync now'}
    </Button>
  )
}
