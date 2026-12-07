/** Referrals tab panel listing VAWC endorsements with status filters and feedback records. */
import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  FileText,
  Loader2,
  Paperclip,
} from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/table/Badge'
import { FeedbackDialog } from '@/components/ui/FeedbackDialog'
import { useAuth } from '@/hooks/useAuth'
import { useDialogs } from '@/hooks/useDialogs'
import { vawcService } from '@/config/api/vawc/vawc.service'
import type { VawcReferralResponse } from '@/config/api/vawc/vawc.types'
import { formatDate } from '@/utils/formatters'
import { generateReferralLetter } from '../generateReferralDocument'
import { VawcIssueReferralModal } from './VawcIssueReferralModal'
import { VawcReferralFeedbackModal } from './VawcReferralFeedbackModal'

export interface VawcReferralsPanelProps {
  caseId: string | number
  caseNumber: string
  caseStatus?: string
  victimName: string
  victimAddress?: string
  victimContact?: string
  respondentName: string
  respondentAddress?: string
  respondentContact?: string
  violenceType?: string
  incidentDate?: string
  incidentPlace?: string
  dateFiled?: string
  assignedOfficer?: string
  onReferralUpdated?: () => void
}

type ReferralFilter = 'all' | 'pending' | 'accepted' | 'declined' | 'cancelled'

function getReferralStatusTone(status?: string): BadgeTone {
  const norm = String(status || '').toUpperCase()
  if (norm.includes('PENDING') || norm === 'ACTIVE') return 'amber'
  if (norm === 'ACCEPTED' || norm === 'COMPLETED' || norm === 'RESOLVED' || norm === 'SETTLED') return 'emerald'
  if (norm === 'DECLINED') return 'rose'
  if (norm === 'CANCELLED') return 'slate'
  return 'sky'
}

function formatReferralStatusLabel(status?: string): string {
  const norm = String(status || '').toUpperCase()
  if (norm.includes('PENDING') || norm === 'ACTIVE') return 'Referral Pending'
  if (norm === 'ACCEPTED') return 'Referral Accepted'
  if (norm === 'RESOLVED') return 'Resolved'
  if (norm === 'DECLINED') return 'Declined'
  if (norm === 'CANCELLED') return 'Cancelled'
  if (norm === 'COMPLETED' || norm === 'REFERRED') return 'Referred'
  return status || 'Referral Pending'
}

