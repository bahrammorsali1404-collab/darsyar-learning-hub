export type ExamResult = {
  correct: number;
  wrong: number;
  blank: number;
  total: number;
  percent: number;
};

/** Scores a multiple-choice exam: percent is the share of correct answers, with no negative marking. */
export function scoreExam(
  answerKey: readonly number[],
  chosen: readonly (number | null | undefined)[],
): ExamResult {
  let correct = 0;
  let wrong = 0;
  let blank = 0;
  answerKey.forEach((answer, i) => {
    const pick = chosen[i];
    if (pick === null || pick === undefined) blank += 1;
    else if (pick === answer) correct += 1;
    else wrong += 1;
  });
  const total = answerKey.length;
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, wrong, blank, total, percent };
}
