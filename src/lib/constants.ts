import type { Student, Teacher } from "@/types/attendance";

export const STUDENTS: Student[] = Array.from({ length: 30 }, (_, index) => ({
  id: `Abc${index + 1}`,
  name: `Abc${index + 1}`,
  order: index + 1,
}));

export const TEACHERS: Teacher[] = [
  { id: "teacher-1", name: "김선생님" },
  { id: "teacher-2", name: "이선생님" },
  { id: "teacher-3", name: "박선생님" },
];

const isProduction = process.env.NODE_ENV === "production";

// 프로토타입 단계의 최소 접근 제어. Firebase 연동 시 Security Rules가 실제 보안 계층을 담당한다(PRD 6번).
export const ACCESS_CODE =
  process.env.NEXT_PUBLIC_ACCESS_CODE ?? (isProduction ? "" : "0000");
export const ADMIN_ACCESS_CODE =
  process.env.NEXT_PUBLIC_ADMIN_ACCESS_CODE ?? (isProduction ? "" : "9999");
