"use client";

import { Fragment, useState } from "react";
import type { AttendanceRecordMap, Student } from "@/types/attendance";

interface HistoryTableProps {
  students: Student[];
  records: AttendanceRecordMap;
}

export function HistoryTable({ students, records }: HistoryTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-500">
          <tr>
            <th className="px-4 py-2">이름</th>
            <th className="px-4 py-2">출석 시간</th>
            <th className="px-4 py-2">퇴원 시간</th>
            <th className="px-4 py-2">담당 선생님</th>
            <th className="px-4 py-2" />
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const record = records[student.id];
            const historyCount = record?.editHistory.length ?? 0;
            return (
              <Fragment key={student.id}>
                <tr className="border-t border-gray-100">
                  <td className="px-4 py-2 font-medium text-gray-900">{student.name}</td>
                  <td className="px-4 py-2">{record?.checkIn ?? "-"}</td>
                  <td className="px-4 py-2">{record?.checkOut ?? "-"}</td>
                  <td className="px-4 py-2">
                    {[record?.checkInBy, record?.checkOutBy].filter(Boolean).join(" / ") || "-"}
                  </td>
                  <td className="px-4 py-2">
                    {historyCount > 0 && (
                      <button
                        onClick={() =>
                          setExpandedId(expandedId === student.id ? null : student.id)
                        }
                        className="text-xs text-blue-600 underline"
                      >
                        수정됨 ({historyCount})
                      </button>
                    )}
                  </td>
                </tr>
                {expandedId === student.id && record && (
                  <tr className="bg-gray-50">
                    <td colSpan={5} className="px-4 py-2">
                      <ul className="space-y-1 text-xs text-gray-500">
                        {record.editHistory
                          .slice()
                          .reverse()
                          .map((entry) => (
                            <li key={entry.id}>
                              [{entry.field === "checkIn" ? "출석" : "퇴원"}]{" "}
                              {entry.before ?? "-"} → {entry.after ?? "취소"} · {entry.editedBy}
                            </li>
                          ))}
                      </ul>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
