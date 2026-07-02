"use client";

import { useState, type FormEvent } from "react";
import { ACCESS_CODE, ADMIN_ACCESS_CODE } from "@/lib/constants";

interface AccessCodeGateProps {
  onSuccess: (isAdmin: boolean) => void;
}

export function AccessCodeGate({ onSuccess }: AccessCodeGateProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (code === ADMIN_ACCESS_CODE) {
      onSuccess(true);
      return;
    }
    if (code === ACCESS_CODE) {
      onSuccess(false);
      return;
    }
    setError("접속 코드가 올바르지 않습니다.");
  };

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-gray-200 p-8 shadow-sm"
      >
        <h1 className="text-xl font-bold text-gray-900">
          해링턴 다함께돌봄센터
        </h1>
        <p className="text-sm text-gray-500">접속 코드를 입력해주세요.</p>
        <input
          type="password"
          inputMode="numeric"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setError("");
          }}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-lg tracking-widest focus:border-blue-500 focus:outline-none"
          placeholder="접속 코드"
          autoFocus
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
        >
          입장하기
        </button>
      </form>
    </div>
  );
}
