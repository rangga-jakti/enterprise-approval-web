export type UserRole = "admin" | "manager" | "finance" | "employee";
export type UserStatus = "active" | "inactive";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  status: UserStatus;
  department: string | null;
  created_at: string;
}

export type RequestStatus =
  | "draft"
  | "submitted"
  | "manager_review"
  | "finance_review"
  | "approved"
  | "rejected"
  | "cancelled";

export type RequestCategory =
  | "procurement"
  | "travel"
  | "reimbursement"
  | "budget"
  | "other";

export interface Request {
  id: number;
  title: string;
  description: string;
  category: RequestCategory;
  amount: number | null;
  status: RequestStatus;
  notes: string | null;
  requester_id: number;
  requester: {
    id: number;
    full_name: string;
    email: string;
    department: string | null;
  } | null;
  submitted_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Approval {
  id: number;
  request_id: number;
  approver_id: number;
  approver: {
    id: number;
    full_name: string;
    role: string;
  } | null;
  action: "approve" | "reject";
  stage: string;
  comment: string | null;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  user: {
    id: number;
    full_name: string;
    email: string;
  } | null;
  action: string;
  resource_type: string;
  resource_id: number | null;
  description: string;
  ip_address: string | null;
  created_at: string;
}

export interface DashboardSummary {
  total_requests: number;
  pending_approval: number;
  approved: number;
  rejected: number;
  total_users: number;
  active_users: number;
}

export interface DashboardData {
  summary?: DashboardSummary;
  total?: number;
  by_status?: Partial<Record<RequestStatus, number>>;
  by_category?: Partial<Record<RequestCategory, number>>;
  recent_requests?: {
    id: number;
    title: string;
    status: RequestStatus;
    requester: string;
    amount: number | null;
    created_at: string;
  }[];
  top_requesters?: {
    full_name: string;
    department: string | null;
    total_requests: number;
  }[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
