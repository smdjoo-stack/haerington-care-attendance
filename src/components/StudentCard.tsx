"use client";

import type { AttendanceRecord, AttendanceStatus } from "@/types/attendance";
import { STATUS_COLOR, STATUS_LABEL } from "@/lib/attendance-status";

interface StudentCardProps {
  studentName: string;
  status: AttendanceStatus;
  record: AttendanceRecord | undefined;
  onCheck: () => void;
  onEdit: () => void;
}

export function StudentCard({
  studentName,
  status,
  record,
  onCheck,
  onEdit,
}: StudentCardProps) {
  const isCheckable = status !== "checkedOut";

  return (
    <div
      className={`flex flex-col gap-1 rounded-xl border-2 p-3 transition-colors duration-200 ${STATUS_COLOR[status]}`}
    >
      <button
        onClick={isCheckable ? onCheck : onEdit}
        className="flex flex-col items-start gap-1 text-left"
      >
        <span className="text-base font-bold">{studentName}</span>
        <span className="text-xs font-medium">{STATUS_LABEL[status]}</span>
        {record?.checkIn && (
          <span className="text-xs">
            등원 {record.checkIn}
            {record.checkInBy ? ` · ${record.checkInBy}` : ""}
          </span>
        )}
        {record?.checkOut && (
          <span className="text-xs">
            하원 {record.checkOut}
            {record.checkOutBy ? ` · ${record.checkOutBy}` : ""}
          </span>
        )}
      </button>
      <button onClick={onEdit} className="self-end text-[11px] underline opacity-70">
        기록 수정
      </button>
    </div>
  );
}
