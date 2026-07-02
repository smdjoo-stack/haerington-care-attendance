"use client";

import { useState } from "react";
import Link from "next/link";
import { STUDENTS } from "@/lib/constants";
import { getTodayDateKey } from "@/lib/date";
import { useAttendanceRecords } from "@/hooks/useAttendanceRecords";
import { HistoryTable } from "@/components/HistoryTable";

export function HistoryView() {
  const [selectedDate, setSelectedDate] = useState(getTodayDateKey());
  const records = useAttendanceRecords(selectedDate);

  return (
    <div className="flex flex-1 flex-col p-4 sm:p-6">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900">이력 조회</h1>
        <Link
          href="/"
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
        >
          출석 현황으로
        </Link>
      </header>

      <input
        type="date"
        value={selectedDate}
        onChange={(event) => setSelectedDate(event.target.value)}
        className="mb-4 w-fit rounded-lg border border-gray-300 px-3 py-2"
      />

      <HistoryTable students={STUDENTS} records={records} />
    </div>
  );
}
