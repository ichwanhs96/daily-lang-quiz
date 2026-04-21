export interface Sentence {
  id: number;
  full_sentence: string;
  cloze_sentence: string;
  target_kanji: string;
  english_translation: string;
  level: string;
}

export function getDailyQuestions(allSentences: Sentence[], count = 5): Sentence[] {
  // Use today's date as a seed for deterministic daily selection
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();

  const shuffled = [...allSentences];
  // Seeded Fisher-Yates
  let s = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}
