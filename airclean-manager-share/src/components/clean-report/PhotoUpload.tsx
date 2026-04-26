'use client'

import { useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  cleanId: string
  photos: string[]
  onChange: (photos: string[]) => void
}

export function PhotoUpload({ cleanId, photos, onChange }: Props) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || photos.length >= 5) return
    setUploading(true)
    const supabase = createClient()
    const newUrls: string[] = []

    for (let i = 0; i < Math.min(files.length, 5 - photos.length); i++) {
      const file = files[i]
      const ext = file.name.split('.').pop()
      const path = `${cleanId}/${Date.now()}-${i}.${ext}`

      const { error } = await supabase.storage
        .from('clean-photos')
        .upload(path, file, { upsert: true })

      if (!error) {
        const { data } = supabase.storage.from('clean-photos').getPublicUrl(path)
        newUrls.push(data.publicUrl)
      }
    }

    onChange([...photos, ...newUrls])
    setUploading(false)
  }

  function removePhoto(url: string) {
    onChange(photos.filter(p => p !== url))
  }

  return (
    <div>
      <div className="flex gap-2 flex-wrap">
        {photos.map((url, i) => (
          <div key={url} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200">
            <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removePhoto(url)}
              className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center"
            >
              <X className="w-3 h-3 text-white" />
            </button>
          </div>
        ))}

        {photos.length < 5 && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-brand-400 hover:text-brand-500 transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <div className="w-5 h-5 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Camera className="w-5 h-5" />
                <span className="text-[10px]">Add photo</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        capture="environment"
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      <p className="text-xs text-gray-400 mt-2">{photos.length}/5 photos</p>
    </div>
  )
}
