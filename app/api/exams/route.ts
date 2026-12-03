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
type BankQuestion = {
  q: string;
  correct: string;
  wrong: string[];
  difficulty: Difficulty;
  stages: Stage[];
  grades: number[];
};
type ExamQuestion = {
  id: string;
  q: string;
  answers: string[];
  correctIndex: number;
};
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
  difficulty: Difficulty,
  grades: number[],
  stages: Stage[] = ["primary"]
): BankQuestion => ({ q, correct, wrong: [a, b, c], difficulty, stages, grades });

const banks: Record<Subject, BankQuestion[]> = {
  math: [
    // ابتدائي 1 - 2
    Q("ما ناتج 3 + 2؟ (سهل - الصف 1)", "5", "4", "6", "7", "easy", [1]),
    Q("ما العدد الذي يلي 10؟ (سهل - الصف 1)", "11", "9", "12", "8", "easy", [1]),
    Q("ما ناتج 8 - 3؟ (متوسط - الصف 1)", "5", "6", "4", "3", "medium", [1]),
    Q("إذا كان معك 4 تفاحات وأخذت 2، فكم يتبقى؟ (صعب - الصف 1)", "2", "4", "6", "1", "hard", [1]),

    Q("ما ناتج 12 + 5؟ (سهل - الصف 2)", "17", "15", "18", "16", "easy", [2]),
    Q("ما قيمة الرقم 5 في العدد 53؟ (متوسط - الصف 2)", "50", "5", "500", "15", "medium", [2]),
    Q("ما ناتج 25 - 9؟ (صعب - الصف 2)", "16", "14", "17", "15", "hard", [2]),

    // ابتدائي 3 - 4
    Q("ما ناتج 4 × 3؟ (سهل - الصف 3)", "12", "7", "10", "14", "easy", [3]),
    Q("ما ناتج 18 ÷ 3؟ (متوسط - الصف 3)", "6", "5", "9", "4", "medium", [3]),
    Q("مربع طول ضلعه 4 سم، ما محيطه؟ (صعب - الصف 3)", "16 سم", "8 سم", "12 سم", "20 سم", "hard", [3]),

    Q("ما ناتج 7 × 6؟ (سهل - الصف 4)", "42", "36", "48", "40", "easy", [4]),
    Q("أي كسر يساوي نصف الواحد الصحيح؟ (متوسط - الصف 4)", "2/4", "1/3", "3/4", "2/5", "medium", [4]),
    Q("مستطيل طوله 9 سم وعرضه 4 سم، ما مساحته؟ (صعب - الصف 4)", "36 سم²", "26 سم²", "13 سم²", "32 سم²", "hard", [4]),

    // ابتدائي 5 - 6
    Q("ما ناتج 1/4 + 2/4؟ (سهل - الصف 5)", "3/4", "3/8", "2/4", "1/2", "easy", [5]),
    Q("ما قيمة 2³؟ (متوسط - الصف 5)", "8", "6", "9", "4", "medium", [5]),
    Q("ما ناتج 3.5 + 1.25؟ (صعب - الصف 5)", "4.75", "4.30", "5.25", "3.85", "hard", [5]),

    Q("ما قيمة 50% من 80؟ (سهل - الصف 6)", "40", "20", "60", "50", "easy", [6]),
    Q("إذا كان س + 7 = 15، فما قيمة س؟ (متوسط - الصف 6)", "8", "7", "9", "6", "medium", [6]),
    Q("مثلث قاعدته 8 سم وارتفاعه 5 سم، ما مساحته؟ (صعب - الصف 6)", "20 سم²", "40 سم²", "13 سم²", "16 سم²", "hard", [6]),

    // إعدادي وثانوي
    Q("ما ناتج (-6) + 10؟ (سهل - إعدادي)", "4", "-4", "16", "-16", "easy", [1, 2, 3], ["preparatory"]),
    Q("إذا كان 3س = 18، فما قيمة س؟ (متوسط - إعدادي)", "6", "3", "9", "15", "medium", [1, 2, 3], ["preparatory"]),
    Q("ما مفكوك (س + 2)²؟ (صعب - إعدادي)", "س² + 4س + 4", "س² + 4", "س² + 2س + 4", "2س + 4", "hard", [1, 2, 3], ["preparatory"]),
    Q("ما ميل المستقيم الموازي لمحور السينات؟ (سهل - ثانوي)", "0", "1", "غير معرف", "-1", "easy", [1, 2, 3], ["secondary"]),
    Q("ما قيمة لو₁₀(100)؟ (متوسط - ثانوي)", "2", "10", "1", "100", "medium", [1, 2, 3], ["secondary"]),
    Q("إذا كانت د(س) = س² + 1، فما قيمة د(3)؟ (صعب - ثانوي)", "10", "7", "9", "6", "hard", [1, 2, 3], ["secondary"]),
  ],
  science: [
    Q("ما الحاسة المرتبطة بالعين؟ (سهل - الصف 1)", "الإبصار", "السمع", "الشم", "التذوق", "easy", [1]),
    Q("أين تعيش الأسماك غالبًا؟ (متوسط - الصف 1)", "في الماء", "على الأشجار", "في الصحراء الجافة", "في السحاب", "medium", [1]),
    Q("أي مما يلي كائن حي؟ (صعب - الصف 1)", "القطة", "الحجر", "الكرسي", "القلم", "hard", [1]),

    Q("ما مصدر الضوء في النهار؟ (سهل - الصف 2)", "الشمس", "القمر", "الشمعة", "النجوم فقط", "easy", [2]),
    Q("ما الحالة التي يكون عليها الماء كثلج؟ (متوسط - الصف 2)", "صلبة", "سائلة", "غازية", "بخار", "medium", [2]),
    Q("ماذا يحتاج النبات لينمو؟ (صعب - الصف 2)", "ماء وضوء وهواء", "رمل وملح فقط", "ظلام تام", "حجارة", "hard", [2]),

    Q("ما حالة الماء عند غليانه؟ (سهل - الصف 3)", "غازية (بخار)", "صلبة", "متجمدة", "بلورية", "easy", [3]),
    Q("ما العضو المسؤول عن الشم؟ (متوسط - الصف 3)", "الأنف", "الأذن", "الجلد", "اللسان", "medium", [3]),
    Q("أي مادة تنجذب للمغناطيس؟ (صعب - الصف 3)", "الحديد", "الخشب", "البلاستيك", "الزجاج", "hard", [3]),

    Q("ما العضو الذي يضخ الدم في الجسم؟ (سهل - الصف 4)", "القلب", "المعدة", "الكبد", "الرئة", "easy", [4]),
    Q("ما وحدة قياس الطول المترية الأساسية؟ (متوسط - الصف 4)", "المتر", "الكيلوجرام", "الثانية", "اللتر", "medium", [4]),
    Q("ما الطاقة الناتجة من المصباح الكهربائي؟ (صعب - الصف 4)", "ضوئية وحرارية", "مغناطيسية فقط", "حركية فقط", "كيميائية فقط", "hard", [4]),

    Q("ما الغاز الذي يمتصه النبات لصنع غذائه؟ (سهل - الصف 5)", "ثاني أكسيد الكربون", "الأكسجين فقط", "النيتروجين", "الهيليوم", "easy", [5]),
    Q("ما الجهاز المسؤول عن الهضم؟ (متوسط - الصف 5)", "الجهاز الهضمي", "الجهاز التنفسي", "الجهاز العصبي", "الجهاز الدوري", "medium", [5]),
    Q("ما وظيفة الجذور في النبات؟ (صعب - الصف 5)", "امتصاص الماء والأملاح وتثبيت النبات", "صنع الزهور فقط", "إطلاق البذور", "تلوين الأوراق", "hard", [5]),

    Q("ما وحدة قياس الكتلة في النظام الدولي؟ (سهل - الصف 6)", "الكيلوجرام", "المتر", "النيوتن", "المتر المكعب", "easy", [6]),
    Q("أي مما يلي يُعد رافعة؟ (متوسط - الصف 6)", "المقص", "الكتاب", "الكوب", "الوسادة", "medium", [6]),
    Q("ما الشرط الأساسي لحدوث الاتزان في الرافعة؟ (صعب - الصف 6)", "القوة × ذراع القوة = المقاومة × ذراع المقاومة", "القوة أكبر من المقاومة دائمًا", "تساوي طول الذراعين فقط", "انعدام المقاومة", "hard", [6]),

    Q("ما وحدة قياس القوة؟ (سهل - إعدادي)", "النيوتن", "الجول", "الأوم", "الفولت", "easy", [1, 2, 3], ["preparatory"]),
    Q("ما رمز عنصر الصوديوم؟ (متوسط - إعدادي)", "Na", "S", "Ca", "K", "medium", [1, 2, 3], ["preparatory"]),
    Q("ما نوع الحركة في البندول البسيط؟ (صعب - إعدادي)", "حركة اهتزازية", "حركة انتقالية مستقيمة", "حركة دائرية كاملة", "حركة ثابتة", "hard", [1, 2, 3], ["preparatory"]),
    Q("ما وحدة قياس الشحنة الكهربائية؟ (سهل - ثانوي)", "الكولوم", "الأمبير", "الفولت", "الواط", "easy", [1, 2, 3], ["secondary"]),
    Q("ما نوع الموجات الضوئية؟ (متوسط - ثانوي)", "موجات كهرومغناطيسية مستعرضة", "موجات ميكانيكية طولية", "موجات صوتية", "موجات مائية فقط", "medium", [1, 2, 3], ["secondary"]),
    Q("ما المقصود بالقصور الذاتي؟ (صعب - ثانوي)", "ميل الجسم لمقاومة تغيير حالته من سكون أو حركة", "سرعة الجسم في خط مستقيم", "قوة الجاذبية الأرضية", "طاقة الوضع", "hard", [1, 2, 3], ["secondary"]),
  ],
  arabic: [
    Q("ما الحرف الأول في كلمة (أسد)؟ (سهل - الصف 1)", "أ", "س", "د", "م", "easy", [1]),
    Q("ما جمع كلمة (قلم)؟ (متوسط - الصف 1)", "أقلام", "قلمون", "قلمات", "مقالم", "medium", [1]),
    Q("كلمة (باب) تبدأ بحرف؟ (صعب - الصف 1)", "الباء", "التاء", "الجيم", "الدال", "hard", [1]),

    Q("ما جمع كلمة (كتاب)؟ (سهل - الصف 2)", "كتب", "كتابات", "مكاتب", "كُتّاب", "easy", [2]),
    Q("ما مضاد كلمة (طويل)؟ (متوسط - الصف 2)", "قصير", "واسع", "كبير", "ثقيل", "medium", [2]),
    Q("كلمة (يسبح) تدل على؟ (صعب - الصف 2)", "فعل مضارع", "اسم", "حرف جر", "أداة نداء", "hard", [2]),

    Q("ما نوع الكلمة: (ذهب)؟ (سهل - الصف 3)", "فعل ماضٍ", "اسم", "حرف", "ضمير", "easy", [3]),
    Q("ما مفرد كلمة (تلاميذ)؟ (متوسط - الصف 3)", "تلميذ", "تلميذة", "تلمذة", "ملموذ", "medium", [3]),
    Q("في جملة (يشرح المعلم الدرس)، أين الفعل؟ (صعب - الصف 3)", "يشرح", "المعلم", "الدرس", "لا يوجد فعل", "hard", [3]),

    Q("ما ركنا الجملة الاسمية؟ (سهل - الصف 4)", "المبتدأ والخبر", "الفعل والفاعل", "الاسم والحرف", "الخبر والمضاف", "easy", [4]),
    Q("ما إعراب (الكتابُ) في: الكتابُ مفيدٌ؟ (متوسط - الصف 4)", "مبتدأ مرفوع", "مفعول به منصوب", "اسم مجرور", "ظرف زمان", "medium", [4]),
    Q("ما إعراب (الدرسَ) في: قرأ الطالبُ الدرسَ؟ (صعب - الصف 4)", "مفعول به منصوب", "فاعل مرفوع", "خبر مرفوع", "مضاف إليه", "hard", [4]),

    Q("ما علامة رفع المثنى؟ (سهل - الصف 5)", "الألف", "الضمة", "الواو", "الفتحة", "easy", [5]),
    Q("ما علامة نصب جمع التكسير؟ (متوسط - الصف 5)", "الفتحة", "الكسرة", "الياء", "الواو", "medium", [5]),
    Q("ما إعراب (المجتهدون) في: المجتهدون محبوبون؟ (صعب - الصف 5)", "مبتدأ مرفوع وعلامة رفعه الواو", "فاعل مرفوع بالألف", "مفعول به منصوب", "خبر مرفوع بالضمة", "hard", [5]),

    Q("ما أنواع الخبر؟ (سهل - الصف 6)", "مفرد وجملة وشبه جملة", "مفرد ومثنى فقط", "فعل وفاعل فقط", "اسم وحرف فقط", "easy", [6]),
    Q("ما إعراب (فوق) في: العصفورُ فوقَ الشجرةِ؟ (متوسط - الصف 6)", "ظرف مكان منصوب", "مبتدأ مرفوع", "اسم مجرور", "فعل ماضٍ", "medium", [6]),
    Q("ما إعراب (الشجرةِ) في: العصفورُ فوقَ الشجرةِ؟ (صعب - الصف 6)", "مضاف إليه مجرور", "مفعول به منصوب", "خبر مرفوع", "حال منصوب", "hard", [6]),

    Q("ما نوع المنادى في: يا محمدُ اجتهد؟ (سهل - إعدادي)", "علم مفرد", "مضاف", "نكرة غير مقصودة", "شبيه بالمضاف", "easy", [1, 2, 3], ["preparatory"]),
    Q("ما إعراب (كله) في: حضر الطلابُ كلُّهم؟ (متوسط - إعدادي)", "توكيد معنوي مرفوع", "حال منصوب", "مفعول مطلق", "تمييز", "medium", [1, 2, 3], ["preparatory"]),
    Q("ما نوع الأسلوب في: ما أجملَ السماءَ؟ (صعب - إعدادي)", "أسلوب تعجب", "أسلوب استفهام", "أسلوب نهي", "أسلوب شرط", "hard", [1, 2, 3], ["preparatory"]),
    Q("ما نوع التشبيه في: الجندي كالأسد؟ (سهل - ثانوي)", "تشبيه مجمل أو مرسل", "تشبيه بليغ فقط", "كناية", "استعارة تصريحية", "easy", [1, 2, 3], ["secondary"]),
    Q("ما إعراب المصدر المؤول في: يسرّني أن تجتهد؟ (متوسط - ثانوي)", "في محل رفع فاعل", "في محل نصب مفعول به", "في محل جر مضاف إليه", "خبر مرفوع", "medium", [1, 2, 3], ["secondary"]),
    Q("ما أسلوب القصر في: إنما المؤمنون إخوة؟ (صعب - ثانوي)", "التعريف بـ (إنما)", "النفي والاستثناء", "العطف بـ (بل)", "تقديم ما حقه التأخير", "hard", [1, 2, 3], ["secondary"]),
  ],
  english: [
    Q("What is the first letter of the alphabet? (Easy - Grade 1)", "A", "B", "C", "D", "easy", [1]),
    Q("What color is an apple usually? (Medium - Grade 1)", "Red", "Blue", "Black", "Grey", "medium", [1]),
    Q("Choose the number 3 in words: (Hard - Grade 1)", "Three", "Two", "Five", "One", "hard", [1]),

    Q("What is the opposite of big? (Easy - Grade 2)", "Small", "Tall", "Fast", "Wide", "easy", [2]),
    Q("Choose the plural of 'cat': (Medium - Grade 2)", "Cats", "Cates", "Catis", "Cat", "medium", [2]),
    Q("I ___ a student. (Hard - Grade 2)", "am", "is", "are", "be", "hard", [2]),

    Q("What is the opposite of cold? (Easy - Grade 3)", "Hot", "Slow", "Short", "Low", "easy", [3]),
    Q("Choose the correct verb: He ___ football. (Medium - Grade 3)", "plays", "play", "playing", "played", "medium", [3]),
    Q("Choose the plural of 'child': (Hard - Grade 3)", "Children", "Childs", "Childes", "Childrens", "hard", [3]),

    Q("She ___ to school every day. (Easy - Grade 4)", "goes", "go", "going", "went", "easy", [4]),
    Q("Choose the past tense of 'go': (Medium - Grade 4)", "went", "goes", "going", "gone", "medium", [4]),
    Q("There ___ some books on the desk. (Hard - Grade 4)", "are", "is", "am", "was", "hard", [4]),

    Q("They ___ playing tennis now. (Easy - Grade 5)", "are", "is", "am", "was", "easy", [5]),
    Q("Choose the comparative of 'fast': (Medium - Grade 5)", "faster", "more fast", "fastest", "fast", "medium", [5]),
    Q("We have lived here ___ 2020. (Hard - Grade 5)", "since", "for", "ago", "yet", "hard", [5]),

    Q("If it rains, I ___ stay home. (Easy - Grade 6)", "will", "did", "was", "were", "easy", [6]),
    Q("Choose the superlative of 'good': (Medium - Grade 6)", "the best", "better", "more good", "goodest", "medium", [6]),
    Q("The homework ___ done yesterday. (Hard - Grade 6)", "was", "is", "are", "were", "hard", [6]),

    Q("Choose the past participle of 'write': (Easy - Prep)", "written", "wrote", "writing", "writes", "easy", [1, 2, 3], ["preparatory"]),
    Q("If I had money, I ___ buy a car. (Medium - Prep)", "would", "will", "am", "can", "medium", [1, 2, 3], ["preparatory"]),
    Q("The story ___ by a famous writer. (Hard - Prep)", "was written", "wrote", "writes", "writing", "hard", [1, 2, 3], ["preparatory"]),
    Q("Choose the synonym of 'enormous': (Easy - Sec)", "Huge", "Tiny", "Rare", "Weak", "easy", [1, 2, 3], ["secondary"]),
    Q("By next year, she ___ her degree. (Medium - Sec)", "will have finished", "finishes", "is finishing", "finished", "medium", [1, 2, 3], ["secondary"]),
    Q("Had he studied harder, he ___ passed. (Hard - Sec)", "would have", "will have", "has", "is", "hard", [1, 2, 3], ["secondary"]),
  ],
  social: [
    Q("في أي دولة نعيش؟ (سهل - الصف 1)", "مصر", "فرنسا", "اليابان", "البرازيل", "easy", [1]),
    Q("ما اسم النهر الذي يجري في مصر؟ (متوسط - الصف 1)", "نهر النيل", "نهر دجلة", "نهر الفرات", "نهر الأمازون", "medium", [1]),
    Q("ما عاصمة مصر؟ (صعب - الصف 1)", "القاهرة", "الإسكندرية", "الجيزة", "أسوان", "hard", [1]),

    Q("ما الاتجاه المعاكس للشمال؟ (سهل - الصف 2)", "الجنوب", "الشرق", "الغرب", "الشمال الغربي", "easy", [2]),
    Q("أين يقع نهر النيل؟ (متوسط - الصف 2)", "مصر", "إيطاليا", "كندا", "أستراليا", "medium", [2]),
    Q("ما لون علم مصر في المنتصف؟ (صعب - الصف 2)", "الأبيض", "الأسود", "الأحمر", "الأخضر", "hard", [2]),

    Q("ما الاتجاه المقابل للشرق؟ (سهل - الصف 3)", "الغرب", "الشمال", "الجنوب", "الجنوب الشرقي", "easy", [3]),
    Q("أي بحر يقع شمال مصر؟ (متوسط - الصف 3)", "البحر المتوسط", "البحر الأحمر", "البحر الأسود", "بحر قزوين", "medium", [3]),
    Q("ما الذي يوضح الرموز والألوان على الخريطة؟ (صعب - الصف 3)", "مفتاح الخريطة", "عنوان الخريطة", "إطار الخريطة", "اتجاه الشمال", "hard", [3]),

    Q("ما عاصمة جمهورية مصر العربية؟ (سهل - الصف 4)", "القاهرة", "الإسكندرية", "الأقصر", "بورسعيد", "easy", [4]),
    Q("أي بحر يقع شرق مصر؟ (متوسط - الصف 4)", "البحر الأحمر", "البحر المتوسط", "البحر الميت", "بحر العرب", "medium", [4]),
    Q("ما التراث الثقافي؟ (صعب - الصف 4)", "العادات والتقاليد والفنون والتاريخ", "الرمال فقط", "الرياح الموسمية", "المعادن الجوفية", "hard", [4]),

    Q("ما أشهر محصول زراعي ارتبط بمصر قديمًا؟ (سهل - الصف 5)", "القمح والكتان والقطن", "البن الاستوائي", "الكاكاو", "المطاط", "easy", [5]),
    Q("أين يقع السد العالي؟ (متوسط - الصف 5)", "أسوان", "القاهرة", "الإسكندرية", "الإسماعيلية", "medium", [5]),
    Q("ما أهمية قناة السويس للتجارة العالمية؟ (صعب - الصف 5)", "تربط البحر المتوسط بالبحر الأحمر وتختصر المسافة", "تصل نهر النيل بالصحراء الغربية", "تنتج الكهرباء فقط", "تمنع الملاحة البحرية", "hard", [5]),

    Q("كم عدد قارات العالم؟ (سهل - الصف 6)", "7 قارات", "5 قارات", "6 قارات", "8 قارات", "easy", [6]),
    Q("ما البيئة الصحراوية في مصر؟ (متوسط - الصف 6)", "الصحراء الغربية والشرقية وشبه جزيرة سيناء", "دلتا النيل فقط", "سواحل البحر الأحمر فقط", "وادي النيل فقط", "medium", [6]),
    Q("ما أبرز خصائص البيئة الساحلية؟ (صعب - الصف 6)", "اعتدال الحرارة وتنوع الأنشطة البحرية والصيد", "ندرة المياه الجوفية وانعدام الرياح", "الجليد الدائم", "غابات الأمازون", "hard", [6]),

    Q("ما أكبر محيط في العالم؟ (سهل - إعدادي)", "المحيط الهادئ", "المحيط الأطلسي", "المحيط الهندي", "المحيط المتجمد", "easy", [1, 2, 3], ["preparatory"]),
    Q("ما اسم الدولة التي بنى فيها المصريون القدماء الأهرامات؟ (متوسط - إعدادي)", "مصر", "العراق", "اليونان", "فينيقيا", "medium", [1, 2, 3], ["preparatory"]),
    Q("ما السبب الرئيسي لتنوع المناخ في الوطن العربي؟ (صعب - إعدادي)", "امتداد المساحة وتنوع المظاهر التضاريسية والقرب أو البعد عن المسطحات", "تساوي خطوط الطول", "ثبات الرياح دائمًا", "قلة السكان", "hard", [1, 2, 3], ["preparatory"]),
    Q("ما المقصود بالتنمية المستدامة؟ (سهل - ثانوي)", "تلبية احتياجات الحاضر دون الإضرار بقدرة الأجيال القادمة", "استنزاف الموارد بسرعة", "إيقاف الصناعة تمامًا", "زيادة الاستهلاك فقط", "easy", [1, 2, 3], ["secondary"]),
    Q("ما النظام السياسي القائم على الفصل بين السلطات؟ (متوسط - ثانوي)", "النظام الديمقراطي الدستوري", "الحكم الفردي المطلق", "غياب القوانين", "النظام القبلي فقط", "medium", [1, 2, 3], ["secondary"]),
    Q("ما أثر الموقع الجغرافي للدولة على وزنها الاستراتيجي؟ (صعب - ثانوي)", "يزيد من أهميتها التجارية والأمنية والسياسية", "يقلل من مواردها الطبيعية", "يمنع التبادل الثقافي", "يلغي الحدود السياسية", "hard", [1, 2, 3], ["secondary"]),
  ],
  computer: [
    Q("ما الجهاز الذي يعرض الصور والنصوص؟ (سهل - الصف 1)", "الشاشة", "الفأرة", "السماعة", "الكابل", "easy", [1]),
    Q("ما الجهاز الذي نضغط به لاختيار العناصر؟ (متوسط - الصف 1)", "الفأرة", "الطابعة", "الشاشة", "الماسح", "medium", [1]),
    Q("الكمبيوتر يساعدنا في؟ (صعب - الصف 1)", "التعلم والكتابة والرسم", "طهي الطعام", "غسل الملابس", "قيادة السيارات", "hard", [1]),

    Q("نكتب الحروف والأرقام باستخدام؟ (سهل - الصف 2)", "لوحة المفاتيح", "الشاشة", "السماعات", "الفلاشة", "easy", [2]),
    Q("نطبع الورق باستخدام؟ (متوسط - الصف 2)", "الطابعة", "لوحة المفاتيح", "الفأرة", "الكاميرا", "medium", [2]),
    Q("أي مما يلي يُعد من ملحقات الكمبيوتر؟ (صعب - الصف 2)", "الفأرة ولوحة المفاتيح", "الكرسي الخشبي", "السبورة الطباشيرية", "المسطرة", "hard", [2]),

    Q("ما الوحدة التي تعالج البيانات؟ (سهل - الصف 3)", "وحدة المعالجة المركزية CPU", "السماعة", "لوحة المفاتيح", "الطابعة", "easy", [3]),
    Q("أي مما يلي وحدة إدخال؟ (متوسط - الصف 3)", "لوحة المفاتيح", "الشاشة", "الطابعة", "مكبر الصوت", "medium", [3]),
    Q("أي مما يلي وحدة إخراج؟ (صعب - الصف 3)", "الطابعة", "الفأرة", "الميكروفون", "الماسح الضوئي", "hard", [3]),

    Q("ما البرمجيات؟ (سهل - الصف 4)", "البرامج والتطبيقات التي تشغل الجهاز", "الأسلاك الكهربائية فقط", "الشاشة الزجاجية", "البطارية", "easy", [4]),
    Q("ما أهمية كلمة المرور القوية؟ (متوسط - الصف 4)", "حماية الحساب والبيانات من الاختراق", "زيادة حجم الشاشة", "تسريع الطباعة الورقية", "تغيير لون الفأرة", "medium", [4]),
    Q("ما المتصفح المستخدم لفتح مواقع الويب؟ (صعب - الصف 4)", "Google Chrome", "Paint", "Calculator", "Notepad", "hard", [4]),

    Q("أي مما يلي يُعد وحدة تخزين؟ (سهل - الصف 5)", "القرص الصلب / الفلاشة", "الفأرة", "السماعة", "الميكروفون", "easy", [5]),
    Q("ما فائدة النسخ الاحتياطي للبيانات؟ (متوسط - الصف 5)", "استرجاع الملفات عند الفقد أو العطل", "مسح النظام بالكامل", "إيقاف الإنترنت", "زيادة حرارة المعالج", "medium", [5]),
    Q("ما الفرق الأساسي بين البيانات والمعلومات؟ (صعب - الصف 5)", "البيانات مواد خام والمعلومات بيانات بعد معالجتها وتنظيمها", "لا يوجد أي فرق بينهما", "البيانات أرقام فقط والمعلومات صور فقط", "المعلومات لا تُحفظ", "hard", [5]),

    Q("ما الشبكة التي تربط الأجهزة حول العالم؟ (سهل - الصف 6)", "الإنترنت", "البطارية", "الطابعة", "القرص المدمج", "easy", [6]),
    Q("ما الخوارزمية في البرمجة؟ (متوسط - الصف 6)", "خطوات مرتبة ومنطقية لحل مشكلة", "نوع من الفيروسات", "قطعة بلاستيكية", "كابل شبكة", "medium", [6]),
    Q("ما أفضل ممارسة للأمان الرقمي؟ (صعب - الصف 6)", "عدم مشاركة كلمات المرور وتفعيل التحقق بخطوتين", "فتح روابط مجهولة بانتظام", "استخدام كلمة مرور واحدة لكل المواقع", "تعطيل التحديثات الأمنية", "hard", [6]),

    Q("ما نظام التشغيل؟ (سهل - إعدادي)", "البرنامج الأساسي الذي يدير موارد الجهاز والتطبيقات", "متصفح إنترنت فقط", "ذاكرة مؤقتة", "كابل عرض", "easy", [1, 2, 3], ["preparatory"]),
    Q("ما لغة ترميز صفحات الويب الأساسية؟ (متوسط - إعدادي)", "HTML", "MP3", "PNG", "ZIP", "medium", [1, 2, 3], ["preparatory"]),
    Q("ما فائدة شروط (If / Else) في البرمجة؟ (صعب - إعدادي)", "اتخاذ قرارات وتنفيذ أكواد بناءً على تحقق شرط معين", "تلوين الشاشة", "فصل الكهرباء", "حذف الملفات تلقائيًا", "hard", [1, 2, 3], ["preparatory"]),
    Q("ما المقصود بـ API في تطوير التطبيقات؟ (سهل - ثانوي)", "واجهة برمجية للربط وتبادل البيانات بين الأنظمة", "بطاقة رسوميات", "نظام تبريد", "صيغة ضغط صوت", "easy", [1, 2, 3], ["secondary"]),
    Q("ما الفرق بين HTTP وHTTPS؟ (متوسط - ثانوي)", "HTTPS يشفر الاتصال لحماية البيانات أثناء النقل", "HTTP أسرع في التشفير", "HTTPS لا يعمل على الويب", "لا يوجد فرق", "medium", [1, 2, 3], ["secondary"]),
    Q("ما المقصود بقاعدة البيانات العلائقية؟ (صعب - ثانوي)", "تنظيم البيانات في جداول مرتبطة بعلاقات لتسهيل الاستعلام", "ملف نصي عشوائي", "مجلد صور فقط", "ذاكرة عشوائية مؤقتة", "hard", [1, 2, 3], ["secondary"]),
  ],
  islamic: [
    Q("كم عدد أركان الإسلام؟ (سهل - الصف 1)", "5", "3", "4", "6", "easy", [1]),
    Q("من هو نبينا وخاتم الأنبياء؟ (متوسط - الصف 1)", "محمد ﷺ", "موسى عليه السلام", "عيسى عليه السلام", "إبراهيم عليه السلام", "medium", [1]),
    Q("نقول قبل الأكل؟ (صعب - الصف 1)", "بسم الله", "الحمد لله", "سبحان الله", "الله أكبر", "hard", [1]),

    Q("ما أول سورة في القرآن الكريم؟ (سهل - الصف 2)", "الفاتحة", "البقرة", "الناس", "الإخلاص", "easy", [2]),
    Q("نقول بعد الانتهاء من الطعام؟ (متوسط - الصف 2)", "الحمد لله", "أعوذ بالله", "استغفر الله", "لا إله إلا الله", "medium", [2]),
    Q("كم عدد ركعات صلاة الفجر المفروضة؟ (صعب - الصف 2)", "ركعتان", "ثلاث ركعات", "أربع ركعات", "ركعة واحدة", "hard", [2]),

    Q("ما الركن الثاني من أركان الإسلام؟ (سهل - الصف 3)", "إقام الصلاة", "الزكاة", "صوم رمضان", "حج البيت", "easy", [3]),
    Q("في أي شهر يُصام رمضان؟ (متوسط - الصف 3)", "رمضان", "محرم", "شوال", "رجب", "medium", [3]),
    Q("ما فضل بر الوالدين؟ (صعب - الصف 3)", "رضا الله ودخول الجنة والبركة", "تأخير الصلاة", "رفع الصوت", "إهمال الدراسة", "hard", [3]),

    Q("كم عدد ركعات صلاة المغرب؟ (سهل - الصف 4)", "3 ركعات", "ركعتان", "4 ركعات", "ركعة واحدة", "easy", [4]),
    Q("ما شروط صحة الصلاة؟ (متوسط - الصف 4)", "الطهارة واستقبال القبلة ودخول الوقت", "الأكل قبل الصلاة", "الكلام أثناء الركوع", "النوم", "medium", [4]),
    Q("ما معنى الصدق وأثره؟ (صعب - الصف 4)", "قول الحق والعمل به ويهدي إلى البر والجنة", "مخالفة الواقع", "نشر الشائعات", "إخفاء الحقائق", "hard", [4]),

    Q("ما معنى الزكاة؟ (سهل - الصف 5)", "إخراج حق واجب في مال مخصوص لمستحقيه", "صيام النهار فقط", "قراءة سورة الكهف", "الوضوء فقط", "easy", [5]),
    Q("من مصارف الزكاة؟ (متوسط - الصف 5)", "الفقراء والمساكين", "الأغنياء القادرون", "بناء الملاعب", "شراء السيارات الفارهة", "medium", [5]),
    Q("ما أثر الزكاة على المجتمع؟ (صعب - الصف 5)", "تقلل الفقر وتنشر التكافل والتراحم", "تزيد الفجوة الاجتماعية", "تمنع التعاون", "تقلل البركة", "hard", [5]),

    Q("ما حكم النون الساكنة إذا جاء بعدها حرف من حروف الإظهار؟ (سهل - الصف 6)", "الإظهار الحلقي", "الإدغام بغنة", "الإقلاب", "الإخفاء", "easy", [6]),
    Q("كم عدد حروف الإظهار الحلقي؟ (متوسط - الصف 6)", "6 أحرف", "4 أحرف", "2 حرف", "15 حرفًا", "medium", [6]),
    Q("ما حكم الميم الساكنة إذا جاء بعدها حرف الباء؟ (صعب - الصف 6)", "الإخفاء الشفوي", "الإظهار الشفوي", "الإدغام المثلين", "المد اللازم", "hard", [6]),

    Q("ما معنى التوحيد الخالص؟ (سهل - إعدادي)", "إفراد الله بالعبادة والربوبية والأسماء والصفات", "عبادة مظاهر الطبيعة", "الشرك بالله", "ترك العمل", "easy", [1, 2, 3], ["preparatory"]),
    Q("ما معنى الإدغام بغنة؟ (متوسط - إعدادي)", "إدخال حرف ساكن في حرف متحرك مع غنة في حروف (ينمو)", "نطق الحرف واضحًا من حلقه", "قلب النون ميمًا", "إخفاء الحرف تمامًا", "medium", [1, 2, 3], ["preparatory"]),
    Q("ما الحكمة من مشروعية الجهاد والالتزام بالعهود في الإسلام؟ (صعب - إعدادي)", "حماية الحقوق وصون الأمن والوفاء بالعهد والعدل", "الاعتداء بغير حق", "نقض المواثيق", "نشر الفوضى", "hard", [1, 2, 3], ["preparatory"]),
    Q("ما مقاصد الشريعة الإسلامية الكبرى؟ (سهل - ثانوي)", "حفظ الدين والنفس والعقل والنسل والمال", "تشديد المشقة على الناس", "إلغاء العقل", "تعطيل العمران", "easy", [1, 2, 3], ["secondary"]),
    Q("ما أثر التدبر في القرآن الكريم على سلوك المسلم؟ (متوسط - ثانوي)", "يزيد الإيمان ويهذب الأخلاق ويضبط السلوك", "يجعل القراءة شكلية فقط", "يضعف العمل", "يمنع التفكر", "medium", [1, 2, 3], ["secondary"]),
    Q("كيف يوازن الإسلام بين حقوق الفرد وحقوق المجتمع؟ (صعب - ثانوي)", "يجعل مصلحة الفرد منضبطة بعدم الإضرار بالمجتمع وتكافلهما", "يلغي حق الفرد تمامًا", "يهمل مصلحة الجماعة", "يفصل الدين عن الأخلاق", "hard", [1, 2, 3], ["secondary"]),
  ],
  christian: [
    Q("ما اسم مدينة ميلاد السيد المسيح؟ (سهل - الصف 1)", "بيت لحم", "الناصرة", "أريحا", "الإسكندرية", "easy", [1]),
    Q("نحب بعضنا البعض كما قال السيد المسيح؟ (متوسط - الصف 1)", "نعم", "لا", "أحيانًا في السفر فقط", "غير مذكور", "medium", [1]),
    Q("ما اسم الكتاب المقدس؟ (صعب - الصف 1)", "الكتاب المقدس", "ديوان الشعر", "قاموس اللغة", "أطلس الخرائط", "hard", [1]),

    Q("ما اسم والدة السيد المسيح؟ (سهل - الصف 2)", "السيدة العذراء مريم", "سارة", "رفقة", "حنة", "easy", [2]),
    Q("أين نشأ السيد المسيح في طفولته؟ (متوسط - الصف 2)", "الناصرة", "روما", "أثينا", "بابل", "medium", [2]),
    Q("أي صفة تعلمناها من تعاليم المحبة؟ (صعب - الصف 2)", "التسامح ومساعدة الآخرين", "الخصام الدائم", "الأنانية", "القسوة", "hard", [2]),

    Q("كم عدد تلاميذ السيد المسيح؟ (سهل - الصف 3)", "12 تلميذًا", "6 تلاميذ", "8 تلاميذ", "15 تلميذًا", "easy", [3]),
    Q("ما اسم النهر الذي اعتمد فيه السيد المسيح؟ (متوسط - الصف 3)", "نهر الأردن", "نهر النيل", "نهر الفرات", "نهر دجلة", "medium", [3]),
    Q("ما قيمة الأمانة في الحياة اليومية؟ (صعب - الصف 3)", "حفظ الوعود والصدق في القول والعمل", "إخفاء الحقائق", "إهمال المسؤولية", "الغش", "hard", [3]),

    Q("ما اسم الكتاب المقدس بعهديه؟ (سهل - الصف 4)", "العهد القديم والعهد الجديد", "الرسائل فقط", "المزامير فقط", "الأمثال فقط", "easy", [4]),
    Q("ما معنى الرحمة في التعامل مع المحتاج؟ (متوسط - الصف 4)", "العطف وتقديم العون والمساعدة", "تجاهل المحتاج", "السخرية", "الاستعلاء", "medium", [4]),
    Q("ما أثر الصبر والاحتمال على الإنسان؟ (صعب - الصف 4)", "الثبات وقت الشدة وبناء شخصية ناضجة", "فقدان الأمل", "التسرع الدائم", "الانفعال المستمر", "hard", [4]),

    Q("ما اسم البحر المشهور الذي سار عليه السيد المسيح؟ (سهل - الصف 5)", "بحيرة طبرية / بحر الجليل", "البحر الميت", "بحر الشمال", "البحر الأسود", "easy", [5]),
    Q("ما معنى الخدمة الحقيقية؟ (متوسط - الصف 5)", "بذل الجهد لمساعدة الآخرين بمحبة وإخلاص", "طلب المكانة فقط", "تجنب العمل الجماعي", "السيطرة", "medium", [5]),
    Q("كيف نطبق قيم السلام في المجتمع؟ (صعب - الصف 5)", "بنشر المحبة وحل الخلافات بالحوار والاحترام", "بإثارة النزاعات", "بالتعصب", "بتجاهل حقوق الآخرين", "hard", [5]),

    Q("ما المناسبة التي نحتفل فيها بميلاد السيد المسيح؟ (سهل - الصف 6)", "عيد الميلاد المجيد", "عيد الفطر", "عيد الأضحى", "رأس السنة الهجرية", "easy", [6]),
    Q("ما أهمية قراءة الكتاب المقدس وفهم معانيه؟ (متوسط - الصف 6)", "النمو الروحي واكتساب الحكمة والقيم الصالحة", "الحفظ دون فهم فقط", "الجدال العقيم", "العزلة", "medium", [6]),
    Q("كيف تنعكس القيم الأخلاقية على سلوك الطالب؟ (صعب - الصف 6)", "تظهر في الصدق والاحترام والاجتهاد والتعاون", "تقتصر على الكلام دون فعل", "تظهر وقت الامتحان فقط", "تغيب عند الخلاف", "hard", [6]),

    Q("ما معنى التواضع؟ (سهل - إعدادي)", "تقدير الآخرين والبعد عن الكبر والغرور", "التقليل من شأن النفس بغير حق", "التفاخر الدائم", "رفض النصيحة", "easy", [1, 2, 3], ["preparatory"]),
    Q("ما أثر المغفرة والتسامح في العلاقات الإنسانية؟ (متوسط - إعدادي)", "تنقية القلوب وإصلاح العلاقات وبناء الثقة", "زيادة العداوة", "قطع الروابط", "حفظ الضغائن", "medium", [1, 2, 3], ["preparatory"]),
    Q("كيف نواجه التحديات بحكمة واتزان؟ (صعب - إعدادي)", "بالتفكير الهادئ وطلب المشورة والعمل الجاد", "بالاندفاع العشوائي", "بالاستسلام السريع", "بإلقاء اللوم على الجميع", "hard", [1, 2, 3], ["preparatory"]),
    Q("ما دور القيم الروحية والأخلاقية في بناء المجتمع؟ (سهل - ثانوي)", "ترسيخ الضمير والعدالة والتضامن الإنساني", "إضعاف الروابط الاجتماعية", "زيادة الفردية الضارة", "تعطيل القانون", "easy", [1, 2, 3], ["secondary"]),
    Q("ما العلاقة بين الإيمان والعمل الصالح؟ (متوسط - ثانوي)", "العمل الصالح ثمرة حقيقية للإيمان الصادق", "العمل منفصل تمامًا عن السلوك", "الإيمان لا يظهر في الأفعال", "العمل لا قيمة له", "medium", [1, 2, 3], ["secondary"]),
    Q("كيف يساهم الحوار البنّاء في قبول التنوع؟ (صعب - ثانوي)", "يعزز الفهم المتبادل والاحترام المتبادل بين أفراد المجتمع", "يفرض رأيًا واحدًا بالقوة", "يعمق الخلاف", "يلغي الهوية", "hard", [1, 2, 3], ["secondary"]),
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

function stageNameAr(stage: Stage): string {
  if (stage === "preparatory") return "إعدادي";
  if (stage === "secondary") return "ثانوي";
  return "ابتدائي";
}

function stageNameEn(stage: Stage): string {
  if (stage === "preparatory") return "Prep";
  if (stage === "secondary") return "Secondary";
  return "Primary";
}

function diffLabelAr(diff: Difficulty): string {
  if (diff === "hard") return "صعب";
  if (diff === "medium") return "متوسط";
  return "سهل";
}

function buildTargetedVariants(
  base: BankQuestion,
  subject: Subject,
  stage: Stage,
  grade: number,
  difficulty: Difficulty,
  index: number
): BankQuestion {
  const stageAr = stageNameAr(stage);
  const diffAr = diffLabelAr(difficulty);
  const tag = `(${diffAr} - الصف ${grade} ${stageAr})`;

  if (subject === "math") {
    if (stage === "primary" && grade === 6) {
      const n = 20 + ((index * 10) % 180);
      const pct = index % 2 === 0 ? 50 : 25;
      const ans = pct === 50 ? n / 2 : n / 4;
      const w1 = ans + 10;
      const w2 = Math.max(2, ans - 5);
      const w3 = ans + 20;
      return {
        q: `ما قيمة ${pct}% من ${n}؟ ${tag} #${index + 1}`,
        correct: String(ans),
        wrong: [String(w1), String(w2), String(w3)],
        difficulty,
        stages: [stage],
        grades: [grade],
      };
    }
    const a = 10 + index * 3;
    const b = 5 + (index % 7);
    const sum = a + b;
    return {
      q: `ما ناتج ${a} + ${b}؟ ${tag} #${index + 1}`,
      correct: String(sum),
      wrong: [String(sum + 2), String(sum - 1), String(sum + 5)],
      difficulty,
      stages: [stage],
      grades: [grade],
    };
  }

  return {
    q: `${base.q.replace(/\([^)]*\)/g, "").trim()} ${tag} #${index + 1}`,
    correct: base.correct,
    wrong: [...base.wrong],
    difficulty,
    stages: [stage],
    grades: [grade],
  };
}

function collectQuestionsForSelection(
  pool: BankQuestion[],
  subject: Subject,
  stage: Stage,
  grade: number,
  difficulty: Difficulty,
  targetCount: number
): BankQuestion[] {
  // التزام صارم بنفس المرحلة والصف أولاً بدون خلط مراحل أو صفوف أخرى
  const exactGradeDiff = pool.filter(
    (q) => q.stages.includes(stage) && q.grades.includes(grade) && q.difficulty === difficulty
  );
  const sameGradeAnyDiff = pool.filter(
    (q) => q.stages.includes(stage) && q.grades.includes(grade)
  );
  const sameStageSameDiff = pool.filter(
    (q) => q.stages.includes(stage) && q.difficulty === difficulty
  );
  const sameStageAny = pool.filter((q) => q.stages.includes(stage));

  const orderedSeeds = shuffle([
    ...exactGradeDiff,
    ...sameGradeAnyDiff,
    ...sameStageSameDiff,
    ...sameStageAny,
    ...pool,
  ]);

  const result: BankQuestion[] = [];
  const usedQ = new Set<string>();

  for (const item of orderedSeeds) {
    if (result.length >= targetCount) break;
    const cleanQ = item.q.trim();
    if (!usedQ.has(cleanQ)) {
      usedQ.add(cleanQ);
      result.push({
        q: cleanQ,
        correct: item.correct,
        wrong: [...item.wrong],
        difficulty,
        stages: [stage],
        grades: [grade],
      });
    }
  }

  let variantIdx = 0;
  const seedPool = exactGradeDiff.length > 0 ? exactGradeDiff : sameGradeAnyDiff.length > 0 ? sameGradeAnyDiff : pool;
  while (result.length < targetCount && seedPool.length > 0) {
    const base = seedPool[variantIdx % seedPool.length];
    const generated = buildTargetedVariants(base, subject, stage, grade, difficulty, variantIdx);
    variantIdx++;
    if (!usedQ.has(generated.q)) {
      usedQ.add(generated.q);
      result.push(generated);
    }
  }

  return shuffle(result).slice(0, targetCount);
}


const DAILY_EXAM_LIMITS: Record<"starter" | "premium" | "pro", number | null> = {
  starter: 7,
  premium: 30,
  pro: null,
};

function resolveUserPlan(user: Record<string, unknown> | undefined): "starter" | "premium" | "pro" {
  if (!user) return "starter";
  if (user.isOwner) return "pro";
  const planStr = String(user.plan || "").toLowerCase();
  if (planStr.includes("pro")) return "pro";
  if (planStr.includes("premium") || user.isPremium || user.premium) return "premium";
  return "starter";
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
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

      const users = await readUsers();
      const currentUser = users.find((u) => u.id === userId) as Record<string, unknown> | undefined;
      const userPlan = resolveUserPlan(currentUser);
      const dailyLimit = DAILY_EXAM_LIMITS[userPlan];
      const existingSessions = await readSessions();
      const actorKey = userId || "guest";
      const dayPrefix = todayKey();
      const createdToday = existingSessions.filter((s) => {
        const sDay = new Date(Number(s.createdAt) || 0).toISOString().slice(0, 10);
        return sDay === dayPrefix && (s.userId || "guest") === actorKey;
      }).length;

      if (dailyLimit !== null && createdToday >= dailyLimit) {
        return NextResponse.json(
          {
            error: `وصلت للحد اليومي المسموح لخطة مِفتاح ستارتر (${dailyLimit} اختبارات في اليوم). رقّ إلى مِفتاح بريميوم أو مِفتاح برو للمزيد.`,
            dailyLimit,
            usedToday: createdToday,
            plan: userPlan,
          },
          { status: 429 }
        );
      }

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

      // 1. مطابقة دقيقة: نفس المادة + المرحلة + الصف + الصعوبة
      const exactMatch = pool.filter(
        (q) =>
          q.stages.includes(stage) &&
          q.grades.includes(grade) &&
          q.difficulty === difficulty
      );

      // 2. مطابقة المادة + المرحلة + الصف (لو عدد أسئلة نفس الصعوبة أقل من المطلوب)
      const stageGradeMatch = pool.filter(
        (q) => q.stages.includes(stage) && q.grades.includes(grade)
      );

      // 3. مطابقة المادة + المرحلة + الصعوبة
      const stageDiffMatch = pool.filter(
        (q) => q.stages.includes(stage) && q.difficulty === difficulty
      );

      const targetCount = DIFFICULTY_COUNTS[difficulty];
      const mergedUnique: BankQuestion[] = [];
      const seen = new Set<BankQuestion>();

      for (const group of [
        shuffle(exactMatch),
        shuffle(stageGradeMatch),
        shuffle(stageDiffMatch),
        shuffle(pool),
      ]) {
        for (const item of group) {
          if (!seen.has(item)) {
            seen.add(item);
            mergedUnique.push(item);
            if (mergedUnique.length >= targetCount) break;
          }
        }
        if (mergedUnique.length >= targetCount) break;
      }

      const chosen = collectQuestionsForSelection(pool, subject, stage, grade, difficulty, targetCount);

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

      const sessions = existingSessions;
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
        stage,
        grade,
        difficulty,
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
      const xpAwarded = passed
        ? session.difficulty === "hard"
          ? 25
          : session.difficulty === "medium"
          ? 15
          : 10
        : 0;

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
