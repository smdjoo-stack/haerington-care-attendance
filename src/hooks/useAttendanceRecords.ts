"use client";

import { useEffect, useState } from "react";
import { attendanceRepository } from "@/lib/repository";
import type { AttendanceRecordMap } from "@/types/attendance";

export function useAttendanceRecords(dateKey: string): AttendanceRecordMap {
  const [records, setRecords] = useState<AttendanceRecordMap>({});

  useEffect(() => {
    return attendanceRepository.subscribe(dateKey, setRecords);
  }, [dateKey]);

  return records;
}
