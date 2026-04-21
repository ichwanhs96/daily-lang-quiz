const STORAGE_KEY = "kanjidash_daily";

interface DailyRecord {
  date: string; // YYYY-MM-DD
  completed: boolean;
  score: number;
  answers: string[];
  results: boolean[];
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function getDailyRecord(): DailyRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const record: DailyRecord = JSON.parse(raw);
    if (record.date !== todayKey()) return null;
    return record;
  } catch {
    return null;
  }
}

export function saveDailyRecord(score: number, answers: string[], results: boolean[]): void {
  if (typeof window === "undefined") return;
  const record: DailyRecord = {
    date: todayKey(),
    completed: true,
    score,
    answers,
    results,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
}

export function clearDailyRecord(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
