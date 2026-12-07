/** TypeScript types for officer profiles, options, and create/update requests. */
export interface OfficerOption {
  id: number
  personId: number
  name: string
  position: string
  departmentName: string
}

export interface LuponOfficerOption {
  officerId: number
  firstName: string
  lastName: string
  middleName?: string
  position?: string
}

export interface OfficerStatsResponse {
  totalOfficers: number
  totalOfficersTrend?: string
  activeOfficers: number
  inactiveStaff: number
  departmentsCount: number
}

export interface OfficerTableResponse {
  id: number
  personId?: number
  name: string
  email: string
  departmentId?: number
  departmentName: string
  position: string
  activeCases: number
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
  isGlobal?: boolean
  photoBase64?: string
  createdAt?: string
  updatedAt?: string
}

export interface ArchivedOfficer {
  id: number
  employee: string
  department: string
  position: string
  status: string
  statusRemarks: string
  deletedAt?: string
}

export interface OfficerFilterRequest {
  search?: string
  department?: string
  status?: string
}

export interface OfficerCreateRequest {
  personId: number
  departmentId?: number | null
  isGlobal?: boolean
  position: string
  status?: 'ACTIVE' | 'INACTIVE'
}

export interface OfficerUpdateRequest {
  departmentId?: number | null
  isGlobal?: boolean
  position?: string
  status?: 'ACTIVE' | 'INACTIVE'
}

export interface OfficerStatusUpdateRequest {
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED'
}

export interface OfficerCaseHistoryResponse {
  id: number
  caseNumber: string
  department: string
  role: string
  incidentNature?: string
  status: string
  issuedDate: string
}

