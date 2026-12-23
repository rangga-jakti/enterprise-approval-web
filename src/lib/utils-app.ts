import type { RequestStatus, RequestCategory, UserRole } from "@/types";

export const statusLabel: Record<RequestStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  manager_review: "Manager Review",
  finance_review: "Finance Review",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const statusColor: Record<RequestStatus, string> = {
  draft: "bg-gray-100 text-gray-700",
  submitted: "bg-blue-100 text-blue-700",
  manager_review: "bg-yellow-100 text-yellow-700",
  finance_review: "bg-orange-100 text-orange-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-500",
};

export const categoryLabel: Record<RequestCategory, string> = {
  procurement: "Procurement",
  travel: "Travel",
  reimbursement: "Reimbursement",
  budget: "Budget",
  other: "Other",
};

export const roleLabel: Record<UserRole, string> = {
  admin: "Admin",
  manager: "Manager",
  finance: "Finance",
  employee: "Employee",
};

export const roleColor: Record<UserRole, string> = {
  admin: "bg-purple-100 text-purple-700",
  manager: "bg-blue-100 text-blue-700",
  finance: "bg-green-100 text-green-700",
  employee: "bg-gray-100 text-gray-700",
};

export function formatCurrency(amount: number | null): string {
  if (amount === null) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

export function canApprove(role: UserRole, status: RequestStatus): boolean {
  if (role === "admin") return ["submitted", "manager_review", "finance_review"].includes(status);
  if (role === "manager") return status === "submitted";
  if (role === "finance") return ["manager_review", "finance_review"].includes(status);
  return false;
}