export function VawcReferralsPanel({
  caseId,
  caseNumber,
  caseStatus,
  victimName,
  victimAddress,
  victimContact,
  respondentName,
  respondentAddress,
  respondentContact,
  violenceType,
  incidentDate,
  incidentPlace,
  dateFiled,
  assignedOfficer,
  onReferralUpdated,
}: VawcReferralsPanelProps) {
  const { currentRole } = useAuth()
  const isSystemAdmin = currentRole === 'rootadmin' || currentRole === 'admin'

  const [referrals, setReferrals] = useState<VawcReferralResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<ReferralFilter>('all')
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false)
  const [feedbackReferral, setFeedbackReferral] = useState<VawcReferralResponse | null>(null)
  const [printingId, setPrintingId] = useState<number | null>(null)
  const { showFeedback, feedbackDialogProps } = useDialogs()

  const isCaseClosed = caseStatus === 'SETTLED' || caseStatus === 'DISMISSED' || caseStatus === 'WITHDRAWN'

  const fetchReferrals = useCallback(async () => {
    if (!caseId) return
    setIsLoading(true)
    try {
      const data = await vawcService.getReferrals(caseId)
      const list = Array.isArray(data) ? [...data] : []
      list.sort((a, b) => {
        const timeA = new Date(a.referralDate || a.createdAt || 0).getTime()
        const timeB = new Date(b.referralDate || b.createdAt || 0).getTime()
        return timeB - timeA
      })
      setReferrals(list)
    } catch (err) {
      console.error('Failed to fetch VAWC referrals:', err)
      setReferrals([])
    } finally {
      setIsLoading(false)
    }
  }, [caseId])

  useEffect(() => {
    fetchReferrals()
  }, [fetchReferrals])

  // Counts for filter pills matching BCPC
  const counts = useMemo(() => {
    let pending = 0
    let accepted = 0
    let declined = 0
    let cancelled = 0

    referrals.forEach((r) => {
      const s = String(r.status || '').toUpperCase()
      const fb = r.feedback
      if (fb?.declinedByAgency || s === 'DECLINED') declined++
      else if (fb?.resolvesCase || s === 'ACCEPTED' || s === 'RESOLVED') accepted++
      else if (s === 'CANCELLED') cancelled++
      else pending++
    })

    return {
      all: referrals.length,
      pending,
      accepted,
      declined,
      cancelled,
    }
  }, [referrals])

  const filterTabs = useMemo<{ id: ReferralFilter; label: string; count: number }[]>(
    () => [
      { id: 'all', label: 'All', count: counts.all },
      { id: 'pending', label: 'Pending', count: counts.pending },
      { id: 'accepted', label: 'Accepted', count: counts.accepted },
      { id: 'declined', label: 'Declined', count: counts.declined },
      { id: 'cancelled', label: 'Cancelled', count: counts.cancelled },
    ],
    [counts]
  )

  const filteredReferrals = useMemo(() => {
    if (statusFilter === 'all') return referrals
    return referrals.filter((r) => {
      const s = String(r.status || '').toUpperCase()
      const fb = r.feedback
      if (statusFilter === 'declined') return fb?.declinedByAgency || s === 'DECLINED'
      if (statusFilter === 'accepted') return fb?.resolvesCase || s === 'ACCEPTED' || s === 'RESOLVED'
      if (statusFilter === 'cancelled') return s === 'CANCELLED'
      if (statusFilter === 'pending') {
        return !fb?.declinedByAgency && !fb?.resolvesCase && s !== 'DECLINED' && s !== 'ACCEPTED' && s !== 'CANCELLED'
      }
      return true
    })
  }, [referrals, statusFilter])

  const handlePrintReferral = async (referralItem: VawcReferralResponse) => {
    try {
      setPrintingId(referralItem.id || 0)
      await generateReferralLetter({
        caseNumber: caseNumber || '2026-VAWC',
        referralControlNumber: referralItem.referralControlNumber || 'REF-2026-VAWC',
        complainantName: victimName || 'Complainant',
        complainantAddress: victimAddress,
        complainantContact: victimContact,
        respondentName: respondentName || 'Respondent',
        respondentAddress: respondentAddress,
        respondentContact: respondentContact,
        violenceType: violenceType || 'VAWC Incident',
        incidentDate: incidentDate ? formatDate(incidentDate) : undefined,
        incidentPlace: incidentPlace,
        dateFiled: dateFiled ? formatDate(dateFiled) : undefined,
        referredTo: referralItem.referredTo || 'Partner Agency',
        referralDate: referralItem.referralDate ? formatDate(referralItem.referralDate) : formatDate(new Date()),
        grounds: referralItem.grounds || 'Referred for protective measures and partner intervention.',
        assignedOfficerName: referralItem.referredBy || assignedOfficer || 'VAWC Desk Officer',
      })
    } catch (err) {
      console.error('Failed to print referral document:', err)
      showFeedback({
        variant: 'error',
        title: 'Print Failed',
        description: 'Failed to generate referral letter for printing. Please try again.',
      })
    } finally {
      setPrintingId(null)
    }
  }

  const handleViewFeedbackFile = (base64Data?: string, fileName?: string) => {
    if (!base64Data) return
    try {
      let cleanData = base64Data
      let mimeType = 'application/pdf'
      if (cleanData.startsWith('data:')) {
        const parts = cleanData.split(',')
        const mimeMatch = parts[0].match(/:(.*?);/)
        if (mimeMatch) mimeType = mimeMatch[1]
        cleanData = parts[1]
      } else {
        const lowerName = (fileName || '').toLowerCase()
        if (lowerName.endsWith('.png')) mimeType = 'image/png'
        else if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) mimeType = 'image/jpeg'
        else mimeType = 'application/pdf'
      }

      const byteCharacters = atob(cleanData)
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: mimeType })
      const fileUrl = URL.createObjectURL(blob)

      const win = window.open(fileUrl, '_blank')
      if (!win) {
        const a = document.createElement('a')
        a.href = fileUrl
        a.download = fileName || 'referral_document.pdf'
        a.click()
      }
    } catch (err) {
      console.error('Failed to preview file:', err)
      showFeedback({
        variant: 'error',
        title: 'File Preview Failed',
        description: 'Failed to open the attached document.',
      })
    }
  }

  const handleSuccess = () => {
    fetchReferrals()
    onReferralUpdated?.()
  }

  return (
    <>
      <div className="space-y-6">
        {/* Content Area */}
        {isLoading ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-12 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 size={28} className="animate-spin text-blue-600" />
            <p className="text-xs font-medium">Checking case referral records...</p>
          </div>
        ) : referrals.length === 0 ? (
          /* Clean Empty State matching BCPC */
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 border border-slate-100 mb-3">
              <FileText size={22} strokeWidth={1.5} />
            </div>
            <h3 className="text-sm font-semibold text-slate-800 mb-1">
              Inter-Agency Referrals
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
              No external referrals issued to PNP Women's Desk, CSWD/DSWD, or legal offices for this case yet.
            </p>
            {!isSystemAdmin && !isCaseClosed && (
              <button
                type="button"
                onClick={() => setIsIssueModalOpen(true)}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                Issue Referral
              </button>
            )}
          </div>
        ) : (
          /* Populated List matching BCPC Referrals View */
          <div className="space-y-4">
            {/* Filter Tabs & Issue Action (exact BCPC top row) */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {filterTabs.map((tab) => {
                  const isSelected = statusFilter === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white font-semibold shadow-xs'
                          : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
                          isSelected
                            ? 'bg-blue-500/80 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  )
                })}
              </div>

              {!isSystemAdmin && (
                <button
                  type="button"
                  onClick={() => setIsIssueModalOpen(true)}
                  disabled={isCaseClosed}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                >
                  Issue Referral
                </button>
              )}
            </div>

            {/* Referrals Cards */}
            {filteredReferrals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center bg-slate-50/50">
                <p className="text-xs text-slate-500 font-medium">
                  No {statusFilter === 'all' ? '' : statusFilter} referrals found for this case.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredReferrals.map((r) => {
                  const isAccepted = r.feedback?.resolvesCase || String(r.status || '').toUpperCase() === 'ACCEPTED'
                  const isDeclined = r.feedback?.declinedByAgency || String(r.status || '').toUpperCase() === 'DECLINED'
                  const isCancelled = String(r.status || '').toUpperCase() === 'CANCELLED'
                  const isPending = !isAccepted && !isDeclined && !isCancelled

                  return (
                    <section
                      key={r.id || r.referralControlNumber}
                      className="rounded-xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-6 transition-colors hover:border-slate-300"
                    >
                      {/* Card Header matching BCPC layout */}
                      <div className="flex items-start justify-between border-b border-slate-100 pb-4 flex-wrap gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h2
                              className={`text-sm font-semibold truncate ${
                                isCancelled ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {r.referredTo || 'External Agency / Office'}
                            </h2>
                            <Badge
                              tone={
                                isAccepted
                                  ? 'emerald'
                                  : isDeclined
                                  ? 'rose'
                                  : isCancelled
                                  ? 'slate'
                                  : 'amber'
                              }
                            >
                              {isAccepted
                                ? 'Referral Accepted'
                                : isDeclined
                                ? 'Referral Declined'
                                : isCancelled
                                ? 'Cancelled'
                                : 'Referral Pending'}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-900 font-semibold tracking-wide mt-0.5">
                            {r.referralControlNumber || 'REF-2026-VAWC'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handlePrintReferral(r)}
                            disabled={printingId === (r.id || 0)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition shadow-2xs cursor-pointer disabled:opacity-50"
                            title="Print Formal Referral Letter"
                          >
                            {printingId === (r.id || 0) && (
                              <Loader2 size={13} className="animate-spin text-blue-600" />
                            )}
                            <span>Print Letter</span>
                          </button>

                          {!isSystemAdmin && !isCaseClosed && isPending && (
                            <button
                              type="button"
                              onClick={() => setFeedbackReferral(r)}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-medium text-white transition shadow-xs cursor-pointer"
                            >
                              Log Feedback
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Section 1: Referral Endorsement Details matching BCPC dl structure */}
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3.5">
                          1. Referral Endorsement Details
                        </h3>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
                          <div className="min-w-0">
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              CURRENT STATUS
                            </dt>
                            <dd className="mt-1.5 break-words text-sm font-medium text-slate-900">
                              <Badge tone={getReferralStatusTone(r.status)}>
                                {formatReferralStatusLabel(r.status)}
                              </Badge>
                            </dd>
                          </div>

                          <div className="min-w-0">
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              REFERRED AGENCY / OFFICE
                            </dt>
                            <dd className="mt-1.5 break-words text-sm font-medium text-slate-800">
                              {r.referredTo || '—'}
                            </dd>
                          </div>

                          <div className="min-w-0">
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              REFERRAL PURPOSE
                            </dt>
                            <dd className="mt-1.5 break-words text-sm font-medium text-slate-800">
                              Safety / Protection Assessment
                            </dd>
                          </div>

                          <div className="min-w-0">
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              DATE ISSUED
                            </dt>
                            <dd className="mt-1.5 break-words text-sm text-slate-700">
                              {r.referralDate ? formatDate(r.referralDate) : 'Recently Issued'}
                            </dd>
                          </div>

                          <div className="min-w-0">
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              REFERRED BY
                            </dt>
                            <dd className="mt-1.5 break-words text-sm text-slate-700">
                              {r.referredBy || assignedOfficer || 'VAWC Desk Officer'}
                            </dd>
                          </div>

                          <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                              GROUNDS / REASON FOR REFERRAL
                            </dt>
                            <dd className="mt-1.5 break-words text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                              {r.grounds || '—'}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* Section 2: Agency Feedback & Assessment Records (matching BCPC) */}
                      {r.feedback && (
                        <div className="pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between mb-3.5">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              2. Agency Feedback & Assessment Records
                            </h3>
                            {!isSystemAdmin && !isCaseClosed && (
                              <button
                                type="button"
                                onClick={() => setFeedbackReferral(r)}
                                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                              >
                                Edit Feedback
                              </button>
                            )}
                          </div>

                          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-5 space-y-4 text-xs">
                            {/* Feedback Header: Status pill + Date */}
                            <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-200/60">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    r.feedback.resolvesCase
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : r.feedback.declinedByAgency
                                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                                  }`}
                                >
                                  {r.feedback.resolvesCase
                                    ? 'Referral Accepted'
                                    : r.feedback.declinedByAgency
                                    ? 'Referral Declined'
                                    : 'Status Update'}
                                </span>
                              </div>
                              <span className="text-xs text-slate-500">
                                Received on {formatDate(r.feedback.createdAt || new Date())}
                              </span>
                            </div>

                            {/* Details matching BCPC */}
                            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                              {r.feedback.declinedByAgency && r.feedback.reasonForDecline && (
                                <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                                  <dt className="text-xs font-medium uppercase tracking-wide text-rose-500">
                                    REASON FOR DECLINE
                                  </dt>
                                  <dd className="mt-1.5 break-words text-sm font-semibold text-rose-900">
                                    {r.feedback.reasonForDecline}
                                  </dd>
                                </div>
                              )}

                              <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                  ASSESSMENT NOTES & REMARKS
                                </dt>
                                <dd className="mt-1.5 break-words text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                                  {r.feedback.details || '—'}
                                </dd>
                              </div>

                              {r.feedback.proofFileData && (
                                <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                    ATTACHED FILE
                                  </dt>
                                  <dd className="mt-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleViewFeedbackFile(r.feedback?.proofFileData, r.feedback?.proofFileName)}
                                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                                    >
                                      <Paperclip className="h-3.5 w-3.5 text-blue-600" />
                                      {r.feedback.proofFileName || 'View Document'}
                                    </button>
                                  </dd>
                                </div>
                              )}
                            </dl>
                          </div>
                        </div>
                      )}
                    </section>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Issue Referral Modal */}
      <VawcIssueReferralModal
        isOpen={isIssueModalOpen}
        caseId={caseId}
        caseNumber={caseNumber}
        partyName={victimName ? `${victimName} vs. ${respondentName || 'Respondent'}` : undefined}
        assignedOfficer={assignedOfficer}
        onClose={() => setIsIssueModalOpen(false)}
        onSuccess={handleSuccess}
        showFeedback={showFeedback}
      />

      {/* Record / Update Referral Feedback Modal */}
      <VawcReferralFeedbackModal
        isOpen={!!feedbackReferral}
        caseId={caseId}
        referral={feedbackReferral}
        onClose={() => setFeedbackReferral(null)}
        onSuccess={handleSuccess}
        showFeedback={showFeedback}
      />

      {/* Feedback Dialog */}
      <FeedbackDialog {...feedbackDialogProps} />
    </>
  )
}
export default VawcReferralsPanel
