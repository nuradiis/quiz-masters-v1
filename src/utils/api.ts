// -----------------------------------------------------------------
// OpenTDB API utility
//  - Fetches and normalises questions from OpenTDB
//  - Decodes HTML entities using the `he` library
//  - Shuffles answer options so the correct one is never always last
// -----------------------------------------------------------------
import he from 'he';
import type { QuizConfig, QuizQuestion, OpenTDBQuestion } from '../types/quiz.types';

const BASE_URL = 'https://opentdb.com/api.php';

/** Fisher-Yates shuffle — returns a new array */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function fetchQuizQuestions(config: QuizConfig): Promise<QuizQuestion[]> {
  const params = new URLSearchParams({
    amount: String(config.amount),
    type: 'multiple',
    ...(config.difficulty !== 'any' && { difficulty: config.difficulty }),
  });

  const res = await fetch(`${BASE_URL}?${params.toString()}`);
  if (!res.ok) throw new Error(`OpenTDB responded with status ${res.status}`);

  const data: { response_code: number; results: OpenTDBQuestion[] } = await res.json();

  // response_code 0 = success, others indicate errors
  if (data.response_code !== 0) {
    const codeMessages: Record<number, string> = {
      1: 'Not enough questions available for the selected options.',
      2: 'Invalid API parameters.',
      3: 'Token not found.',
      4: 'Token empty — all questions have been exhausted.',
      5: 'Rate limited. Please wait a moment.',
    };
    throw new Error(codeMessages[data.response_code] ?? 'Unknown API error.');
  }

  return data.results.map((q, idx): QuizQuestion => {
    const correct = he.decode(q.correct_answer);
    const options = shuffle([
      correct,
      ...q.incorrect_answers.map((a) => he.decode(a)),
    ]);

    return {
      id: String(idx),
      category: he.decode(q.category),
      difficulty: q.difficulty as QuizQuestion['difficulty'],
      question: he.decode(q.question),
      options,
      correctAnswer: correct,
    };
  });
}
