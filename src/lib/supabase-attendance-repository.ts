import type { RealtimeChannel } from "@supabase/supabase-js";
import type {
  AttendanceActionResult,
  AttendanceField,
  AttendanceRecord,
  AttendanceRecordMap,
  EditHistoryEntry,
} from "@/types/attendance";
import { nowTimeString } from "@/lib/date";
import type { AttendanceRepository } from "@/lib/attendance-repository";
import { supabase } from "@/lib/supabase-client";

const TABLE = "attendance_records";

interface AttendanceRow {
  date_key: string;
  student_id: string;
  check_in: string | null;
  check_out: string | null;
  check_in_by: string | null;
  check_out_by: string | null;
  edit_history: EditHistoryEntry[];
}

function rowToRecord(row: AttendanceRow): AttendanceRecord {
  return {
    studentId: row.student_id,
    checkIn: row.check_in,
    checkOut: row.check_out,
    checkInBy: row.check_in_by,
    checkOutBy: row.check_out_by,
    editHistory: row.edit_history,
  };
}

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

// Supabase Postgres 테이블(attendance_records) + Realtime 구독 기반 구현.
// 여러 기기의 브라우저 사이에서 실제로 실시간 동기화된다 (PRD 5.4).
export class SupabaseAttendanceRepository implements AttendanceRepository {
  private client() {
    if (!supabase) {
      throw new Error("Supabase가 설정되지 않았습니다 (.env.local 확인 필요)");
    }
    return supabase;
  }

  private async fetchRecords(dateKey: string): Promise<AttendanceRecordMap> {
    const { data, error } = await this.client()
      .from(TABLE)
      .select("*")
      .eq("date_key", dateKey);

    if (error) {
      console.error("출석 기록 조회 실패:", error.message);
      return {};
    }

    const map: AttendanceRecordMap = {};
    for (const row of (data ?? []) as AttendanceRow[]) {
      map[row.student_id] = rowToRecord(row);
    }
    return map;
  }

  subscribe(
    dateKey: string,
    onChange: (records: AttendanceRecordMap) => void,
  ): () => void {
    let cancelled = false;
    const refresh = () => {
      void this.fetchRecords(dateKey).then((records) => {
        if (!cancelled) onChange(records);
      });
    };
    refresh();

    const channel: RealtimeChannel = this.client()
      .channel(`attendance:${dateKey}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: TABLE,
          filter: `date_key=eq.${dateKey}`,
        },
        refresh,
      )
      .subscribe();

    return () => {
      cancelled = true;
      void this.client().removeChannel(channel);
    };
  }

  private async fetchRow(dateKey: string, studentId: string): Promise<AttendanceRow | null> {
    const { data, error } = await this.client()
      .from(TABLE)
      .select("*")
      .eq("date_key", dateKey)
      .eq("student_id", studentId)
      .maybeSingle();
    if (error) {
      console.error("출석 기록 조회 실패:", error.message);
      return null;
    }
    return data as AttendanceRow | null;
  }

  async checkIn(
    dateKey: string,
    studentId: string,
    teacherName: string,
  ): Promise<AttendanceActionResult> {
    const existing = await this.fetchRow(dateKey, studentId);
    if (existing?.check_in) {
      return {
        ok: false,
        reason: `이미 ${existing.check_in_by ?? "다른 선생님"}이 출석 체크했습니다.`,
      };
    }

    const { error } = await this.client()
      .from(TABLE)
      .upsert(
        { date_key: dateKey, student_id: studentId, check_in: nowTimeString(), check_in_by: teacherName },
        { onConflict: "date_key,student_id" },
      );
    if (error) return { ok: false, reason: "저장 중 오류가 발생했습니다." };
    return { ok: true };
  }

  async checkOut(
    dateKey: string,
    studentId: string,
    teacherName: string,
  ): Promise<AttendanceActionResult> {
    const existing = await this.fetchRow(dateKey, studentId);
    if (!existing?.check_in) {
      return { ok: false, reason: "아직 출석 체크가 되지 않았습니다." };
    }
    if (existing.check_out) {
      return {
        ok: false,
        reason: `이미 ${existing.check_out_by ?? "다른 선생님"}이 퇴원 체크했습니다.`,
      };
    }

    const { error } = await this.client()
      .from(TABLE)
      .update({ check_out: nowTimeString(), check_out_by: teacherName })
      .eq("date_key", dateKey)
      .eq("student_id", studentId);
    if (error) return { ok: false, reason: "저장 중 오류가 발생했습니다." };
    return { ok: true };
  }

  async editRecord(
    dateKey: string,
    studentId: string,
    field: AttendanceField,
    newValue: string | null,
    teacherName: string,
  ): Promise<void> {
    const existing = await this.fetchRow(dateKey, studentId);
    const current = existing ? rowToRecord(existing) : emptyRecord(studentId);
    const before = current[field];
    const historyEntry: EditHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      field,
      before,
      after: newValue,
      editedBy: teacherName,
      editedAt: Date.now(),
    };

    const { error } = await this.client()
      .from(TABLE)
      .upsert(
        {
          date_key: dateKey,
          student_id: studentId,
          check_in: field === "checkIn" ? newValue : current.checkIn,
          check_out: field === "checkOut" ? newValue : current.checkOut,
          check_in_by: field === "checkIn" ? (newValue ? teacherName : null) : current.checkInBy,
          check_out_by: field === "checkOut" ? (newValue ? teacherName : null) : current.checkOutBy,
          edit_history: [...current.editHistory, historyEntry],
        },
        { onConflict: "date_key,student_id" },
      );
    if (error) {
      console.error("출석 기록 수정 실패:", error.message);
    }
  }

  async resetDate(dateKey: string): Promise<void> {
    const { error } = await this.client().from(TABLE).delete().eq("date_key", dateKey);
    if (error) {
      console.error("출석 기록 초기화 실패:", error.message);
    }
  }
}
