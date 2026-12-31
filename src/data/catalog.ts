export type Grade = {
  id: number;
  name: string;
  stage: string;
  tone: string;
  lessons: string[];
};

export type PaperKind = "paper" | "file";

export type Paper = {
  id: string;
  title: string;
  gradeId: number;
  lesson: string;
  kind: PaperKind;
  pages: number;
  hasAnswers: boolean;
};

const TONES = [
  "var(--c-green)",
  "var(--c-red)",
  "var(--c-blue)",
  "var(--c-purple)",
  "var(--c-lime)",
  "var(--c-orange)",
];

const EARLY = ["ریاضی", "علوم تجربی", "فارسی", "نگارش"];
const PRIMARY = ["ریاضی", "علوم تجربی", "فارسی", "نگارش", "مطالعات اجتماعی", "هدیه‌های آسمانی"];
const MIDDLE = ["ریاضی", "علوم تجربی", "فارسی", "عربی", "زبان انگلیسی", "مطالعات اجتماعی"];
const HIGH = ["ریاضی", "فیزیک", "شیمی", "زیست‌شناسی", "فارسی", "عربی", "زبان انگلیسی"];

const GRADE_NAMES = [
  "کلاس اول",
  "کلاس دوم",
  "کلاس سوم",
  "کلاس چهارم",
  "کلاس پنجم",
  "کلاس ششم",
  "پایه هفتم",
  "پایه هشتم",
  "پایه نهم",
  "پایه دهم",
  "پایه یازدهم",
  "پایه دوازدهم",
];

export const grades: Grade[] = GRADE_NAMES.map((name, i) => ({
  id: i + 1,
  name,
  stage: i < 6 ? "دبستان" : i < 9 ? "متوسطه اول" : "متوسطه دوم",
  tone: TONES[i % TONES.length] ?? "var(--c-blue)",
  lessons: i < 2 ? EARLY : i < 6 ? PRIMARY : i < 9 ? MIDDLE : HIGH,
}));

export function getGrade(id: number): Grade | undefined {
  return grades.find((g) => g.id === id);
}

const TEMPLATES: { kind: PaperKind; hasAnswers: boolean; title: (l: string, g: string) => string }[] = [
  { kind: "paper", hasAnswers: false, title: (l, g) => `نمونه سوال ${l} ${g} | نوبت اول` },
  { kind: "paper", hasAnswers: true, title: (l, g) => `آزمون نوبت دوم ${l} ${g} با پاسخنامه` },
  { kind: "file", hasAnswers: false, title: (l, g) => `جزوه و درسنامه ${l} ${g}` },
];

export const papers: Paper[] = grades.flatMap((grade) =>
  grade.lessons.flatMap((lesson, li) =>
    TEMPLATES.map((t, ti) => ({
      id: `${grade.id}-${li}-${ti}`,
      title: t.title(lesson, grade.name),
      gradeId: grade.id,
      lesson,
      kind: t.kind,
      pages: 2 + ((grade.id * 7 + li * 3 + ti * 5) % 9),
      hasAnswers: t.hasAnswers,
    })),
  ),
);

export function toFa(n: number): string {
  return n.toLocaleString("fa-IR");
}
