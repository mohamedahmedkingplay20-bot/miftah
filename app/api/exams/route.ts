import { readJsonStore, writeJsonStore } from "@/app/api/_storage";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { readUsers, userIdFromToken, writeUsers } from "@/app/api/_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Subject =
  | "math"
  | "science"
  | "arabic"
  | "english"
  | "social"
  | "computer"
  | "islamic"
  | "christian";

type Difficulty = "easy" | "medium" | "hard";
type Stage = "primary" | "preparatory" | "secondary";
type BankQuestion = { q: string; correct: string; wrong: string[]; grades?: number[] };
type ExamQuestion = { id: string; q: string; answers: string[]; correctIndex: number };
type ExamSession = {
  id: string;
  userId: string;
  subject: Subject;
  difficulty: Difficulty;
  stage: Stage;
  grade: number;
  questions: ExamQuestion[];
  correctAnswers: string[];
  createdAt: number;
  completedAt?: number;
  score?: number;
  xpAwarded?: number;
};

const Q = (
  q: string,
  correct: string,
  a: string,
  b: string,
  c: string,
  grades?: number[]
): BankQuestion => ({ q, correct, wrong: [a, b, c], grades });

const banks: Record<Subject, BankQuestion[]> = {
  math: [
    Q("ما ناتج 8 + 7؟", "15", "14", "16", "17", [1, 2, 3]),
    Q("ما ناتج 36 ÷ 6؟", "6", "5", "7", "8", [1, 2, 3, 4]),
    Q("ما ناتج 9 × 4؟", "36", "32", "34", "40", [2, 3, 4]),
    Q("ما ناتج 50 - 18؟", "32", "28", "38", "42", [1, 2, 3]),
    Q("أي كسر يساوي نصفًا؟", "2/4", "1/3", "3/4", "2/3", [3, 4, 5]),
    Q("ما محيط مربع طول ضلعه 5 سم؟", "20 سم", "10 سم", "15 سم", "25 سم", [3, 4, 5]),
    Q("ما مساحة مستطيل طوله 8 وعرضه 3؟", "24", "11", "16", "22", [3, 4, 5, 6]),
    Q("ما العدد الزوجي؟", "18", "13", "21", "25", [1, 2, 3]),
    Q("ما قيمة 3²؟", "9", "6", "8", "12", [5, 6, 1, 2]),
    Q("ما ناتج 100 ÷ 4؟", "25", "20", "40", "50", [3, 4, 5]),
    Q("إذا كان س + 6 = 14، فما قيمة س؟", "8", "6", "7", "9", [4, 5, 6, 1, 2, 3]),
    Q("ما ناتج 7 × 8؟", "56", "54", "48", "64", [2, 3, 4]),
    Q("ما العدد الأولي؟", "13", "15", "21", "27", [5, 6, 1, 2, 3]),
    Q("ما نصف العدد 86؟", "43", "42", "46", "48", [3, 4, 5]),
    Q("ما ناتج 2/5 + 1/5؟", "3/5", "3/10", "2/10", "1/5", [4, 5, 6]),
    Q("كم درجة في الزاوية القائمة؟", "90", "45", "180", "360", [4, 5, 6, 1, 2, 3]),
    Q("إذا كان 4س = 28، فما س؟", "7", "6", "8", "9", [5, 6, 1, 2, 3]),
    Q("ما المتوسط الحسابي للأعداد 2 و4 و6؟", "4", "3", "5", "6", [5, 6, 1, 2, 3]),
    Q("ما ناتج 1.5 + 2.5؟", "4", "3", "3.5", "4.5", [3, 4, 5]),
    Q("ما العدد الذي يقبل القسمة على 5؟", "45", "42", "38", "31", [2, 3, 4]),
    Q("ما ناتج 12 × 12؟", "144", "124", "132", "154", [3, 4, 5]),
    Q("إذا كان 3س = 21، فما قيمة س؟", "7", "6", "8", "9", [5, 6, 1, 2, 3]),
    Q("ما الكسر الأكبر؟", "3/4", "1/2", "1/4", "2/8", [4, 5, 6]),
    Q("كم ضلعًا للمسدس؟", "6", "5", "7", "8", [3, 4, 5, 6]),
    Q("ما ناتج 250 + 175؟", "425", "415", "435", "450", [2, 3, 4]),
    Q("ما قيمة 20% من 100؟", "20", "10", "25", "40", [6, 1, 2, 3]),
  ],
  science: [
    Q("ما الغاز الذي يحتاجه الإنسان للتنفس؟", "الأكسجين", "الهيدروجين", "الهيليوم", "النيتروجين فقط"),
    Q("ما المصدر الأساسي للطاقة على الأرض؟", "الشمس", "القمر", "الرياح فقط", "البحر"),
    Q("في أي عضو يضخ الدم إلى الجسم؟", "القلب", "الرئة", "المعدة", "الكبد"),
    Q("ما حالة الماء عند التجمد؟", "صلبة", "غازية", "بلازما", "تبقى سائلة دائمًا"),
    Q("ما العضو المسؤول أساسًا عن التنفس؟", "الرئتان", "الكليتان", "المعدة", "الطحال"),
    Q("أي مما يلي من مصادر الطاقة المتجددة؟", "الشمس", "الفحم فقط", "البنزين", "الغاز الطبيعي فقط"),
    Q("ما الكوكب المعروف بالكوكب الأحمر؟", "المريخ", "الزهرة", "عطارد", "زحل"),
    Q("ماذا تحتاج النباتات غالبًا لصنع غذائها؟", "ضوء الشمس والماء وثاني أكسيد الكربون", "الرمل فقط", "الأكسجين فقط", "الملح فقط"),
    Q("ما أكبر عضو في جسم الإنسان؟", "الجلد", "القلب", "الرئة", "المعدة"),
    Q("ما الذي يجذب الأجسام نحو الأرض؟", "الجاذبية", "المغناطيسية دائمًا", "الاحتكاك", "الصوت"),
    Q("أي حيوان يُعد من الثدييات؟", "الدلفين", "التمساح", "الضفدع", "السمكة الذهبية"),
    Q("ما المادة التي تتجمد عند صفر مئوي تقريبًا في الظروف العادية؟", "الماء", "الزيت", "الكحول دائمًا", "الهواء"),
    Q("ما وحدة قياس درجة الحرارة الشائعة؟", "الدرجة المئوية", "المتر", "اللتر", "الكيلوجرام"),
    Q("ما وظيفة الجذور في النبات؟", "امتصاص الماء وتثبيت النبات", "صنع البذور فقط", "إنتاج الصوت", "هضم الحشرات دائمًا"),
  ],
  arabic: [
    Q("ما جمع كلمة كتاب؟", "كتب", "كتابات", "مكاتب", "كُتّاب"),
    Q("ما ضد كلمة النجاح؟", "الفشل", "التفوق", "الربح", "السرعة"),
    Q("ما إعراب كلمة (الطالبُ) في جملة: نجح الطالبُ؟", "فاعل مرفوع", "مفعول به", "مضاف إليه", "حال"),
    Q("أي الكلمات التالية اسم؟", "مدرسة", "يكتب", "إلى", "سوف"),
  ],
  english: [
    Q("What is the opposite of hot?", "Cold", "Tall", "Fast", "Big"),
    Q("Choose the plural of 'book':", "Books", "Bookes", "Book", "Booking"),
    Q("Which word is a verb?", "Run", "Happy", "Blue", "Table"),
    Q("What is the opposite of big?", "Small", "Long", "High", "Wide"),
  ],
  social: [
    Q("ما اسم النهر المشهور في مصر؟", "النيل", "الفرات", "دجلة", "الأمازون"),
    Q("ما عاصمة جمهورية مصر العربية؟", "القاهرة", "الإسكندرية", "الجيزة", "أسوان"),
    Q("كم عدد قارات العالم؟", "7", "5", "6", "8"),
    Q("أين يقع البحر الأحمر شرق مصر أم غربها؟", "شرق مصر", "غرب مصر", "جنوب مصر", "شمال مصر"),
  ],
  computer: [
    Q("أي مما يلي يُعد من وحدات الإدخال؟", "الفأرة", "الشاشة", "الطابعة", "السماعات"),
    Q("أي مما يلي يُعد من وحدات الإخراج؟", "الشاشة", "لوحة المفاتيح", "الفأرة", "الماسح الضوئي"),
    Q("ما اختصار CPU؟", "وحدة المعالجة المركزية", "ذاكرة الوصول العشوائي", "قرص التخزين", "بطاقة الشبكة"),
    Q("أي مما يلي متصفح ويب؟", "Google Chrome", "Excel", "Photoshop", "VLC"),
  ],
  islamic: [
    Q("كم عدد أركان الإسلام؟", "5", "4", "6", "7"),
    Q("ما أول سورة في القرآن الكريم؟", "الفاتحة", "البقرة", "الناس", "الإخلاص"),
    Q("ما الركن الثاني من أركان الإسلام؟", "إقام الصلاة", "الزكاة", "صوم رمضان", "حج البيت"),
    Q("في أي شهر يُصام رمضان؟", "الشهر التاسع الهجري", "محرم", "شوال", "ذو الحجة"),
    Q("كم عدد ركعات صلاة الفجر المفروضة؟", "ركعتان", "ثلاث ركعات", "أربع ركعات", "ركعة واحدة"),
    Q("ما اسم الكتاب الذي أُنزل على النبي محمد ﷺ؟", "القرآن الكريم", "التوراة", "الإنجيل", "الزبور"),
  ],
  christian: [
    Q("ما الكتاب المقدس للمسيحيين؟", "الكتاب المقدس", "القرآن الكريم", "التوراة فقط", "الزبور فقط"),
    Q("ما اسم مدينة ميلاد السيد المسيح؟", "بيت لحم", "الناصرة", "أريحا", "الإسكندرية"),
    Q("كم عدد تلاميذ السيد المسيح الرئيسيين؟", "12", "7", "10", "14"),
    Q("ما اسم نهر التعميد الشهير؟", "الأردن", "النيل", "الفرات", "دجلة"),
    Q("ما اسم والدة السيد المسيح؟", "السيدة العذراء مريم", "راحيل", "رفقة", "حنة"),
    Q("أي مما يلي يُعد من أعياد القيامة والميلاد في المسيحية؟", "عيد الميلاد المجيد", "عيد الفطر", "عيد الأضحى", "رأس السنة الهجرية"),
  ],
};

