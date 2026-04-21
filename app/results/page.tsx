"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Home, RefreshCw } from "lucide-react";
import { getDailyRecord, clearDailyRecord } from "@/lib/storage";
import { Sentence, getDailyQuestions } from "@/lib/sentences";

interface ReviewItem {
  sentence: Sentence;
  answer: string;
  correct: boolean;
}

export default function ResultsPage() {
  const router = useRouter();
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const record = getDailyRecord();
    if (!record) {
      router.replace("/");
      return;
    }

    fetch("/sentences.jsonl")
      .then((r) => r.text())
      .then((text) => {
        const all: Sentence[] = text
          .split("\n")
          .filter(Boolean)
          .map((line) => JSON.parse(line));
        const questions = getDailyQuestions(all, 5);
        const review: ReviewItem[] = questions.map((q, i) => ({
          sentence: q,
          answer: record.answers[i] ?? "",
          correct: record.results[i] ?? false,
        }));
        setItems(review);
        setScore(record.score);
        setLoading(false);
      });
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-indigo-50">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const total = items.length;
  const pct = Math.round((score / total) * 100);
  const emoji = pct === 100 ? "🏆" : pct >= 80 ? "🌟" : pct >= 60 ? "👍" : "📚";

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex flex-col items-center px-5 py-10">
      <div className="w-full max-w-sm flex flex-col gap-8">
        {/* Score hero */}
        <div className="flex flex-col items-center gap-4 pt-4">
          <div className="text-6xl">{emoji}</div>
          <div className="flex flex-col items-center">
            <p className="text-7xl font-extrabold text-slate-900">
              {score}<span className="text-3xl text-slate-400">/{total}</span>
            </p>
            <p className="text-slate-500 mt-1">
              {pct === 100
                ? "Perfect score! Amazing!"
                : pct >= 80
                ? "Excellent work!"
                : pct >= 60
                ? "Good effort, keep going!"
                : "Keep practicing!"}
            </p>
          </div>

          {/* Circular-ish progress bar */}
          <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Review list */}
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Review</h2>
          {items.map((item, i) => (
            <div
              key={item.sentence.id}
              className={`bg-white rounded-2xl border p-4 flex gap-3 ${
                item.correct ? "border-emerald-100" : "border-red-100"
              }`}
            >
              <div className="shrink-0 pt-0.5">
                {item.correct ? (
                  <CheckCircle2 size={20} className="text-emerald-500" />
                ) : (
                  <XCircle size={20} className="text-red-400" />
                )}
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <p className="text-lg font-medium text-slate-800 leading-snug" style={{ fontFamily: "serif" }}>
                  {item.sentence.full_sentence}
                </p>
                <p className="text-xs text-slate-500">{item.sentence.english_translation}</p>
                {!item.correct && item.answer && (
                  <p className="text-xs text-red-500">
                    Your answer: <span className="font-semibold">{item.answer}</span>
                  </p>
                )}
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full font-medium">
                    {item.sentence.level}
                  </span>
                  <span className="text-xs text-emerald-700 font-semibold">
                    ✓ {item.sentence.target_kanji}
                  </span>
                </div>
              </div>
              <span className="shrink-0 text-slate-300 text-sm font-medium self-start">
                #{i + 1}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 pb-6">
          <button
            onClick={() => router.push("/")}
            className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-lg rounded-2xl transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <Home size={20} />
            Back to Home
          </button>
          <button
            onClick={() => {
              clearDailyRecord();
              router.push("/game");
            }}
            className="w-full h-12 flex items-center justify-center gap-2 text-slate-500 hover:text-slate-700 font-medium transition-colors"
          >
            <RefreshCw size={16} />
            Practice Again
          </button>
        </div>
      </div>
    </main>
  );
}
