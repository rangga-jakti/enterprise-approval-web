"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import AppLayout from "@/components/layout/AppLayout";
import { useAuthStore } from "@/store/auth";
import { roleLabel, roleColor, formatDate } from "@/lib/utils-app";
import api, { getApiErrorMessage } from "@/lib/api";
import { User, UserRole } from "@/types";
import { Loader2 } from "lucide-react";

const ROLES: UserRole[] = ["manager", "finance", "employee"];

export default function UsersPage() {
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<"active" | "inactive" | "all">("all");

  const { data: allData, isLoading } = useQuery({
    queryKey: ["users-all"],
    queryFn: async () => {
      const res = await api.get("/users?per_page=100");
      return res.data.data as User[];
    },
  });

  const allUsers = allData ?? [];
  const activeCount = allUsers.filter((u) => u.status === "active").length;
  const inactiveCount = allUsers.filter((u) => u.status === "inactive").length;

  const users = statusFilter === "all"
    ? allUsers
    : allUsers.filter((u) => u.status === statusFilter);

  const handleRoleChange = async (userId: number, role: UserRole) => {
    setUpdatingId(userId);
    try {
      await api.put("/users/" + userId + "/role", { role });
      toast.success("Role berhasil diubah");
      queryClient.invalidateQueries({ queryKey: ["users-all"] });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Gagal mengubah role"));
    } finally { setUpdatingId(null); }
  };

  const handleStatusToggle = async (userId: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    const label = newStatus === "active" ? "mengaktifkan" : "menonaktifkan";
    if (!confirm("Yakin ingin " + label + " user ini?")) return;

    setUpdatingId(userId);
    try {
      await api.put("/users/" + userId + "/status", { status: newStatus });
      toast.success("User berhasil di" + (newStatus === "active" ? "aktifkan" : "nonaktifkan"));
      queryClient.invalidateQueries({ queryKey: ["users-all"] });
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Gagal mengubah status"));
    } finally { setUpdatingId(null); }
  };

  return (
    <AppLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">Kelola pengguna dan role mereka</p>
        </div>

        {/* Filter tab */}
        <div className="flex gap-2 mb-6">
          {[
            { label: "Semua (" + allUsers.length + ")", value: "all" as const },
            { label: "Aktif (" + activeCount + ")", value: "active" as const },
            { label: "Nonaktif (" + inactiveCount + ")", value: "inactive" as const },
          ].map((tab) => (
            <button key={tab.value} onClick={() => setStatusFilter(tab.value)}
              className={"px-4 py-2 rounded-lg text-sm font-medium transition-colors " + (
                statusFilter === tab.value
                  ? "bg-blue-600 text-white"
                  : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
              )}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">User</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Department</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Role</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Bergabung</th>
                {currentUser?.role === "admin" && <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading && (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">Memuat...</td></tr>
              )}
              {!isLoading && users.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">Tidak ada user</td></tr>
              )}
              {users.map((u) => (
                <tr key={u.id} className={"hover:bg-gray-50 " + (u.status === "inactive" ? "opacity-60" : "")}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={"w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold " + (
                        u.status === "inactive" ? "bg-gray-100 text-gray-400" : "bg-blue-100 text-blue-600"
                      )}>
                        {u.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{u.full_name}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{u.department ?? "-"}</td>
                  <td className="px-6 py-4">
                    {currentUser?.role === "admin" && u.id !== currentUser.id && u.status === "active" ? (
                      <select value={u.role} onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        disabled={updatingId === u.id}
                        className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        {ROLES.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
                      </select>
                    ) : (
                      <span className={"inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium " + roleColor[u.role]}>
                        {roleLabel[u.role]}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={"inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium " + (
                      u.status === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"
                    )}>
                      {u.status === "active" ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatDate(u.created_at)}</td>
                  {currentUser?.role === "admin" && (
                    <td className="px-6 py-4 text-center">
                      {u.id !== currentUser.id && (
                        <button
                          onClick={() => handleStatusToggle(u.id, u.status)}
                          disabled={updatingId === u.id}
                          className={"text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-40 " + (
                            u.status === "active"
                              ? "border-red-200 text-red-600 hover:bg-red-50"
                              : "border-green-200 text-green-600 hover:bg-green-50"
                          )}
                        >
                          {updatingId === u.id
                            ? <Loader2 className="w-3 h-3 animate-spin inline" />
                            : u.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
