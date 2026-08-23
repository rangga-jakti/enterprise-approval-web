"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth";
import AppLayout from "@/components/layout/AppLayout";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils-app";
import api from "@/lib/api";
import { DashboardData } from "@/types";
import {
  FileText, Clock, CheckCircle, XCircle, Users, TrendingUp
} from "lucide-react";

export default function DashboardPage() {
  const { user, initAuth } = useAuthStore();

  useEffect(() => { initAuth(); }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await api.get("/dashboard");
      return res.data.data as DashboardData;
    },
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      </AppLayout>
    );
  }

  const isEmployee = user?.role === "employee";

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Selamat datang, {user?.full_name}</p>
        </div>

        {/* Stats Cards */}
        {!isEmployee && data?.summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard
              label="Total Pengajuan"
              value={data.summary.total_requests}
              icon={<FileText className="w-5 h-5 text-blue-600" />}
              color="bg-blue-50"
            />
            <StatCard
              label="Pending Approval"
              value={data.summary.pending_approval}
              icon={<Clock className="w-5 h-5 text-yellow-600" />}
              color="bg-yellow-50"
            />
            <StatCard
              label="Disetujui"
              value={data.summary.approved}
              icon={<CheckCircle className="w-5 h-5 text-green-600" />}
              color="bg-green-50"
            />
            <StatCard
              label="Ditolak"
              value={data.summary.rejected}
              icon={<XCircle className="w-5 h-5 text-red-600" />}
              color="bg-red-50"
            />
            <StatCard
              label="Total User"
              value={data.summary.total_users}
              icon={<Users className="w-5 h-5 text-purple-600" />}
              color="bg-purple-50"
            />
            <StatCard
              label="User Aktif"
              value={data.summary.active_users}
              icon={<TrendingUp className="w-5 h-5 text-indigo-600" />}
              color="bg-indigo-50"
            />
          </div>
        )}

        {/* Employee stats */}
        {isEmployee && data && (
          <div className="grid grid-cols-3 gap-6 mb-8">
            <StatCard
              label="Total Pengajuan Saya"
              value={(data as any).total ?? 0}
              icon={<FileText className="w-5 h-5 text-blue-600" />}
              color="bg-blue-50"
            />
            <StatCard
              label="Disetujui"
              value={(data as any).by_status?.approved ?? 0}
              icon={<CheckCircle className="w-5 h-5 text-green-600" />}
              color="bg-green-50"
            />
            <StatCard
              label="Ditolak"
              value={(data as any).by_status?.rejected ?? 0}
              icon={<XCircle className="w-5 h-5 text-red-600" />}
              color="bg-red-50"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Requests */}
          <div className="lg:col-span-2 bg-white rounded-xl border p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Pengajuan Terbaru</h2>
            <div className="space-y-3">
              {data?.recent_requests?.length === 0 && (
                <p className="text-gray-400 text-sm text-center py-8">Belum ada pengajuan</p>
              )}
              {data?.recent_requests?.map((req) => (
                <div key={req.id} className="flex items-center justify-between py-3 border-b last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">#{req.id} {req.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {!isEmployee && req.requester} · {formatDate(req.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    {req.amount && (
                      <span className="text-sm text-gray-600">{formatCurrency(req.amount)}</span>
                    )}
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Requesters / By Status */}
          <div className="bg-white rounded-xl border p-6">
            {!isEmployee && data?.top_requesters ? (
              <>
                <h2 className="text-base font-semibold text-gray-900 mb-4">Top Requester</h2>
                <div className="space-y-3">
                  {data.top_requesters.map((r, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-7 h-7 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{r.full_name}</p>
                        <p className="text-xs text-gray-500">{r.department ?? "-"}</p>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">{r.total_requests}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-base font-semibold text-gray-900 mb-4">Status Pengajuan</h2>
                <div className="space-y-2">
                  {data && Object.entries((data as any).by_status ?? {}).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <StatusBadge status={status as any} />
                      <span className="text-sm font-medium">{count as number}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ label, value, icon, color }: {
  label: string; value: number; icon: React.ReactNode; color: string;
}) {
  return (
    <div className="bg-white rounded-xl border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}
