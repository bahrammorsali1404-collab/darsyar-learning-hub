import { describe, expect, it } from "vitest";

import { exams } from "@/data/exams";
import { scoreExam } from "@/lib/scoring";

describe("scoreExam", () => {
  it("counts correct, wrong and unanswered questions and gives the percent of correct ones", () => {
    const result = scoreExam([1, 0, 2, 3, 0], [1, 0, 1, null, undefined]);

    expect(result).toEqual({ correct: 2, wrong: 1, blank: 2, total: 5, percent: 40 });
  });

  it("gives 100 percent when every answer matches the key", () => {
    expect(scoreExam([2, 2, 1], [2, 2, 1]).percent).toBe(100);
  });
});

describe("exam data", () => {
  it("has an answer that points at one of the options of each question", () => {
    for (const exam of exams) {
      for (const q of exam.questions) {
        expect(q.options[q.answer]).toBeDefined();
      }
    }
  });
});