const DIFFICULTY_COUNTS: Record<Difficulty, number> = {
  easy: 15,
  medium: 20,
  hard: 25,
};

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function getCurrentUserId() {
  const cookieStore = await cookies();
  return userIdFromToken(cookieStore.get("miftah_session")?.value);
}

async function readSessions(): Promise<ExamSession[]> {
  return readJsonStore<ExamSession[]>("exam-sessions", [], "exam-sessions.json");
}

async function writeSessions(sessions: ExamSession[]) {
  await writeJsonStore("exam-sessions", sessions);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const action = String(body.action ?? "");
    const userId = await getCurrentUserId();

    if (action === "start") {
      const rawSubject = String(body.subject ?? "math") as Subject;
      const subject: Subject = rawSubject in banks ? rawSubject : "math";
      const rawDiff = String(body.difficulty ?? "easy") as Difficulty;
      const difficulty: Difficulty = rawDiff in DIFFICULTY_COUNTS ? rawDiff : "easy";
      const stage: Stage =
        body.educationStage === "preparatory" || body.educationStage === "secondary"
          ? body.educationStage
          : "primary";
      const grade = Math.max(1, Math.min(6, Number(body.educationGrade) || 1));

      const pool = banks[subject];
      const gradeMatched = pool.filter((q) => !q.grades || q.grades.includes(grade));
      const sourcePool = gradeMatched.length > 0 ? gradeMatched : pool;
      const targetCount = DIFFICULTY_COUNTS[difficulty];

      const chosen: BankQuestion[] = [];
      while (chosen.length < targetCount) {
        for (const item of shuffle(sourcePool)) {
          chosen.push(item);
          if (chosen.length >= targetCount) break;
        }
      }

      const questions: ExamQuestion[] = [];
      const correctAnswers: string[] = [];

      for (const item of chosen) {
        const answers = shuffle([item.correct, ...item.wrong]);
        const correctIndex = answers.indexOf(item.correct);
        questions.push({
          id: randomUUID(),
          q: item.q,
          answers,
          correctIndex: correctIndex >= 0 ? correctIndex : 0,
        });
        correctAnswers.push(item.correct);
      }

      const sessions = await readSessions();
      const examId = randomUUID();
      const session: ExamSession = {
        id: examId,
        userId: userId || "guest",
        subject,
        difficulty,
        stage,
        grade,
        questions,
        correctAnswers,
        createdAt: Date.now(),
      };

      sessions.push(session);
      await writeSessions(sessions.slice(-500));

      return NextResponse.json({
        examId,
        questions,
      });
    }

    if (action === "finish") {
      const examId = String(body.examId ?? "");
      const submittedAnswers = Array.isArray(body.answers) ? body.answers : [];
      const sessions = await readSessions();
      const session = sessions.find((s) => s.id === examId);

      if (!session) {
        return NextResponse.json({ error: "الامتحان غير موجود." }, { status: 404 });
      }

      const total = session.correctAnswers.length;
      let score = 0;
      for (let i = 0; i < total; i++) {
        const ansIdx = Number(submittedAnswers[i]);
        const chosenText = session.questions[i]?.answers?.[ansIdx];
        if (chosenText === session.correctAnswers[i]) {
          score += 1;
        }
      }

      const wrongCount = total - score;
      const passed = wrongCount <= 1;
      const xpAwarded = passed ? (session.difficulty === "hard" ? 25 : session.difficulty === "medium" ? 15 : 10) : 0;

      let updatedXp = 0;
      if (userId && xpAwarded > 0 && !session.completedAt) {
        const users = await readUsers();
        const user = users.find((u) => u.id === userId);
        if (user) {
          user.xp = Math.max(0, Number(user.xp) || 0) + xpAwarded;
          updatedXp = user.xp;
          await writeUsers(users);
        }
      }

      session.completedAt = Date.now();
      session.score = score;
      session.xpAwarded = xpAwarded;
      await writeSessions(sessions.slice(-500));

      return NextResponse.json({
        score,
        total,
        passed,
        xpAwarded,
        xp: updatedXp,
      });
    }

    return NextResponse.json({ error: "طلب غير معروف." }, { status: 400 });
  } catch (error) {
    console.error("EXAMS API ERROR:", error);
    return NextResponse.json(
      { error: "تعذر تنفيذ طلب الاختبار على السيرفر." },
      { status: 500 }
    );
  }
}

