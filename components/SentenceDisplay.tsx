"use client";

interface SentenceDisplayProps {
  clozeSentence: string;
  targetKanji: string;
  userAnswer: string;
  status: "idle" | "correct" | "incorrect";
  showAnswer?: boolean;
}

export default function SentenceDisplay({
  clozeSentence,
  targetKanji,
  userAnswer,
  status,
  showAnswer,
}: SentenceDisplayProps) {
  const parts = clozeSentence.split("__");
  const fillText = showAnswer ? targetKanji : userAnswer || "＿＿";

  const blankClass =
    status === "correct"
      ? "text-emerald-600 font-extrabold underline underline-offset-4"
      : status === "incorrect"
      ? "text-red-500 font-extrabold line-through"
      : "text-indigo-600 font-extrabold border-b-2 border-indigo-400";

  return (
    <p className="text-3xl leading-relaxed text-slate-800 text-center" style={{ fontFamily: "serif" }}>
      {parts[0]}
      <span className={blankClass}>{fillText}</span>
      {parts[1]}
      {showAnswer && status === "incorrect" && (
        <span className="block text-xl text-emerald-600 mt-2">→ {targetKanji}</span>
      )}
    </p>
  );
}
