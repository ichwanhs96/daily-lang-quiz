"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Flame, CheckCircle2, RefreshCw } from "lucide-react";
import { getDailyRecord, clearDailyRecord } from "@/lib/storage";

export default function HomePage() {
  const router = useRouter();
  const [alreadyDone, setAlreadyDone] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const record = getDailyRecord();
    if (record?.completed) {
      setAlreadyDone(true);
      setScore(record.score);
    }
  }, []);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm flex flex-col items-center gap-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-lg">
            <BookOpen size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">KanjiDash</h1>
          <p className="text-slate-500 text-base text-center">{today}</p>
        </div>

        {/* Daily info card */}
        <div className="w-full bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-2xl flex items-center justify-center">
              <Flame size={20} className="text-orange-500" />
            </div>
            <div>
              <p className="font-semibold text-slate-800">Daily Challenge</p>
              <p className="text-sm text-slate-500">5 Kanji fill-in-the-blank</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {["N5", "N4", "N3"].map((level) => (
              <div key={level} className="bg-slate-50 rounded-xl py-2">
                <p className="text-xs text-slate-500">Level</p>
                <p className="font-bold text-slate-800">{level}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        {alreadyDone ? (
          <div className="w-full flex flex-col gap-3">
            <div className="w-full bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center gap-4">
              <CheckCircle2 size={32} className="text-emerald-500 shrink-0" />
              <div>
                <p className="font-bold text-emerald-800">Today&apos;s challenge done!</p>
                <p className="text-sm text-emerald-600">You scored {score}/5 today.</p>
              </div>
            </div>
            <button
              onClick={() => router.push("/results")}
              className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-lg rounded-2xl transition-all duration-150 shadow-md"
            >
              See Results
            </button>
            <button
              onClick={() => {
                clearDailyRecord();
                setAlreadyDone(false);
              }}
              className="w-full h-12 flex items-center justify-center gap-2 text-slate-500 hover:text-slate-700 font-medium transition-colors"
            >
              <RefreshCw size={16} />
              Practice Again
            </button>
          </div>
        ) : (
          <button
            onClick={() => router.push("/game")}
            className="w-full h-16 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-xl rounded-2xl transition-all duration-150 shadow-lg shadow-indigo-200"
          >
            Start Daily Challenge →
          </button>
        )}

        <p className="text-xs text-slate-400 text-center">Questions change every day</p>
      </div>
    </main>
  );
}
