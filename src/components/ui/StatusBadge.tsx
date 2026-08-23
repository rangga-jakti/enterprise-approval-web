import { RequestStatus } from "@/types";
import { statusLabel, statusColor } from "@/lib/utils-app";

export default function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor[status]}`}>
      {statusLabel[status]}
    </span>
  );
}
