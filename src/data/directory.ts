export type School = {
  id: string;
  name: string;
  stage: string;
  city: string;
  kind: string;
  students: string;
  about: string;
  features: string[];
};

export type Teacher = {
  id: string;
  name: string;
  subject: string;
  stage: string;
  city: string;
  years: number;
  schoolId: string;
  about: string;
};

export const schools: School[] = [
  {
    id: "omid",
    name: "دبستان امید",
    stage: "دبستان",
    city: "تهران",
    kind: "غیردولتی",
    students: "پسرانه",
    about: "دبستانی با کلاس‌های کم‌جمعیت که بر مهارت خواندن، ریاضی پایه و کار گروهی تمرکز دارد.",
    features: ["کتابخانه", "آزمایشگاه علوم", "کلاس رباتیک"],
  },
  {
    id: "mehr",
    name: "دبستان مهر",
    stage: "دبستان",
    city: "اصفهان",
    kind: "دولتی",
    students: "دخترانه",
    about: "مدرسه‌ای محله‌محور با برنامه‌های کتاب‌خوانی هفتگی و اردوهای علمی.",
    features: ["کتابخانه", "زمین بازی", "کارگاه هنر"],
  },
  {
    id: "andisheh",
    name: "دبیرستان اندیشه (دوره اول)",
    stage: "متوسطه اول",
    city: "تهران",
    kind: "غیردولتی",
    students: "دخترانه",
    about: "دبیرستان دوره اول با کلاس‌های تقویتی ریاضی و علوم و آمادگی برای آزمون‌های ورودی.",
    features: ["آزمایشگاه", "کارگاه کامپیوتر", "مشاوره تحصیلی"],
  },
  {
    id: "danesh",
    name: "دبیرستان دانش (دوره اول)",
    stage: "متوسطه اول",
    city: "شیراز",
    kind: "دولتی",
    students: "پسرانه",
    about: "مدرسه‌ای با سابقهٔ خوب در مسابقات علمی استانی و برنامهٔ منظم رفع اشکال.",
    features: ["سالن ورزش", "آزمایشگاه", "انجمن علمی"],
  },
  {
    id: "farhang",
    name: "دبیرستان فرهنگ (دوره دوم)",
    stage: "متوسطه دوم",
    city: "مشهد",
    kind: "غیردولتی",
    students: "دخترانه",
    about: "رشته‌های ریاضی، تجربی و انسانی با برنامه‌ریزی هفتگی برای امتحان نهایی و کنکور.",
    features: ["مشاوره کنکور", "آزمون‌های هفتگی", "کتابخانه"],
  },
  {
    id: "kherad",
    name: "دبیرستان خرد (دوره دوم)",
    stage: "متوسطه دوم",
    city: "تبریز",
    kind: "دولتی",
    students: "پسرانه",
    about: "دبیرستان دوره دوم با آزمایشگاه‌های مجهز فیزیک و شیمی و کلاس‌های المپیاد.",
    features: ["آزمایشگاه فیزیک", "آزمایشگاه شیمی", "کلاس المپیاد"],
  },
];

export const teachers: Teacher[] = [
  {
    id: "ahmadi",
    name: "مریم احمدی",
    subject: "ریاضی",
    stage: "دبستان",
    city: "تهران",
    years: 12,
    schoolId: "omid",
    about: "آموزش ریاضی دبستان با بازی و دست‌ورزی؛ طراح کاربرگ‌های تمرینی کلاس سوم و چهارم.",
  },
  {
    id: "karimi",
    name: "حسین کریمی",
    subject: "فارسی",
    stage: "دبستان",
    city: "اصفهان",
    years: 18,
    schoolId: "mehr",
    about: "معلم فارسی و نگارش با تجربهٔ برگزاری کارگاه‌های قصه‌نویسی برای دانش‌آموزان.",
  },
  {
    id: "rezaei",
    name: "زهرا رضایی",
    subject: "ریاضی",
    stage: "متوسطه اول",
    city: "تهران",
    years: 9,
    schoolId: "andisheh",
    about: "دبیر ریاضی پایه‌های هفتم تا نهم؛ تمرکز بر حل مسئله و آمادگی آزمون‌های ورودی.",
  },
  {
    id: "mousavi",
    name: "علی موسوی",
    subject: "عربی",
    stage: "متوسطه اول",
    city: "شیراز",
    years: 15,
    schoolId: "danesh",
    about: "دبیر عربی با روش آموزش قواعد از راه متن و مکالمهٔ ساده.",
  },
  {
    id: "sharifi",
    name: "رضا شریفی",
    subject: "فیزیک",
    stage: "متوسطه دوم",
    city: "تبریز",
    years: 20,
    schoolId: "kherad",
    about: "دبیر فیزیک دهم تا دوازدهم و مدرس کلاس‌های المپیاد فیزیک.",
  },
  {
    id: "najafi",
    name: "فاطمه نجفی",
    subject: "شیمی",
    stage: "متوسطه دوم",
    city: "مشهد",
    years: 11,
    schoolId: "farhang",
    about: "دبیر شیمی با تجربهٔ آماده‌سازی دانش‌آموزان برای امتحان نهایی.",
  },
];

export function getSchool(id: string): School | undefined {
  return schools.find((s) => s.id === id);
}

export function getTeacher(id: string): Teacher | undefined {
  return teachers.find((t) => t.id === id);
}
