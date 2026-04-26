'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { showToast } from '@/components/ui/Toast'
import { RefreshCw } from 'lucide-react'

export function AdminSyncButton() {
  const [syncing, setSyncing] = useState(false)

  async function handleSync() {
    setSyncing(true)
    try {
      const res = await fetch('/api/sync-ical', { method: 'POST' })
      const data = await res.json()
      if (res.ok) {
        showToast(`iCal sync complete — ${data.synced} events processed`, 'success')
      } else {
        showToast(data.error || 'Sync failed', 'error')
      }
    } catch {
      showToast('Sync failed', 'error')
    }
    setSyncing(false)
  }

  return (
    <Button onClick={handleSync} disabled={syncing} variant="secondary" className="gap-2">
      <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
      {syncing ? 'Syncing all iCal feeds…' : 'Sync all iCal feeds now'}
    </Button>
  )
}
