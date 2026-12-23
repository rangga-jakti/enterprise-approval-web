"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import AppLayout from "@/components/layout/AppLayout";
import StatusBadge from "@/components/ui/StatusBadge";
import { useAuthStore } from "@/store/auth";
import { formatCurrency, formatDate, categoryLabel, canApprove } from "@/lib/utils-app";
import api, { getApiErrorMessage } from "@/lib/api";
import { Request, Approval } from "@/types";
import {
  ArrowLeft, CheckCircle, XCircle, Send, Trash2, Loader2
} from "lucide-react";

export default function RequestDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const { data: req, isLoading } = useQuery({
    queryKey: ["request", id],
    queryFn: async () => {
      const res = await api.get(`/requests/${id}`);
      return res.data.data as Request;
    },
  });

  const { data: approvals } = useQuery({
    queryKey: ["approvals", id],
    queryFn: async () => {
      const res = await api.get(`/requests/${id}/approvals`);
      return res.data.data as Approval[];
    },
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["request", id] });
    queryClient.invalidateQueries({ queryKey: ["approvals", id] });
    queryClient.invalidateQueries({ queryKey: ["requests"] });
  };

  const handleSubmit = async () => {
    setActionLoading("submit");
    try {
      await api.post(`/requests/${id}/submit`);
      toast.success("Pengajuan berhasil disubmit!");
      refresh();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Gagal submit"));
    } finally {
      setActionLoading(null);
    }
  };

  const handleApprove = async () => {
    setActionLoading("approve");
    try {
      await api.post(`/requests/${id}/approve`, { comment });
      toast.success("Pengajuan disetujui!");
      setComment("");
      refresh();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Gagal approve"));
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    setActionLoading("reject");
    try {
      await api.post(`/requests/${id}/reject`, { comment });
      toast.success("Pengajuan ditolak");
      setComment("");
      setShowRejectModal(false);
      refresh();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Gagal reject"));
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm("Yakin ingin membatalkan pengajuan ini?")) return;
    setActionLoading("cancel");
    try {
      await api.delete(`/requests/${id}`);
      toast.success("Pengajuan dibatalkan");
      router.push("/requests");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Gagal cancel"));
    } finally {
      setActionLoading(null);
    }
  };

  if (isLoading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    </AppLayout>
  );

  if (!req) return <AppLayout><div className="p-8 text-gray-500">Pengajuan tidak ditemukan</div></AppLayout>;

  const isRequester = user?.id === req.requester_id;
  const userCanApprove = user && canApprove(user.role, req.status) && !isRequester;

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl">
        <div className="mb-6">
          <Link href="/requests" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm text-gray-500">#{req.id}</span>
                <StatusBadge status={req.status} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{req.title}</h1>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Main info */}
          <div className="col-span-2 space-y-6">
            <div className="bg-white rounded-xl border p-6">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">Detail Pengajuan</h2>
              <dl className="space-y-3">
                <div className="flex gap-4">
                  <dt className="text-sm text-gray-500 w-32">Pemohon</dt>
                  <dd className="text-sm font-medium text-gray-900">{req.requester?.full_name ?? "-"}</dd>
                </div>
                <div className="flex gap-4">
                  <dt className="text-sm text-gray-500 w-32">Kategori</dt>
                  <dd className="text-sm text-gray-900">{categoryLabel[req.category]}</dd>
                </div>
                <div className="flex gap-4">
                  <dt className="text-sm text-gray-500 w-32">Estimasi Biaya</dt>
                  <dd className="text-sm font-medium text-gray-900">{formatCurrency(req.amount)}</dd>
                </div>
                <div className="flex gap-4">
                  <dt className="text-sm text-gray-500 w-32">Dibuat</dt>
                  <dd className="text-sm text-gray-900">{formatDate(req.created_at)}</dd>
                </div>
                {req.submitted_at && (
                  <div className="flex gap-4">
                    <dt className="text-sm text-gray-500 w-32">Disubmit</dt>
                    <dd className="text-sm text-gray-900">{formatDate(req.submitted_at)}</dd>
                  </div>
                )}
                {req.approved_at && (
                  <div className="flex gap-4">
                    <dt className="text-sm text-gray-500 w-32">Disetujui</dt>
                    <dd className="text-sm text-green-600 font-medium">{formatDate(req.approved_at)}</dd>
                  </div>
                )}
                {req.rejected_at && (
                  <div className="flex gap-4">
                    <dt className="text-sm text-gray-500 w-32">Ditolak</dt>
                    <dd className="text-sm text-red-600 font-medium">{formatDate(req.rejected_at)}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-500 mb-2">Deskripsi</p>
                <p className="text-sm text-gray-800 whitespace-pre-wrap">{req.description}</p>
              </div>
              {req.notes && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-500 mb-2">Catatan</p>
                  <p className="text-sm text-gray-800">{req.notes}</p>
                </div>
              )}
            </div>

            {/* Approval history */}
            {approvals && approvals.length > 0 && (
              <div className="bg-white rounded-xl border p-6">
                <h2 className="text-sm font-semibold text-gray-700 mb-4">Riwayat Approval</h2>
                <div className="space-y-4">
                  {approvals.map((a) => (
                    <div key={a.id} className="flex gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        a.action === "approve" ? "bg-green-100" : "bg-red-100"
                      }`}>
                        {a.action === "approve"
                          ? <CheckCircle className="w-4 h-4 text-green-600" />
                          : <XCircle className="w-4 h-4 text-red-600" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {a.approver?.full_name} {a.action === "approve" ? "menyetujui" : "menolak"}
                          <span className="text-gray-500 font-normal"> · {a.stage} stage</span>
                        </p>
                        {a.comment && <p className="text-sm text-gray-600 mt-1">&quot;{a.comment}&quot;</p>}
                        <p className="text-xs text-gray-400 mt-1">{formatDate(a.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-4">
            {/* Submit */}
            {isRequester && req.status === "draft" && (
              <div className="bg-white rounded-xl border p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Kirim Pengajuan</h3>
                <p className="text-xs text-gray-500 mb-4">Submit pengajuan untuk masuk ke proses approval.</p>
                <button
                  onClick={handleSubmit}
                  disabled={!!actionLoading}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {actionLoading === "submit" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Submit
                </button>
              </div>
            )}

            {/* Approve/Reject */}
            {userCanApprove && (
              <div className="bg-white rounded-xl border p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Tindakan Approval</h3>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Komentar (opsional)..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-3"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleApprove}
                    disabled={!!actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                  >
                    {actionLoading === "approve" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Setuju
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={!!actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    Tolak
                  </button>
                </div>
              </div>
            )}

            {/* Cancel */}
            {isRequester && req.status !== "approved" && req.status !== "rejected" && req.status !== "cancelled" && (
              <div className="bg-white rounded-xl border p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Batalkan</h3>
                <button
                  onClick={handleCancel}
                  disabled={!!actionLoading}
                  className="w-full flex items-center justify-center gap-2 border border-red-300 text-red-600 py-2.5 rounded-lg text-sm font-medium hover:bg-red-50 disabled:opacity-50 transition-colors"
                >
                  {actionLoading === "cancel" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Batalkan Pengajuan
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Tolak Pengajuan</h3>
            <p className="text-sm text-gray-500 mb-4">Berikan alasan penolakan untuk pengajuan ini.</p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Alasan penolakan..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={handleReject}
                disabled={!!actionLoading}
                className="flex-1 bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {actionLoading === "reject" && <Loader2 className="w-4 h-4 animate-spin" />}
                Tolak
              </button>
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
