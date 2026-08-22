export type UserRole =
  | 'Employee'
  | 'HR'
  | 'Compliance Officer'
  | 'Safety Officer'
  | 'Vendor Manager'
  | 'Procurement Officer'
  | 'Admin';

export interface UserProfile {
  id: number;
  userId: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  status: string;
  createdAt: string;
}

export interface DemoUser {
  role: UserRole;
  email: string;
  password: string;
  fullName: string;
  department: string;
  description: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
  expiresAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  category?: string;
  type?: string;
  severity?: string;
  sortBy?: string;
  sortDesc?: boolean;
}

// 1. Grievance
export interface Grievance {
  id: number;
  subject: string;
  description: string;
  category: string;
  employeeId: number;
  employeeName: string;
  employeeUserId: string;
  employeeEmail: string;
  employeeDepartment: string;
  status: 'Pending' | 'In Progress' | 'Resolved' | 'Rejected';
  hrRemarks?: string | null;
  supportingDocument?: string | null;
  reviewedByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGrievancePayload {
  subject: string;
  description: string;
  category: string;
  supportingDocument?: string | null;
}

export interface ReviewGrievancePayload {
  status: 'In Progress' | 'Resolved' | 'Rejected';
  hrRemarks: string;
}

// 2. Fraud
export interface FraudCase {
  id: number;
  subject: string;
  description: string;
  fraudType: string;
  employeeId: number;
  employeeName: string;
  employeeUserId: string;
  employeeEmail: string;
  employeeDepartment: string;
  status: 'Pending' | 'In Progress' | 'Resolved' | 'Rejected';
  statusReason?: string | null;
  actionTaken?: string | null;
  investigationResult?: string | null;
  evidence?: string | null;
  investigatedByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFraudPayload {
  subject: string;
  description: string;
  fraudType: string;
  evidence?: string | null;
}

export interface ReviewFraudPayload {
  status: 'In Progress' | 'Resolved' | 'Rejected';
  investigationResult: string;
  actionTaken: string;
  statusReason?: string | null;
}

// 3. Incident
export interface IncidentReport {
  id: number;
  subject: string;
  description: string;
  incidentType: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  employeeId: number;
  employeeName: string;
  employeeUserId: string;
  employeeEmail: string;
  employeeDepartment: string;
  status: 'Pending' | 'In Progress' | 'Resolved' | 'Rejected';
  investigationResult?: string | null;
  actionTaken?: string | null;
  evidence?: string | null;
  investigatedByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIncidentPayload {
  subject: string;
  description: string;
  incidentType: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  evidence?: string | null;
}

export interface ReviewIncidentPayload {
  status: 'In Progress' | 'Resolved' | 'Rejected';
  investigationResult: string;
  actionTaken: string;
}

// 4. Conflict of Interest
export interface ConflictDeclaration {
  id: number;
  declarationId: string;
  subject: string;
  description: string;
  conflictType: string;
  employeeId: number;
  employeeName: string;
  employeeUserId: string;
  employeeEmail: string;
  employeeDepartment: string;
  complianceOfficerId?: number | null;
  complianceOfficerName?: string | null;
  decision?: string | null;
  status: 'Pending' | 'Approved' | 'Rejected';
  supportingDocument?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConflictPayload {
  subject: string;
  description: string;
  conflictType: string;
  supportingDocument?: string | null;
}

export interface ReviewConflictPayload {
  status: 'Approved' | 'Rejected';
  decision: string;
}

// 5. Vendor
export interface Vendor {
  id: number;
  vendorName: string;
  vendorType: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Under Review' | 'Suspended';
  procurementRemarks?: string | null;
  supportingDocument?: string | null;
  createdByName?: string | null;
  reviewedByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVendorPayload {
  vendorName: string;
  vendorType: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  supportingDocument?: string | null;
}

export interface UpdateVendorPayload {
  vendorName: string;
  vendorType: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  supportingDocument?: string | null;
}

export interface ReviewVendorPayload {
  status: 'Approved' | 'Rejected' | 'Under Review' | 'Suspended';
  procurementRemarks: string;
}

// Dashboard
export interface ModuleStats {
  moduleName: string;
  total: number;
  pending: number;
  inProgress: number;
  resolvedOrApproved: number;
  rejected: number;
}

export interface RecentActivity {
  id: number;
  module: 'Grievance' | 'Fraud' | 'Incident' | 'Conflict of Interest' | 'Vendor';
  title: string;
  submitterName: string;
  submitterDepartment: string;
  status: string;
  createdAt: string;
  typeOrCategory: string;
}

export interface DashboardSummary {
  totalCases: number;
  totalPending: number;
  totalInProgress: number;
  totalResolvedOrApproved: number;
  totalRejected: number;
  resolutionRate: number;
  grievances: ModuleStats;
  fraud: ModuleStats;
  incidents: ModuleStats;
  conflicts: ModuleStats;
  vendors: ModuleStats;
  recentActivities: RecentActivity[];
}
