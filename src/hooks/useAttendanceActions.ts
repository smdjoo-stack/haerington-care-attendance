"use client";

import { useCallback } from "react";
import { attendanceRepository } from "@/lib/repository";
import type { AttendanceField } from "@/types/attendance";

export function useAttendanceActions(dateKey: string, teacherName: string) {
  const checkIn = useCallback(
    (studentId: string) => attendanceRepository.checkIn(dateKey, studentId, teacherName),
    [dateKey, teacherName],
  );

  const checkOut = useCallback(
    (studentId: string) => attendanceRepository.checkOut(dateKey, studentId, teacherName),
    [dateKey, teacherName],
  );

  const editRecord = useCallback(
    (studentId: string, field: AttendanceField, newValue: string | null) =>
      attendanceRepository.editRecord(dateKey, studentId, field, newValue, teacherName),
    [dateKey, teacherName],
  );

  const resetDate = useCallback(
    () => attendanceRepository.resetDate(dateKey),
    [dateKey],
  );

  return { checkIn, checkOut, editRecord, resetDate };
}
