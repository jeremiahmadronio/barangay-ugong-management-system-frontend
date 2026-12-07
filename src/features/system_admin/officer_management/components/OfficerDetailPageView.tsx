/** Full-page detail view for a barangay officer profile. */
import { useState, useEffect } from 'react'
import {
  Edit3Icon,
  UserX,
  RotateCcw,
  Building2,
  Scale,
  Search,
  X,
} from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/table/Badge'
import { DetailPageLayout } from '@/components/ui/details/DetailPageLayout'
import { DetailHeader } from '@/components/ui/details/DetailHeader'
import { DetailInfoCard } from '@/components/ui/details/DetailInfoCard'
import { DetailTabs, type DetailTab } from '@/components/ui/details/DetailTabs'
import { DetailActionButton } from '@/components/ui/details/DetailActionButton'
import { DetailSkeleton } from '@/components/ui/details/DetailSkeleton'
import type { OfficerTableResponse, OfficerCaseHistoryResponse } from '@/config/api/officers/officer.types'
import { officerService } from '@/config/api/officers/officer.service'
import { formatDateTime } from '@/utils/formatters'

interface OfficerDetailPageViewProps {
  officer: OfficerTableResponse
  onBack: () => void
  onEdit?: (officer: OfficerTableResponse) => void
  onStatusToggle?: (officer: OfficerTableResponse) => void
  backLabel?: string
  readOnly?: boolean
}

function formatDepartmentName(deptName?: string): string {
  if (!deptName) return '—'
  if (deptName === 'LUPON') return 'Lupong Tagapamayapa'
  if (deptName === 'BCPC') return 'BCPC (Council for Protection of Children)'
  if (deptName === 'BLOTTER') return 'Blotter Management'
  if (deptName === 'VAWC') return 'VAWC (Women & Children)'
  if (deptName === 'CLEARANCE') return 'Clearance & Certifications'
  if (deptName === 'KAPITANA') return 'Office of the Barangay Captain'
  if (deptName === 'FTJS') return 'FTJS (First-Time Job Seeker)'
  return deptName
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—'
  try {
    const d = new Date(dateStr)
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return dateStr
  }
}

