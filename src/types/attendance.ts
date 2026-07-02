export interface Student {
  id: string;
  name: string;
  order: number;
}

export interface Teacher {
  id: string;
  name: string;
}

export type AttendanceStatus = "notCheckedIn" | "checkedIn" | "checkedOut";

export type AttendanceField = "checkIn" | "checkOut";

export interface EditHistoryEntry {
  id: string;
  field: AttendanceField;
  before: string | null;
  after: string | null;
  editedBy: string;
  editedAt: number;
}

export interface AttendanceRecord {
  studentId: string;
  checkIn: string | null;
  checkOut: string | null;
  checkInBy: string | null;
  checkOutBy: string | null;
  editHistory: EditHistoryEntry[];
}

export type AttendanceRecordMap = Record<string, AttendanceRecord>;

export type AttendanceActionResult =
  | { ok: true }
  | { ok: false; reason: string };
