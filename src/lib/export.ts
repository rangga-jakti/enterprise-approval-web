import { Request } from "@/types";
import { statusLabel, categoryLabel, formatCurrency, formatDate } from "./utils-app";

export function exportToCSV(requests: Request[], filename = "pengajuan") {
  const headers = ["ID", "Judul", "Pemohon", "Kategori", "Estimasi Biaya", "Status", "Tanggal Dibuat", "Tanggal Submit", "Tanggal Disetujui"];

  const rows = requests.map((r) => [
    r.id,
    `"${r.title.replace(/"/g, '""')}"`,
    r.requester?.full_name ?? "-",
    categoryLabel[r.category],
    r.amount ?? 0,
    statusLabel[r.status],
    formatDate(r.created_at),
    formatDate(r.submitted_at),
    formatDate(r.approved_at),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}-${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToPDF(requests: Request[]) {
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Laporan Pengajuan</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 12px; color: #333; }
        h1 { font-size: 18px; margin-bottom: 4px; }
        .meta { color: #666; font-size: 11px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #1d4ed8; color: white; padding: 8px 10px; text-align: left; font-size: 11px; }
        td { padding: 7px 10px; border-bottom: 1px solid #e5e7eb; font-size: 11px; }
        tr:nth-child(even) td { background: #f9fafb; }
        .status { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 600; }
        .approved { background: #dcfce7; color: #166534; }
        .rejected { background: #fee2e2; color: #991b1b; }
        .submitted { background: #dbeafe; color: #1e40af; }
        .draft { background: #f3f4f6; color: #374151; }
        .manager_review { background: #fef9c3; color: #854d0e; }
        .finance_review { background: #ffedd5; color: #9a3412; }
        .cancelled { background: #f3f4f6; color: #6b7280; }
      </style>
    </head>
    <body>
      <h1>Laporan Pengajuan</h1>
      <p class="meta">Dicetak pada ${formatDate(new Date().toISOString())} · Total ${requests.length} pengajuan</p>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Judul</th>
            <th>Pemohon</th>
            <th>Kategori</th>
            <th>Estimasi Biaya</th>
            <th>Status</th>
            <th>Tanggal</th>
          </tr>
        </thead>
        <tbody>
          ${requests.map((r) => `
            <tr>
              <td>#${r.id}</td>
              <td>${r.title}</td>
              <td>${r.requester?.full_name ?? "-"}</td>
              <td>${categoryLabel[r.category]}</td>
              <td>${formatCurrency(r.amount)}</td>
              <td><span class="status ${r.status}">${statusLabel[r.status]}</span></td>
              <td>${formatDate(r.created_at)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(printContent);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); win.close(); }, 500);
}
