"use client";

import { useEffect, useRef } from "react";

interface KanjiInputProps {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  status?: "idle" | "correct" | "incorrect";
  autoFocus?: boolean;
}

const borderColor: Record<string, string> = {
  idle: "border-slate-300 focus:border-emerald-500 focus:ring-emerald-200",
  correct: "border-emerald-500 ring-4 ring-emerald-100 bg-emerald-50",
  incorrect: "border-red-400 ring-4 ring-red-100 bg-red-50",
};

export default function KanjiInput({ value, onChange, disabled, status = "idle", autoFocus }: KanjiInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && ref.current) {
      // Small delay so mobile keyboard doesn't obscure elements before scroll
      setTimeout(() => ref.current?.focus(), 150);
    }
  }, [autoFocus]);

  return (
    <input
      ref={ref}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder="漢字"
      className={`w-full text-center text-3xl font-bold py-4 px-4 rounded-2xl border-2 outline-none transition-all duration-200 ${borderColor[status]}`}
      style={{ fontFamily: "serif" }}
      inputMode="text"
    />
  );
}
