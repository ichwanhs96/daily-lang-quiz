"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";
import ProgressBar from "@/components/ProgressBar";
import KanjiInput from "@/components/KanjiInput";
import SentenceDisplay from "@/components/SentenceDisplay";
import { Sentence, getDailyQuestions } from "@/lib/sentences";
import { saveDailyRecord } from "@/lib/storage";

type Status = "idle" | "correct" | "incorrect";

export default function GamePage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Sentence[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(5).fill(""));
  const [results, setResults] = useState<boolean[]>(Array(5).fill(false));
  const [status, setStatus] = useState<Status>("idle");
  const [showTranslation, setShowTranslation] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/sentences.jsonl")
      .then((r) => r.text())
      .then((text) => {
        const all: Sentence[] = text
          .split("\n")
          .filter(Boolean)
          .map((line) => JSON.parse(line));
        setQuestions(getDailyQuestions(all, 5));
        setLoading(false);
      });
  }, []);

  const current = questions[currentIndex];

  const handleSubmit = useCallback(() => {
    if (!current || submitted) return;
    const userAnswer = answers[currentIndex].trim();
    const isCorrect = userAnswer === current.target_kanji;
    const newResults = [...results];
    newResults[currentIndex] = isCorrect;
    setResults(newResults);
    setStatus(isCorrect ? "correct" : "incorrect");
    setSubmitted(true);
  }, [current, submitted, answers, currentIndex, results]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setStatus("idle");
      setSubmitted(false);
      setShowTranslation(false);
    } else {
      // Save and go to results
      const finalResults = [...results];
      const score = finalResults.filter(Boolean).length;
      saveDailyRecord(score, answers, finalResults);
      router.push("/results");
    }
  }, [currentIndex, questions.length, results, answers, router]);

  // Allow Enter key to submit / advance
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        if (!submitted) handleSubmit();
        else handleNext();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [submitted, handleSubmit, handleNext]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-indigo-50">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!current) return null;

  const updateAnswer = (val: string) => {
    if (submitted) return;
    const next = [...answers];
    next[currentIndex] = val;
    setAnswers(next);
  };

  const isLast = currentIndex === questions.length - 1;

  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex flex-col">
      {/* Header */}
      <div className="px-5 pt-6 pb-4 bg-white/80 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-100">
        <div className="max-w-sm mx-auto">
          <ProgressBar current={currentIndex + 1} total={questions.length} />
        </div>
      </div>

      {/* Content — scrollable so mobile keyboard doesn't cover it */}
      <div className="flex-1 flex flex-col items-center px-5 py-8 overflow-y-auto">
        <div className="w-full max-w-sm flex flex-col gap-6">
          {/* Level badge */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full">
              {current.level}
            </span>
            <span className="text-xs text-slate-400">Fill in the missing kanji</span>
          </div>

          {/* Sentence */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 min-h-[120px] flex items-center justify-center">
            <SentenceDisplay
              clozeSentence={current.cloze_sentence}
              targetKanji={current.target_kanji}
              userAnswer={answers[currentIndex]}
              status={status}
              showAnswer={submitted && status === "incorrect"}
            />
          </div>

          {/* Translation toggle */}
          <button
            onClick={() => setShowTranslation((v) => !v)}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition-colors self-start"
          >
            {showTranslation ? <EyeOff size={15} /> : <Eye size={15} />}
            {showTranslation ? "Hide" : "Show"} translation
          </button>

          {showTranslation && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-sm text-amber-800">
              {current.english_translation}
            </div>
          )}

          {/* Input */}
          <KanjiInput
            value={answers[currentIndex]}
            onChange={updateAnswer}
            disabled={submitted}
            status={status}
            autoFocus={true}
          />

          {/* Feedback banner */}
          {submitted && (
            <div
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-medium ${
                status === "correct"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                  : "bg-red-50 border border-red-200 text-red-800"
              }`}
            >
              {status === "correct" ? (
                <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
              ) : (
                <XCircle size={20} className="text-red-400 shrink-0" />
              )}
              <span>
                {status === "correct"
                  ? "Correct! Great job."
                  : `Incorrect. The answer is「${current.target_kanji}」`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom action button — always visible above keyboard */}
      <div className="sticky bottom-0 bg-white/90 backdrop-blur-sm border-t border-slate-100 px-5 py-4">
        <div className="max-w-sm mx-auto">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={!answers[currentIndex].trim()}
              className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 active:scale-95 text-white font-bold text-lg rounded-2xl transition-all duration-150 shadow-md"
            >
              Check Answer
            </button>
          ) : (
            <button
              onClick={handleNext}
              className={`w-full h-14 font-bold text-lg rounded-2xl transition-all duration-150 active:scale-95 shadow-md text-white ${
                isLast ? "bg-emerald-500 hover:bg-emerald-600" : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              {isLast ? "See Results →" : "Next Question →"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
