"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import AppLayout from "@/components/layout/AppLayout";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatCurrency, formatDate, categoryLabel } from "@/lib/utils-app";
import { exportToCSV, exportToPDF } from "@/lib/export";
import { useAuthStore } from "@/store/auth";
import api from "@/lib/api";
import { Request } from "@/types";
import { Plus, Search, Filter, X, Download, FileText } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";

const STATUS_OPTIONS = [
  { label: "Semua Status", value: "" },
  { label: "Draft", value: "draft" },
  { label: "Submitted", value: "submitted" },
  { label: "Manager Review", value: "manager_review" },
  { label: "Finance Review", value: "finance_review" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

export default function RequestsPage() {
  const { user } = useAuthStore();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showExport, setShowExport] = useState(false);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = useQuery({
    queryKey: ["requests", status, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), per_page: "50" });
      if (status) params.append("status", status);
      const res = await api.get("/requests?" + params);
      return res.data;
    },
  });

  const allRequests: Request[] = data?.data ?? [];
  const requests = debouncedSearch
    ? allRequests.filter((r) =>
        r.title.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        r.requester?.full_name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        String(r.id).includes(debouncedSearch)
      )
    : allRequests;

  const meta = data?.meta;
  const hasFilter = search || status;

  const clearFilters = () => { setSearch(""); setStatus(""); setPage(1); };

  const handleExportCSV = () => { exportToCSV(requests); setShowExport(false); };
  const handleExportPDF = () => { exportToPDF(requests); setShowExport(false); };

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pengajuan</h1>
            <p className="text-gray-500 mt-1">Kelola semua pengajuan</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Export button */}
            <div className="relative">
              <button
                onClick={() => setShowExport(!showExport)}
                className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              {showExport && (
                <div className="absolute right-0 top-full mt-1 w-44 bg-white border rounded-xl shadow-lg z-10 overflow-hidden">
                  <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left"
                  >
                    <Download className="w-4 h-4 text-green-600" />
                    Export CSV/Excel
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 text-left"
                  >
                    <FileText className="w-4 h-4 text-red-600" />
                    Export PDF
                  </button>
                </div>
              )}
            </div>

            <Link
              href="/requests/new"
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Buat Pengajuan
            </Link>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Cari judul, pemohon, atau ID..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="pl-9 pr-8 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white appearance-none cursor-pointer"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {hasFilter && (
            <button onClick={clearFilters} className="flex items-center gap-1.5 px-3 py-2.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
              <X className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        {debouncedSearch && (
          <p className="text-sm text-gray-500 mb-4">
            {requests.length} hasil untuk &quot;<span className="font-medium text-gray-700">{debouncedSearch}</span>&quot;
          </p>
        )}

        {/* Table */}
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">ID</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Judul</th>
                {user?.role !== "employee" && (
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Pemohon</th>
                )}
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Kategori</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Jumlah</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Tanggal</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading && (
                <tr><td colSpan={8} className="text-center py-12 text-gray-400">Memuat...</td></tr>
              )}
              {!isLoading && requests.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <p className="text-gray-400">Tidak ada pengajuan ditemukan</p>
                    {hasFilter && (
                      <button onClick={clearFilters} className="text-blue-600 text-sm mt-2 hover:underline">Reset filter</button>
                    )}
                  </td>
                </tr>
              )}
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-500">#{req.id}</td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900 max-w-xs truncate">{req.title}</p>
                  </td>
                  {user?.role !== "employee" && (
                    <td className="px-6 py-4 text-sm text-gray-600">{req.requester?.full_name ?? "-"}</td>
                  )}
                  <td className="px-6 py-4 text-sm text-gray-600">{categoryLabel[req.category]}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{formatCurrency(req.amount)}</td>
                  <td className="px-6 py-4"><StatusBadge status={req.status} /></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatDate(req.created_at)}</td>
                  <td className="px-6 py-4">
                    <Link href={"/requests/" + req.id} className="text-blue-600 text-sm font-medium hover:underline">Detail</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {meta && meta.total_pages > 1 && !debouncedSearch && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <p className="text-sm text-gray-500">{meta.total} total · halaman {meta.page} dari {meta.total_pages}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50">Prev</button>
                <button onClick={() => setPage((p) => p + 1)} disabled={page >= meta.total_pages}
                  className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Close export dropdown when clicking outside */}
      {showExport && (
        <div className="fixed inset-0 z-0" onClick={() => setShowExport(false)} />
      )}
    </AppLayout>
  );
}
