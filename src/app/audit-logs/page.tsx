"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppLayout from "@/components/layout/AppLayout";
import { formatDate } from "@/lib/utils-app";
import api from "@/lib/api";
import { AuditLog } from "@/types";
import { Filter } from "lucide-react";

const ACTION_OPTIONS = [
  { label: "Semua Aksi", value: "" },
  { label: "Create", value: "create" },
  { label: "Update", value: "update" },
  { label: "Submit", value: "submit" },
  { label: "Approve", value: "approve" },
  { label: "Reject", value: "reject" },
  { label: "Cancel", value: "cancel" },
];

const ACTION_COLOR: Record<string, string> = {
  create: "bg-blue-100 text-blue-700",
  update: "bg-yellow-100 text-yellow-700",
  submit: "bg-indigo-100 text-indigo-700",
  approve: "bg-green-100 text-green-700",
  reject: "bg-red-100 text-red-700",
  cancel: "bg-gray-100 text-gray-600",
};

export default function AuditLogsPage() {
  const [action, setAction] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["audit-logs", action, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), per_page: "20" });
      if (action) params.append("action", action);
      const res = await api.get(`/audit-logs?${params}`);
      return res.data;
    },
  });

  const logs: AuditLog[] = data?.data ?? [];
  const meta = data?.meta;

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
          <p className="text-gray-500 mt-1">Semua aktivitas sistem tercatat di sini</p>
        </div>

        {/* Filter */}
        <div className="flex gap-3 mb-6">
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={action}
              onChange={(e) => { setAction(e.target.value); setPage(1); }}
              className="pl-9 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white appearance-none cursor-pointer"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Logs */}
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Waktu</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">User</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Aksi</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Deskripsi</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading && (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">Memuat...</td></tr>
              )}
              {!isLoading && logs.length === 0 && (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">Belum ada log</td></tr>
              )}
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{formatDate(log.created_at)}</td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{log.user?.full_name ?? "System"}</p>
                    <p className="text-xs text-gray-500">{log.user?.email ?? "-"}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ACTION_COLOR[log.action] ?? "bg-gray-100 text-gray-600"}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700 max-w-md">{log.description}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{log.ip_address ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {meta && meta.total_pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <p className="text-sm text-gray-500">
                {meta.total} total · halaman {meta.page} dari {meta.total_pages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
                >
                  Prev
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= meta.total_pages}
                  className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
