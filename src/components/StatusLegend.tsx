import { STATUS_COLOR, STATUS_LABEL } from "@/lib/attendance-status";
import type { AttendanceStatus } from "@/types/attendance";

const STATUS_ORDER: AttendanceStatus[] = ["notCheckedIn", "checkedIn", "checkedOut"];

export function StatusLegend() {
  return (
    <div className="mb-4 flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        {STATUS_ORDER.map((status) => (
          <span
            key={status}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_COLOR[status]}`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {STATUS_LABEL[status]}
          </span>
        ))}
      </div>
      <p className="text-xs text-gray-500">
        이름을 클릭하면 출석, 출석 상태인 아이를 다시 클릭하면 퇴원 시간이 자동으로 기록됩니다.
      </p>
    </div>
  );
}
