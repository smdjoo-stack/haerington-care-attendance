import type { AttendanceRepository } from "@/lib/attendance-repository";
import { LocalAttendanceRepository } from "@/lib/attendance-repository";
import { SupabaseAttendanceRepository } from "@/lib/supabase-attendance-repository";
import { isSupabaseConfigured } from "@/lib/supabase-client";

// Supabase 설정값(.env.local)이 있으면 실제 실시간 동기화를, 없으면 브라우저 로컬 임시 저장소를 사용한다.
export const attendanceRepository: AttendanceRepository = isSupabaseConfigured
  ? new SupabaseAttendanceRepository()
  : new LocalAttendanceRepository();
