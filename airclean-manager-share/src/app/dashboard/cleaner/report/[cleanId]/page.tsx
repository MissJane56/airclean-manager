'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Textarea'
import { EmojiRating } from '@/components/clean-report/EmojiRating'
import { MicButton } from '@/components/clean-report/MicButton'
import { PhotoUpload } from '@/components/clean-report/PhotoUpload'
import { showToast } from '@/components/ui/Toast'
import { ArrowLeft, CheckCircle } from 'lucide-react'

const schema = z.object({
  arrivalTime: z.string().min(1, 'Arrival time is required'),
  departureTime: z.string().min(1, 'Departure time is required'),
  cleanlinessRating: z.number().min(1).max(5),
  binsTakenOut: z.boolean(),
  dishesStatus: z.enum(['yes', 'no', 'na']),
  propertyTidy: z.boolean(),
  breakagesReported: z.boolean(),
  breakagesNotes: z.string().optional(),
  additionalNotes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

type DishOption = 'yes' | 'no' | 'na'

export default function CleanReportPage() {
  const { cleanId } = useParams<{ cleanId: string }>()
  const router = useRouter()
  const [clean, setClean] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [photos, setPhotos] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      binsTakenOut: false,
      dishesStatus: 'yes',
      propertyTidy: true,
      breakagesReported: false,
    },
  })

  const breakagesReported = watch('breakagesReported')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase
        .from('cleans')
        .select('*, properties(nickname, address), bookings(checkout_date)')
        .eq('id', cleanId)
        .single()
      setClean(data)
      setLoading(false)
    }
    load()
  }, [cleanId])

  async function onSubmit(data: FormData) {
    setSubmitting(true)
    try {
      const res = await fetch('/api/submit-clean-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cleanId, ...data, photos }),
      })
      if (res.ok) {
        setSubmitted(true)
      } else {
        const { error } = await res.json()
        showToast(error || 'Failed to submit report', 'error')
      }
    } catch {
      showToast('Submission failed', 'error')
    }
    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-500 border-t-transparent" />
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Report submitted!</h1>
        <p className="text-gray-500 mb-2">Great work — your clean report has been saved.</p>
        <p className="text-gray-400 text-sm mb-8">An invoice has been generated and emailed to the property owner.</p>
        <Button size="full" onClick={() => router.push('/dashboard/cleaner')} className="max-w-xs">
          Back to dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-[500px] mx-auto px-4 pb-10 pt-4">
      <button
        onClick={() => router.back()}
        className="min-h-[48px] flex items-center gap-2 text-gray-600 mb-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Clean report</h1>
        {clean && (
          <p className="text-sm text-gray-500 mt-0.5">
            {clean.properties?.nickname} · {clean.properties?.address}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* Times */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Arrival time</label>
            <input
              type="time"
              {...register('arrivalTime')}
              className="w-full h-14 px-3 rounded-xl border border-gray-300 text-base text-center font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.arrivalTime && <p className="mt-1 text-xs text-red-600">{errors.arrivalTime.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Departure time</label>
            <input
              type="time"
              {...register('departureTime')}
              className="w-full h-14 px-3 rounded-xl border border-gray-300 text-base text-center font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {errors.departureTime && <p className="mt-1 text-xs text-red-600">{errors.departureTime.message}</p>}
          </div>
        </div>

        {/* Cleanliness rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Guest cleanliness left
          </label>
          <Controller
            name="cleanlinessRating"
            control={control}
            render={({ field }) => (
              <EmojiRating value={field.value} onChange={field.onChange} />
            )}
          />
          {errors.cleanlinessRating && <p className="mt-1 text-xs text-red-600">Please rate the cleanliness</p>}
        </div>

        {/* Bins taken out */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Bins taken out?</label>
          <Controller
            name="binsTakenOut"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => field.onChange(true)}
                  className={`min-h-[48px] rounded-xl border-2 font-semibold transition-colors
                    ${field.value === true ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'}`}>
                  YES
                </button>
                <button type="button" onClick={() => field.onChange(false)}
                  className={`min-h-[48px] rounded-xl border-2 font-semibold transition-colors
                    ${field.value === false ? 'border-red-400 bg-red-50 text-red-700' : 'border-gray-200 text-gray-600'}`}>
                  NO
                </button>
              </div>
            )}
          />
        </div>

        {/* Dishes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Dishes cleaned / dishwasher run?</label>
          <Controller
            name="dishesStatus"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-3 gap-2">
                {(['yes', 'no', 'na'] as DishOption[]).map(opt => (
                  <button key={opt} type="button" onClick={() => field.onChange(opt)}
                    className={`min-h-[48px] rounded-xl border-2 font-semibold text-sm transition-colors
                      ${field.value === opt
                        ? opt === 'yes' ? 'border-green-500 bg-green-50 text-green-700'
                          : opt === 'no' ? 'border-red-400 bg-red-50 text-red-700'
                          : 'border-gray-400 bg-gray-100 text-gray-700'
                        : 'border-gray-200 text-gray-600'}`}>
                    {opt.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          />
        </div>

        {/* Property tidy */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Property left tidy?</label>
          <Controller
            name="propertyTidy"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => field.onChange(true)}
                  className={`min-h-[48px] rounded-xl border-2 font-semibold transition-colors
                    ${field.value === true ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'}`}>
                  YES
                </button>
                <button type="button" onClick={() => field.onChange(false)}
                  className={`min-h-[48px] rounded-xl border-2 font-semibold transition-colors
                    ${field.value === false ? 'border-red-400 bg-red-50 text-red-700' : 'border-gray-200 text-gray-600'}`}>
                  NO
                </button>
              </div>
            )}
          />
        </div>

        {/* Breakages */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Any breakages reported?</label>
          <Controller
            name="breakagesReported"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => field.onChange(true)}
                  className={`min-h-[48px] rounded-xl border-2 font-semibold transition-colors
                    ${field.value === true ? 'border-orange-400 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600'}`}>
                  YES
                </button>
                <button type="button" onClick={() => field.onChange(false)}
                  className={`min-h-[48px] rounded-xl border-2 font-semibold transition-colors
                    ${field.value === false ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'}`}>
                  NO
                </button>
              </div>
            )}
          />
          {breakagesReported && (
            <div className="mt-3 flex gap-2 items-start">
              <Controller
                name="breakagesNotes"
                control={control}
                render={({ field }) => (
                  <Textarea
                    placeholder="Describe the breakage(s)…"
                    className="flex-1"
                    {...field}
                  />
                )}
              />
              <MicButton
                onTranscript={text =>
                  setValue('breakagesNotes', (watch('breakagesNotes') ? watch('breakagesNotes') + ' ' : '') + text)
                }
              />
            </div>
          )}
        </div>

        {/* Additional notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Additional notes</label>
          <div className="flex gap-2 items-start">
            <Controller
              name="additionalNotes"
              control={control}
              render={({ field }) => (
                <Textarea
                  placeholder="Any other observations…"
                  className="flex-1"
                  {...field}
                />
              )}
            />
            <MicButton
              onTranscript={text =>
                setValue('additionalNotes', (watch('additionalNotes') ? watch('additionalNotes') + ' ' : '') + text)
              }
            />
          </div>
        </div>

        {/* Photos */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Photos (up to 5)</label>
          <PhotoUpload cleanId={cleanId} photos={photos} onChange={setPhotos} />
        </div>

        {/* Submit */}
        <Button
          type="submit"
          size="full"
          disabled={submitting}
          className="!h-16 text-xl sticky bottom-4 shadow-lg"
        >
          {submitting ? 'Submitting…' : 'Submit clean report'}
        </Button>
      </form>
    </div>
  )
}
