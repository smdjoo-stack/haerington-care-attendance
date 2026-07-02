"use client";

import { TEACHERS } from "@/lib/constants";
import type { Teacher } from "@/types/attendance";

interface TeacherSelectProps {
  onSelect: (teacher: Teacher) => void;
}

export function TeacherSelect({ onSelect }: TeacherSelectProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-xl font-bold text-gray-900">선생님을 선택해주세요</h1>
      <div className="grid w-full max-w-xs grid-cols-1 gap-3 sm:max-w-md sm:grid-cols-3">
        {TEACHERS.map((teacher) => (
          <button
            key={teacher.id}
            onClick={() => onSelect(teacher)}
            className="rounded-xl border border-gray-300 bg-white px-6 py-8 text-lg font-semibold text-gray-800 shadow-sm hover:border-blue-500 hover:bg-blue-50"
          >
            {teacher.name}
          </button>
        ))}
      </div>
    </div>
  );
}
