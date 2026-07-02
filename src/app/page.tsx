"use client";

import { useEffect } from "react";
import { useSessionStore } from "@/hooks/useSessionStore";
import { AccessCodeGate } from "@/components/AccessCodeGate";
import { TeacherSelect } from "@/components/TeacherSelect";
import { AttendanceDashboard } from "@/components/AttendanceDashboard";

// 개발 환경에서는 접속 코드 입력 없이 바로 확인할 수 있도록 자동으로 관리자 권한을 부여한다.
// 프로덕션 빌드(next build && next start)에서는 이 우회가 비활성화되어 접속 코드가 그대로 필요하다.
const isDevAutoAccess = process.env.NODE_ENV !== "production";

export default function HomePage() {
  const { accessGranted, currentTeacher, grantAccess, selectTeacher, resetTeacher } =
    useSessionStore();

  useEffect(() => {
    if (isDevAutoAccess && !accessGranted) {
      grantAccess(true);
    }
  }, [accessGranted, grantAccess]);

  if (!accessGranted) {
    if (isDevAutoAccess) return null;
    return <AccessCodeGate onSuccess={grantAccess} />;
  }

  if (!currentTeacher) {
    return <TeacherSelect onSelect={selectTeacher} />;
  }

  return (
    <AttendanceDashboard teacherName={currentTeacher.name} onChangeTeacher={resetTeacher} />
  );
}

