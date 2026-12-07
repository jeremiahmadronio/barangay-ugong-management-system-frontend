/** Modal for locking or unlocking a user account with remarks. */
import { useState } from 'react'
import { FormModal } from '@/components/ui/FormModal'

interface LockAccountModalProps {
  open: boolean
  userName: string
  onClose: () => void
  onConfirmLock: (lockUntilDate?: string) => Promise<void>
}

export function LockAccountModal({
  open,
  userName,
  onClose,
  onConfirmLock,
}: LockAccountModalProps) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activePreset, setActivePreset] = useState<string | null>(null)

  const applyPreset = (hours: number, label: string) => {
    setActivePreset(label)
    const target = new Date(Date.now() + hours * 60 * 60 * 1000)
    const yyyy = target.getFullYear()
    const mm = String(target.getMonth() + 1).padStart(2, '0')
    const dd = String(target.getDate()).padStart(2, '0')
    const hh = String(target.getHours()).padStart(2, '0')
    const min = String(target.getMinutes()).padStart(2, '0')

    setDate(`${yyyy}-${mm}-${dd}`)
    setTime(`${hh}:${min}`)
  }

  const handleClear = () => {
    setActivePreset(null)
    setDate('')
    setTime('')
  }

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true)
      let combinedIso: string | undefined = undefined
      if (date) {
        combinedIso = `${date}T${time || '00:00'}`
      }
      await onConfirmLock(combinedIso)
      onClose()
    } catch (err) {
      console.error('Failed to lock account:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <FormModal
      open={open}
      title="Lock Account"
      submitLabel="Lock Account"
      isSubmitting={isSubmitting}
      maxWidthClass="max-w-md"
      onClose={onClose}
      onSubmit={handleSubmit}
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Updating <span className="font-semibold text-slate-900">{userName}</span> (account)
        </p>

        {/* Quick Presets */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Quick Duration
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: '1 Hour', hours: 1 },
              { label: '24 Hours', hours: 24 },
              { label: '7 Days', hours: 24 * 7 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.hours, preset.label)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  activePreset === preset.label
                    ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Separated Date & Time Pickers (Prevents Desktop DateTime Popout) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Lock Until <span className="font-normal text-slate-400">(optional)</span>
            </label>
            {(date || time) && (
              <button
                type="button"
                onClick={handleClear}
                className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {/* Date Input */}
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value)
                  setActivePreset(null)
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-800 outline-none transition-colors focus:border-slate-400 focus:bg-slate-50/40"
              />
            </div>

            {/* Time Input */}
            <div className="relative">
              <input
                type="time"
                value={time}
                onChange={(e) => {
                  setTime(e.target.value)
                  setActivePreset(null)
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-800 outline-none transition-colors focus:border-slate-400 focus:bg-slate-50/40"
              />
            </div>
          </div>

          <p className="mt-1.5 text-[11px] text-slate-500">
            If left empty, default lock period will be used.
          </p>
        </div>
      </div>
    </FormModal>
  )
}
