import type {
  AttendanceActionResult,
  AttendanceField,
  AttendanceRecord,
  AttendanceRecordMap,
  EditHistoryEntry,
} from "@/types/attendance";
import { nowTimeString } from "@/lib/date";

// PRD 8번 데이터 구조(attendance/{date}/{studentId})를 그대로 반영한 인터페이스.
// 이 인터페이스를 구현하는 다른 저장소(SupabaseAttendanceRepository 등)로 교체해도
// 컴포넌트/훅 코드는 변경 없이 그대로 동작한다. 실제 사용할 구현체는 src/lib/repository.ts에서 선택한다.
export interface AttendanceRepository {
  subscribe(
    dateKey: string,
    onChange: (records: AttendanceRecordMap) => void,
  ): () => void;
  checkIn(
    dateKey: string,
    studentId: string,
    teacherName: string,
  ): Promise<AttendanceActionResult>;
  checkOut(
    dateKey: string,
    studentId: string,
    teacherName: string,
  ): Promise<AttendanceActionResult>;
  editRecord(
    dateKey: string,
    studentId: string,
    field: AttendanceField,
    newValue: string | null,
    teacherName: string,
  ): Promise<void>;
  resetDate(dateKey: string): Promise<void>;
}

const STORAGE_PREFIX = "attendance:";
const SYNC_CHANNEL_NAME = "attendance-sync";

function emptyRecord(studentId: string): AttendanceRecord {
  return {
    studentId,
    checkIn: null,
    checkOut: null,
    checkInBy: null,
    checkOutBy: null,
    editHistory: [],
  };
}

function readRecords(dateKey: string): AttendanceRecordMap {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(STORAGE_PREFIX + dateKey);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as AttendanceRecordMap;
  } catch {
    return {};
  }
}

function writeRecords(dateKey: string, records: AttendanceRecordMap): void {
  window.localStorage.setItem(STORAGE_PREFIX + dateKey, JSON.stringify(records));
}

function getRecord(records: AttendanceRecordMap, studentId: string): AttendanceRecord {
  return records[studentId] ?? emptyRecord(studentId);
}

function createHistoryEntry(
  field: AttendanceField,
  before: string | null,
  after: string | null,
  editedBy: string,
): EditHistoryEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    field,
    before,
    after,
    editedBy,
    editedAt: Date.now(),
  };
}

// localStorage + BroadcastChannel 기반 임시 구현.
// 같은 브라우저의 여러 탭 사이에서는 실시간 동기화를 재현하지만, 실제 기기 간 동기화는
// Supabase 연동(supabase-attendance-repository.ts) 후에만 가능하다 (PRD 5.4 참고).
export class LocalAttendanceRepository implements AttendanceRepository {
  private channel: BroadcastChannel | null =
    typeof window !== "undefined" && "BroadcastChannel" in window
      ? new BroadcastChannel(SYNC_CHANNEL_NAME)
      : null;

  subscribe(
    dateKey: string,
    onChange: (records: AttendanceRecordMap) => void,
  ): () => void {
    const notify = () => onChange(readRecords(dateKey));
    notify();

    const handleMessage = (event: MessageEvent<{ dateKey: string }>) => {
      if (event.data.dateKey === dateKey) notify();
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_PREFIX + dateKey) notify();
    };

    this.channel?.addEventListener("message", handleMessage);
    window.addEventListener("storage", handleStorage);

    return () => {
      this.channel?.removeEventListener("message", handleMessage);
      window.removeEventListener("storage", handleStorage);
    };
  }

  private commit(dateKey: string, records: AttendanceRecordMap): void {
    writeRecords(dateKey, records);
    this.channel?.postMessage({ dateKey });
  }

  async checkIn(
    dateKey: string,
    studentId: string,
    teacherName: string,
  ): Promise<AttendanceActionResult> {
    const records = readRecords(dateKey);
    const record = getRecord(records, studentId);
    if (record.checkIn) {
      return {
        ok: false,
        reason: `이미 ${record.checkInBy ?? "다른 선생님"}이 출석 체크했습니다.`,
      };
    }
    const next: AttendanceRecordMap = {
      ...records,
      [studentId]: { ...record, checkIn: nowTimeString(), checkInBy: teacherName },
    };
    this.commit(dateKey, next);
    return { ok: true };
  }

  async checkOut(
    dateKey: string,
    studentId: string,
    teacherName: string,
  ): Promise<AttendanceActionResult> {
    const records = readRecords(dateKey);
    const record = getRecord(records, studentId);
    if (!record.checkIn) {
      return { ok: false, reason: "아직 출석 체크가 되지 않았습니다." };
    }
    if (record.checkOut) {
      return {
        ok: false,
        reason: `이미 ${record.checkOutBy ?? "다른 선생님"}이 퇴원 체크했습니다.`,
      };
    }
    const next: AttendanceRecordMap = {
      ...records,
      [studentId]: { ...record, checkOut: nowTimeString(), checkOutBy: teacherName },
    };
    this.commit(dateKey, next);
    return { ok: true };
  }

  async editRecord(
    dateKey: string,
    studentId: string,
    field: AttendanceField,
    newValue: string | null,
    teacherName: string,
  ): Promise<void> {
    const records = readRecords(dateKey);
    const record = getRecord(records, studentId);
    const before = record[field];
    const byField = field === "checkIn" ? "checkInBy" : "checkOutBy";
    const next: AttendanceRecordMap = {
      ...records,
      [studentId]: {
        ...record,
        [field]: newValue,
        [byField]: newValue ? teacherName : null,
        editHistory: [
          ...record.editHistory,
          createHistoryEntry(field, before, newValue, teacherName),
        ],
      },
    };
    this.commit(dateKey, next);
  }

  async resetDate(dateKey: string): Promise<void> {
    this.commit(dateKey, {});
  }
}
