import type { AttendanceRecord, AttendanceStatus } from "@/types/attendance";

export function getAttendanceStatus(
  record: AttendanceRecord | undefined,
): AttendanceStatus {
  if (!record?.checkIn) return "notCheckedIn";
  if (!record.checkOut) return "checkedIn";
  return "checkedOut";
}

export const STATUS_LABEL: Record<AttendanceStatus, string> = {
  notCheckedIn: "미출석",
  checkedIn: "출석",
  checkedOut: "퇴원",
};

export const STATUS_COLOR: Record<AttendanceStatus, string> = {
  notCheckedIn: "border-gray-200 bg-gray-50 text-gray-500",
  checkedIn: "border-green-600 bg-green-500 text-white",
  checkedOut: "border-blue-600 bg-blue-500 text-white",
};
