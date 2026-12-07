/** Modal form for issuing a new VAWC inter-agency referral. */
import { useState, useEffect, type FormEvent } from 'react'
import { X, Loader2 } from 'lucide-react'
import { vawcService } from '@/config/api/vawc/vawc.service'
import type { FeedbackOptions } from '@/hooks/useDialogs'

interface VawcIssueReferralModalProps {
  isOpen: boolean
  caseId: string | number
  caseNumber: string
  partyName?: string
  assignedOfficer?: string
  onClose: () => void
  onSuccess: () => void
  showFeedback: (props: FeedbackOptions) => void
}

const PRESET_AGENCIES = [
  'PNP - Women and Children Protection Center (WCPC) / Women\'s Desk',
  'City Social Welfare and Development Office (CSWD / DSWD)',
  'Public Attorney\'s Office (PAO) - Valenzuela District',
  'Office of the City Prosecutor - Valenzuela City',
  'City Health Office / Medical Facility (Medico-Legal)',
  'Crisis Intervention Center / Safe Shelter NGO',
  'Barangay Council for the Protection of Children (BCPC)',
  'Lupong Tagapamayapa (Conciliation / KP)',
  'Regional Trial Court (RTC) - Family Court',
  'Other (Specify Office / Agency)',
]

const REFERRAL_PURPOSES = [
  'Safety / Protection Assessment',
  'Medical & Medico-Legal Examination',
  'Psychosocial Intervention / Counseling',
  'Temporary Shelter / Protective Custody',
  'Legal Assistance / Inquest Filing',
  'Court Protection Order (TPO / PPO)',
  'Community-based Support & Livelihood',
  'Other Specialized Assistance',
]

export function VawcIssueReferralModal({
  isOpen,
  caseId,
  caseNumber,
  partyName,
  assignedOfficer,
  onClose,
  onSuccess,
  showFeedback,
}: VawcIssueReferralModalProps) {
  const [selectedAgency, setSelectedAgency] = useState<string>('')
  const [customAgency, setCustomAgency] = useState<string>('')
  const [referralPurpose, setReferralPurpose] = useState<string>('Safety / Protection Assessment')
  const [grounds, setGrounds] = useState<string>('')
  const [dateIssued, setDateIssued] = useState<string>(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [referredBy, setReferredBy] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setSelectedAgency('')
      setCustomAgency('')
      setReferralPurpose('Safety / Protection Assessment')
      setGrounds('')
      const today = new Date()
      setDateIssued(today.toISOString().split('T')[0])
      setReferredBy(assignedOfficer || 'VAWC Desk Officer')
    }
  }, [isOpen, assignedOfficer])

  if (!isOpen) return null

  const resolvedAgency =
    selectedAgency === 'Other (Specify Office / Agency)'
      ? customAgency.trim()
      : selectedAgency

  const isFormValid =
    Boolean(resolvedAgency) &&
    grounds.trim().length > 0 &&
    Boolean(dateIssued)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!resolvedAgency) {
      showFeedback({
        variant: 'error',
        title: 'Recipient Agency Required',
        description: 'Please select or specify the agency / office where this case will be referred.',
      })
      return
    }

    if (!grounds.trim()) {
      showFeedback({
        variant: 'error',
        title: 'Grounds Required',
        description: 'Please provide the specific reasons / grounds for referring this case.',
      })
      return
    }

    setIsSubmitting(true)
    try {
      await vawcService.createReferral(caseId, {
        referredTo: resolvedAgency,
        grounds: grounds.trim(),
        referredBy: referredBy.trim() || 'VAWC Desk Officer',
        referralDate: dateIssued ? `${dateIssued}T12:00:00` : new Date().toISOString(),
      })

      showFeedback({
        variant: 'success',
        title: 'Case Referral Issued',
        description: `Case ${caseNumber} has been officially referred to ${resolvedAgency}.`,
      })

      onSuccess()
      onClose()
    } catch (err: any) {
      console.error('Failed to issue referral:', err)
      showFeedback({
        variant: 'error',
        title: 'Referral Failed',
        description:
          err?.message ||
          err?.response?.data?.message ||
          'Failed to issue referral. Please check connection and try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Word count calculator matching BCPC
  const wordCount = grounds.trim() ? grounds.trim().split(/\s+/).length : 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Clean Header matching BCPC */}
        <div className="px-6 py-4.5 bg-white border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Issue Case Referral
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs font-semibold text-slate-500">
                Case {caseNumber}
              </span>
              {partyName && (
                <>
                  <span className="text-slate-300 text-xs">•</span>
                  <span className="text-xs font-medium text-slate-600 truncate max-w-[360px]">
                    {partyName}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Clean Form Body with BCPC Section Numbers */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[78vh]">
          {/* Section 1: Target Agency & Referral Purpose */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">
              1. Target Agency & Referral Purpose
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  REFERRED TO (AGENCY / OFFICE) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedAgency}
                  onChange={(e) => setSelectedAgency(e.target.value)}
                  required
                  disabled={isSubmitting}
                  className="w-full h-10 px-3 pr-8 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors cursor-pointer"
                >
                  <option value="">— Select Agency / Office —</option>
                  {PRESET_AGENCIES.map((agency) => (
                    <option key={agency} value={agency}>
                      {agency}
                    </option>
                  ))}
                </select>
                {selectedAgency === 'Other (Specify Office / Agency)' && (
                  <div className="pt-2">
                    <input
                      type="text"
                      placeholder="Enter full agency or office name..."
                      value={customAgency}
                      onChange={(e) => setCustomAgency(e.target.value)}
                      required
                      disabled={isSubmitting}
                      className="w-full h-10 px-3 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  REFERRAL PURPOSE <span className="text-rose-500">*</span>
                </label>
                <select
                  value={referralPurpose}
                  onChange={(e) => setReferralPurpose(e.target.value)}
                  required
                  disabled={isSubmitting}
                  className="w-full h-10 px-3 pr-8 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors cursor-pointer"
                >
                  {REFERRAL_PURPOSES.map((purpose) => (
                    <option key={purpose} value={purpose}>
                      {purpose}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Grounds & Legal Basis */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">
              2. Grounds & Legal Basis
            </h3>
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                GROUNDS / REASON FOR REFERRAL <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="State the specific reasons, nature of protection needed, or legal grounds..."
                value={grounds}
                onChange={(e) => setGrounds(e.target.value)}
                required
                disabled={isSubmitting}
                className="w-full p-3.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors resize-none placeholder:text-slate-400 leading-relaxed"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Provide details on the reason for this referral</span>
                <span className="font-medium tabular-nums">{wordCount} / 150 words</span>
              </div>
            </div>
          </div>

          {/* Section 3: Endorsement Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">
              3. Endorsement Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  DATE ISSUED <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={dateIssued}
                  onChange={(e) => setDateIssued(e.target.value)}
                  required
                  disabled={isSubmitting}
                  className="w-full h-10 px-3.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  REFERRED BY
                </label>
                <input
                  type="text"
                  value={referredBy}
                  onChange={(e) => setReferredBy(e.target.value)}
                  placeholder="Officer name"
                  disabled={isSubmitting}
                  className="w-full h-10 px-3.5 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Modal Actions matching BCPC */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isFormValid}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={13} className="animate-spin inline mr-1.5" />
                  <span>Issuing Referral...</span>
                </>
              ) : (
                <span>Issue Referral</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
