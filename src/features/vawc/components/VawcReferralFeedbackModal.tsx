/** Modal form for logging partner agency feedback on a VAWC referral. */
import React, { useState, useEffect } from 'react'
import {
  X,
  Loader2,
  UploadCloud,
  FileText,
  Trash2,
} from 'lucide-react'
import {
  vawcService,
  fileToBase64,
} from '@/config/api/vawc/vawc.service'
import type { VawcReferralResponse } from '@/config/api/vawc/vawc.types'

interface VawcReferralFeedbackModalProps {
  isOpen: boolean
  caseId: string | number
  referral: VawcReferralResponse | null
  onClose: () => void
  onSuccess: () => void
  showFeedback: (options: { variant: 'success' | 'error'; title: string; description: string }) => void
}

export function VawcReferralFeedbackModal({
  isOpen,
  caseId,
  referral,
  onClose,
  onSuccess,
  showFeedback,
}: VawcReferralFeedbackModalProps) {
  const [dateReceived, setDateReceived] = useState<string>(
    new Date().toISOString().split('T')[0]
  )
  const [responseMode, setResponseMode] = useState<'update' | 'accepted' | 'declined'>('accepted')
  const [details, setDetails] = useState('')
  const [reasonForDecline, setReasonForDecline] = useState('')
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [existingFileName, setExistingFileName] = useState<string | null>(null)
  const [existingFileData, setExistingFileData] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen && referral) {
      if (referral.feedback) {
        if (referral.feedback.declinedByAgency) {
          setResponseMode('declined')
        } else if (referral.feedback.resolvesCase) {
          setResponseMode('accepted')
        } else {
          setResponseMode('update')
        }
        setDetails(referral.feedback.details || '')
        setReasonForDecline(referral.feedback.reasonForDecline || '')
        setExistingFileName(referral.feedback.proofFileName || null)
        setExistingFileData(referral.feedback.proofFileData || null)
      } else {
        setResponseMode('accepted')
        setDetails('')
        setReasonForDecline('')
        setExistingFileName(null)
        setExistingFileData(null)
      }
      setDateReceived(new Date().toISOString().split('T')[0])
      setAttachedFile(null)
    }
  }, [isOpen, referral])

  if (!isOpen || !referral) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showFeedback({
          variant: 'error',
          title: 'File Too Large',
          description: 'Please upload a document or image smaller than 10MB.',
        })
        return
      }
      setAttachedFile(file)
      setExistingFileName(null)
      setExistingFileData(null)
    }
  }

  const handleRemoveExistingFile = () => {
    setExistingFileName(null)
    setExistingFileData(null)
    setAttachedFile(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!dateReceived) {
      showFeedback({
        variant: 'error',
        title: 'Date Received Required',
        description: 'Please provide the date feedback was received.',
      })
      return
    }

    if (!details.trim()) {
      showFeedback({
        variant: 'error',
        title: 'Feedback Details Required',
        description: 'Please enter the agency feedback narrative or findings.',
      })
      return
    }

    if (responseMode === 'declined' && !reasonForDecline.trim()) {
      showFeedback({
        variant: 'error',
        title: 'Reason for Decline Required',
        description: 'Please provide the specific reason why the partner agency declined the referral.',
      })
      return
    }

    setIsSubmitting(true)
    try {
      let fileData: string | undefined = existingFileData || undefined
      let fileName: string | undefined = existingFileName || undefined

      if (attachedFile) {
        fileData = await fileToBase64(attachedFile)
        fileName = attachedFile.name
      }

      await vawcService.addReferralFeedback(caseId, referral.id!, {
        details: details.trim(),
        declinedByAgency: responseMode === 'declined',
        reasonForDecline: responseMode === 'declined' ? reasonForDecline.trim() : undefined,
        resolvesCase: responseMode === 'accepted',
        resolutionType: responseMode === 'accepted' ? 'Accepted by Partner Agency' : undefined,
        proofFileName: fileName,
        proofFileData: fileData,
      })

      showFeedback({
        variant: 'success',
        title: 'Feedback Saved Successfully',
        description: `Feedback from ${referral.referredTo || 'partner agency'} has been updated.`,
      })

      onSuccess()
      onClose()
    } catch (err: any) {
      console.error('Failed to log referral feedback:', err)
      showFeedback({
        variant: 'error',
        title: 'Submission Failed',
        description: err?.message || 'Failed to record agency feedback. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header matching BCPC */}
        <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Log Feedback / Agency Response
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Control No: {referral.referralControlNumber || 'REFERRAL'} · {referral.referredTo || 'Partner Agency'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Row 1: Date Received & Agency Response Status (BCPC Style Segmented Toggle) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Date Received <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={dateReceived}
                onChange={(e) => setDateReceived(e.target.value)}
                required
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 shadow-xs focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Agency Response Status <span className="text-rose-500">*</span>
              </label>
              <div className="flex h-10 p-1 bg-slate-100 rounded-xl border border-slate-200 w-full items-center">
                <button
                  type="button"
                  onClick={() => setResponseMode('update')}
                  className={`flex-1 h-full text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    responseMode === 'update'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Update Only
                </button>
                <button
                  type="button"
                  onClick={() => setResponseMode('accepted')}
                  className={`flex-1 h-full text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    responseMode === 'accepted'
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Accepted
                </button>
                <button
                  type="button"
                  onClick={() => setResponseMode('declined')}
                  className={`flex-1 h-full text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    responseMode === 'declined'
                      ? 'bg-white text-rose-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Declined
                </button>
              </div>
            </div>
          </div>

          {/* Decline Reason (if Declined) */}
          {responseMode === 'declined' && (
            <div className="space-y-1.5 p-4 rounded-xl border border-rose-200 bg-rose-50/40">
              <label className="block text-xs font-semibold text-rose-900">
                Reason for Decline <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={reasonForDecline}
                onChange={(e) => setReasonForDecline(e.target.value)}
                placeholder="e.g., Lack of jurisdiction, incomplete requirements, referred elsewhere"
                className="w-full h-10 px-3.5 rounded-xl border border-rose-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-colors"
              />
            </div>
          )}

          {/* Details / Findings Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Assessment Details & Findings / Recommendations <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">
                {details.length} / 1000
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={1000}
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Enter comprehensive findings, recommendations, and disposition received from partner agency..."
              className="w-full text-xs rounded-xl border border-slate-200 bg-white p-3.5 text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-colors resize-none leading-relaxed"
            />
          </div>

          {/* Supporting Document / Official Report (Optional) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Supporting Document / Official Report (Optional)
            </label>

            {attachedFile ? (
              <div className="flex items-center justify-between p-3.5 bg-slate-50/80 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <FileText size={16} className="text-blue-600 shrink-0" />
                  <span className="text-xs font-medium text-slate-800 truncate">
                    {attachedFile.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                  title="Remove file"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ) : existingFileName ? (
              <div className="flex items-center justify-between p-3.5 bg-slate-50/80 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <FileText size={16} className="text-blue-600 shrink-0" />
                  <span className="text-xs font-medium text-slate-800 truncate">
                    {existingFileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveExistingFile}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                  title="Remove file"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center p-4 border border-dashed border-slate-200 hover:border-blue-400 bg-slate-50/40 hover:bg-blue-50/20 rounded-xl cursor-pointer transition-colors">
                <UploadCloud size={20} className="text-blue-500 mb-1" />
                <span className="text-xs font-semibold text-slate-700">Click or drag file here</span>
                <span className="text-[11px] text-slate-400 mt-0.5">PDF, PNG, JPG (MAX. 10MB)</span>
                <input
                  type="file"
                  accept=".pdf,image/png,image/jpeg,image/jpg"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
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
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Recording Feedback...</span>
                </>
              ) : (
                <span>Record Feedback</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
