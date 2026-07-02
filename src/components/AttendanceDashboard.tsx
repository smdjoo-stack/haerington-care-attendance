"use client";

import { useState } from "react";
import Link from "next/link";
import { STUDENTS } from "@/lib/constants";
import { getTodayDateKey } from "@/lib/date";
import { getAttendanceStatus } from "@/lib/attendance-status";
import { useAttendanceRecords } from "@/hooks/useAttendanceRecords";
import { useAttendanceActions } from "@/hooks/useAttendanceActions";
import { useSessionStore } from "@/hooks/useSessionStore";
import { StudentCard } from "@/components/StudentCard";
import { StatusLegend } from "@/components/StatusLegend";
import { EditRecordModal } from "@/components/EditRecordModal";
import type { AttendanceRecord } from "@/types/attendance";

interface AttendanceDashboardProps {
  teacherName: string;
  onChangeTeacher: () => void;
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

export function AttendanceDashboard({
  teacherName,
  onChangeTeacher,
}: AttendanceDashboardProps) {
  const dateKey = getTodayDateKey();
  const records = useAttendanceRecords(dateKey);
  const { checkIn, checkOut, editRecord, resetDate } = useAttendanceActions(dateKey, teacherName);
  const isAdmin = useSessionStore((state) => state.isAdmin);
  const logout = useSessionStore((state) => state.logout);

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const handleReset = async () => {
    const confirmed = window.confirm(
      `${dateKey}의 모든 출석/퇴원 기록을 삭제하고 처음부터 다시 시작할까요? 이 작업은 되돌릴 수 없습니다.`,
    );
    if (!confirmed) return;
    await resetDate();
  };

  const handleCheck = async (studentId: string, status: ReturnType<typeof getAttendanceStatus>) => {
    if (status === "notCheckedIn") {
      const result = await checkIn(studentId);
      if (!result.ok) setErrorMessage(result.reason);
      return;
    }
    if (status === "checkedIn") {
      const result = await checkOut(studentId);
      if (!result.ok) setErrorMessage(result.reason);
    }
  };

  const editingStudent = STUDENTS.find((student) => student.id === editingStudentId);
  const editingRecord = editingStudentId
    ? (records[editingStudentId] ?? emptyRecord(editingStudentId))
    : null;

  return (
    <div className="flex flex-1 flex-col p-4 sm:p-6">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">오늘 출석 현황</h1>
          <p className="text-sm text-gray-500">
            {dateKey} · {teacherName}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/history"
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
          >
            이력 조회
          </Link>
          <button
            onClick={onChangeTeacher}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
          >
            선생님 변경
          </button>
          <button
            onClick={logout}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
          >
            접속 코드 재입력
          </button>
          {isAdmin && (
            <button
              onClick={() => void handleReset()}
              className="rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
            >
              오늘 기록 초기화
            </button>
          )}
        </div>
      </header>

      <StatusLegend />

      {errorMessage && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage("")} className="underline">
            닫기
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {STUDENTS.map((student) => {
          const record = records[student.id];
          const status = getAttendanceStatus(record);
          return (
            <StudentCard
              key={student.id}
              studentName={student.name}
              status={status}
              record={record}
              onCheck={() => void handleCheck(student.id, status)}
              onEdit={() => setEditingStudentId(student.id)}
            />
          );
        })}
      </div>

      {editingRecord && editingStudent && (
        <EditRecordModal
          studentName={editingStudent.name}
          record={editingRecord}
          onSave={(field, value) => {
            void editRecord(editingRecord.studentId, field, value);
          }}
          onClose={() => setEditingStudentId(null)}
        />
      )}
    </div>
  );
}
