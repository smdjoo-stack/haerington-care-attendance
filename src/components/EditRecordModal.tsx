"use client";

import { useState } from "react";
import type { AttendanceField, AttendanceRecord } from "@/types/attendance";

interface EditRecordModalProps {
  studentName: string;
  record: AttendanceRecord;
  onSave: (field: AttendanceField, value: string | null) => void;
  onClose: () => void;
}

export function EditRecordModal({
  studentName,
  record,
  onSave,
  onClose,
}: EditRecordModalProps) {
  const [checkIn, setCheckIn] = useState(record.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(record.checkOut ?? "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg">
        <h2 className="text-lg font-bold text-gray-900">{studentName} 기록 수정</h2>

        <label className="mt-4 block text-sm font-medium text-gray-700">
          출석 시간
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="time"
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
          />
          <button
            onClick={() => onSave("checkIn", checkIn || null)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            저장
          </button>
        </div>
        {record.checkIn && (
          <button
            onClick={() => onSave("checkIn", null)}
            className="mt-2 text-xs text-red-600 underline"
          >
            출석 기록 취소
          </button>
        )}

        <label className="mt-5 block text-sm font-medium text-gray-700">
          퇴원 시간
        </label>
        <div className="mt-1 flex gap-2">
          <input
            type="time"
            value={checkOut}
            onChange={(event) => setCheckOut(event.target.value)}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2"
          />
          <button
            onClick={() => onSave("checkOut", checkOut || null)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            저장
          </button>
        </div>
        {record.checkOut && (
          <button
            onClick={() => onSave("checkOut", null)}
            className="mt-2 text-xs text-red-600 underline"
          >
            퇴원 기록 취소
          </button>
        )}

        {record.editHistory.length > 0 && (
          <div className="mt-5 border-t border-gray-100 pt-3">
            <p className="text-xs font-semibold text-gray-500">수정 이력</p>
            <ul className="mt-2 space-y-1 text-xs text-gray-500">
              {record.editHistory
                .slice()
                .reverse()
                .map((entry) => (
                  <li key={entry.id}>
                    [{entry.field === "checkIn" ? "출석" : "퇴원"}] {entry.before ?? "-"} →{" "}
                    {entry.after ?? "취소"} ({entry.editedBy})
                  </li>
                ))}
            </ul>
          </div>
        )}

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700"
        >
          닫기
        </button>
      </div>
    </div>
  );
}