export function OfficerDetailPageView({
  officer,
  onBack,
  onEdit,
  onStatusToggle,
  backLabel = 'Back to Officer Directory',
  readOnly = false,
}: OfficerDetailPageViewProps) {
  const isOfficerActive = officer.status === 'ACTIVE'
  const statusTone = isOfficerActive ? 'emerald' : 'amber'
  const formattedDept = formatDepartmentName(officer.departmentName)

  // Initial loading state to provide consistent skeleton transition when viewing details
  const [isInitialLoading, setIsInitialLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    setIsInitialLoading(true)
    const timer = setTimeout(() => {
      if (isMounted) setIsInitialLoading(false)
    }, 250)
    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [officer.id])

  // Cases Handled state
  const [cases, setCases] = useState<OfficerCaseHistoryResponse[]>([])
  const [loadingCases, setLoadingCases] = useState<boolean>(true)
  const [caseSearch, setCaseSearch] = useState<string>('')
  const [caseDept, setCaseDept] = useState<string>('ALL')
  const [caseFromDate, setCaseFromDate] = useState<string>('')
  const [caseToDate, setCaseToDate] = useState<string>('')

  useEffect(() => {
    let isMounted = true
    setLoadingCases(true)
    officerService.getOfficerCases(officer.id)
      .then((data) => {
        if (isMounted) {
          setCases(data || [])
        }
      })
      .catch(() => {
        if (isMounted) {
          setCases([])
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadingCases(false)
        }
      })
    return () => {
      isMounted = false
    }
  }, [officer.id])

  // Overview Tab Content (Clean, necessary backend fields only)
  const overviewContent = (
    <div className="space-y-6">
      <DetailInfoCard
        title="Officer & Department Information"
        columns={2}
        fields={[
          { label: 'FULL NAME', value: officer.name || '—' },
          { label: 'POSITION / ROLE', value: officer.position || '—' },
          {
            label: 'DEPARTMENT',
            value: formattedDept,
          },
          {
            label: 'OFFICER STATUS',
            value: (
              <Badge tone={statusTone}>
                {officer.status}
              </Badge>
            ),
          },
          {
            label: 'ACTIVE CASES HANDLED',
            value: `${officer.activeCases ?? 0} cases`,
          },
          { label: 'OFFICER RECORD ID', value: `OFF-${String(officer.id).padStart(4, '0')}` },
          { label: 'CREATED AT', value: formatDateTime(officer.createdAt) },
          { label: 'LAST UPDATED AT', value: formatDateTime(officer.updatedAt) },
        ]}
      />
    </div>
  )

  // Filter cases client-side
  const filteredCases = cases.filter((c) => {
    if (caseSearch.trim()) {
      const q = caseSearch.toLowerCase().trim()
      const matchesNum = (c.caseNumber || '').toLowerCase().includes(q)
      const matchesNature = (c.incidentNature || '').toLowerCase().includes(q)
      const matchesRole = (c.role || '').toLowerCase().includes(q)
      if (!matchesNum && !matchesNature && !matchesRole) return false
    }
    if (caseDept !== 'ALL' && c.department) {
      if (c.department.toUpperCase() !== caseDept.toUpperCase()) return false
    }
    if (caseFromDate) {
      const filed = c.issuedDate ? c.issuedDate.slice(0, 10) : ''
      if (filed && filed < caseFromDate) return false
    }
    if (caseToDate) {
      const filed = c.issuedDate ? c.issuedDate.slice(0, 10) : ''
      if (filed && filed > caseToDate) return false
    }
    return true
  })

  const hasActiveCaseFilters = Boolean(caseSearch || caseDept !== 'ALL' || caseFromDate || caseToDate)

  const getStatusBadgeTone = (status: string): BadgeTone => {
    const s = (status || '').toUpperCase()
    if (s.includes('SETTLED') || s.includes('RESOLVED') || s.includes('CLOSED')) return 'emerald'
    if (s.includes('PENDING') || s.includes('SCHEDULED') || s.includes('HEARING')) return 'amber'
    if (
      s.includes('DECLINED') ||
      s.includes('EXPIRED') ||
      s.includes('UNACTIONED') ||
      s.includes('WITHDRAWN') ||
      s.includes('DISMISSED') ||
      s.includes('CANCELLED') ||
      s.includes('REJECTED')
    ) {
      return 'rose'
    }
    if (
      s.includes('RECORDED') ||
      s.includes('PROGRESS') ||
      s.includes('ACTIVE') ||
      s.includes('MEDIATION') ||
      s.includes('CONCILIATION')
    ) {
      return 'sky'
    }
    if (s.includes('REFERRAL') || s.includes('REFERRED') || s.includes('BPO')) return 'indigo'
    if (s.includes('CFA') || s.includes('CERTIF')) return 'violet'
    return 'slate'
  }


  // Cases Handled Tab Content
  const casesHandledContent = (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-medium text-slate-800">
            Cases Handled & Records
          </h3>
          <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-normal whitespace-nowrap">
            {filteredCases.length} {filteredCases.length === 1 ? 'case' : 'cases'}
          </span>
        </div>

        {/* Client-side Search & Date Range Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-44">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search case #..."
              value={caseSearch}
              onChange={(e) => setCaseSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 pl-8 pr-3 text-xs text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={caseDept}
            onChange={(e) => setCaseDept(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50/50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Departments</option>
            <option value="BLOTTER">Blotter</option>
            <option value="LUPON">Lupon</option>
            <option value="VAWC">VAWC</option>
            <option value="BCPC">BCPC</option>
          </select>

          <div className="flex items-center gap-1 text-xs text-slate-500">
            <input
              type="date"
              value={caseFromDate}
              onChange={(e) => setCaseFromDate(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50/50 px-2 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            <span>to</span>
            <input
              type="date"
              value={caseToDate}
              onChange={(e) => setCaseToDate(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50/50 px-2 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          {hasActiveCaseFilters && (
            <button
              type="button"
              onClick={() => {
                setCaseSearch('')
                setCaseDept('ALL')
                setCaseFromDate('')
                setCaseToDate('')
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>
      </div>

      {loadingCases ? (
        <div className="rounded-xl border border-slate-200/80 overflow-hidden animate-pulse">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3.5 whitespace-nowrap">Case Number</th>
                <th className="py-3 px-3 whitespace-nowrap">Department</th>
                <th className="py-3 px-3 whitespace-nowrap">Role</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Status</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">Issued Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td className="py-3 px-3.5">
                    <div className="h-4 w-28 bg-slate-200 rounded" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-4 w-20 bg-slate-100 rounded" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="h-4 w-24 bg-slate-100 rounded" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="h-4 w-16 bg-slate-100 rounded mx-auto" />
                  </td>
                  <td className="py-3 px-3.5 text-right">
                    <div className="h-4 w-20 bg-slate-100 rounded ml-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="py-8 text-center space-y-1">
          <p className="text-sm font-semibold text-slate-700">
            {hasActiveCaseFilters ? 'No Matching Cases Found' : 'No Recorded Cases Handled'}
          </p>
          <p className="text-xs text-slate-400">
            {hasActiveCaseFilters
              ? 'Try adjusting your search query, department selection, or date range filters.'
              : 'This officer has no active, archived, or historical cases assigned.'}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden bg-white">
            {filteredCases.map((c) => (
              <div key={c.id || c.caseNumber} className="p-4 hover:bg-slate-50/60 transition-colors space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-slate-900 tracking-tight">{c.caseNumber}</span>
                  <Badge tone={getStatusBadgeTone(c.status)}>
                    {c.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{c.department || '—'}</span>
                  <span className="text-[11px] text-slate-400">
                    {c.issuedDate ? formatDate(c.issuedDate) : '—'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-medium">
                  Role: <span className="font-semibold text-slate-700">{c.role || officer.position || 'Assigned Officer'}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block max-h-[460px] overflow-y-auto overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 z-10 shadow-2xs">
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-medium uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3.5 whitespace-nowrap">Case Number</th>
                  <th className="py-3 px-3 whitespace-nowrap">Department</th>
                  <th className="py-3 px-3 whitespace-nowrap">Role</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Status</th>
                  <th className="py-3 px-3.5 text-right whitespace-nowrap">Issued Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                {filteredCases.map((c) => (
                  <tr key={c.id || c.caseNumber} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-3.5 font-medium text-slate-800 whitespace-nowrap">
                      {c.caseNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-normal whitespace-nowrap">
                      {c.department || '—'}
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-normal whitespace-nowrap">
                      {c.role || officer.position || 'Assigned Officer'}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <Badge tone={getStatusBadgeTone(c.status)}>
                        {c.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="py-3 px-3.5 text-right text-slate-500 font-normal whitespace-nowrap">
                      {c.issuedDate ? formatDate(c.issuedDate) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )

  const tabs: DetailTab[] = [
    { id: 'overview', label: 'Overview', content: overviewContent },
    {
      id: 'cases-handled',
      label: (
        <span className="inline-flex items-center gap-1.5">
          Cases Handled
          {cases.length > 0 && (
            <span className="inline-flex items-center justify-center rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 min-w-[18px]">
              {cases.length}
            </span>
          )}
        </span>
      ),
      content: casesHandledContent,
    },
  ]

  if (isInitialLoading) {
    return (
      <DetailSkeleton
        backLabel={backLabel}
        onBack={onBack}
        tabCount={2}
        infoCardCount={1}
        actionCount={readOnly ? 0 : 2}
        fieldsPerCard={6}
      />
    )
  }

  const hasActions = !readOnly && Boolean(onEdit || onStatusToggle)

  const actionButtons = hasActions ? (
    <>
      {onEdit && (
        <DetailActionButton
          icon={<Edit3Icon size={17} />}
          onClick={() => onEdit(officer)}
        >
          Edit Officer
        </DetailActionButton>
      )}

      {onStatusToggle && (
        <DetailActionButton
          tone={isOfficerActive ? 'blue' : 'emerald'}
          icon={isOfficerActive ? <UserX size={17} /> : <RotateCcw size={17} />}
          onClick={() => onStatusToggle(officer)}
        >
          {isOfficerActive ? 'Inactivate Officer' : 'Restore Officer'}
        </DetailActionButton>
      )}
    </>
  ) : undefined

  return (
    <DetailPageLayout
      backLabel={backLabel}
      onBack={onBack}
      header={
        <DetailHeader
          name={officer.name}
          subtitle={officer.position}
          photoBase64={officer.photoBase64}
          status={<Badge tone={statusTone}>{officer.status}</Badge>}
          actions={actionButtons}
        />
      }
    >
      <DetailTabs tabs={tabs} />
    </DetailPageLayout>
  )
}
