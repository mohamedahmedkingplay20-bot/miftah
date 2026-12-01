import fs from "node:fs";

const p = "app/page.tsx";
let raw = fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");

// 1. التأكد من أن state الخاص بـ view يقبل "ai" و "enjoy" و "islamic"
raw = raw.replace(
  /useState<([^>]+)>\("home"\)/,
  (m, union) => {
    let next = union;
    for (const v of ['"ai"', '"enjoy"', '"islamic"', '"listen"']) {
      if (!next.includes(v)) next += ` | ${v}`;
    }
    return `useState<${next}>("home")`;
  }
);

// 2. توحيد أي كارت أو زرار يخص "استماع" أو "استمتاع" ليفتح view === "enjoy" مباشرة
raw = raw.replace(/setView\("listen"\)/g, 'setView("enjoy")');
raw = raw.replace(/setView\("entertainment"\)/g, 'setView("enjoy")');

// 3. حقن زرار واضح لقسم "الذكاء الاصطناعي والشات" في الهيدر وفي كروت الأقسام الرئيسية
if (!raw.includes('data-miftah-ai-nav="1"')) {
  // أ) في الهيدر بجانب أزرار التنقل أو اللغة
  const headerAnchor = raw.indexOf('setView("home")');
  if (headerAnchor !== -1) {
    const btnEnd = raw.indexOf("</button>", headerAnchor);
    if (btnEnd !== -1) {
      const aiNavBtn = `
              <button
                type="button"
                data-miftah-ai-nav="1"
                onClick={() => setView("ai")}
                className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/30"
              >
                {isArabic ? "🤖 الذكاء الاصطناعي" : "🤖 AI Chat"}
              </button>`;
      raw = raw.slice(0, btnEnd + 9) + aiNavBtn + raw.slice(btnEnd + 9);
    }
  }

  // ب) في شبكة الكروت الرئيسية بجانب كارت "الدين الإسلامي" أو "استمتاع"
  const islamicCardTrigger = raw.indexOf('setView("islamic")');
  if (islamicCardTrigger !== -1) {
    const cardClose = raw.indexOf("</button>", islamicCardTrigger);
    const divClose = raw.indexOf("</div>", islamicCardTrigger);
    const insertCardAt =
      cardClose !== -1 && (divClose === -1 || cardClose < divClose)
        ? cardClose + 9
        : divClose !== -1
        ? divClose + 6
        : -1;

    if (insertCardAt !== -1) {
      const aiCard = `
              <button
                type="button"
                data-miftah-ai-card="1"
                onClick={() => setView("ai")}
                className="group rounded-[26px] border border-cyan-400/30 bg-gradient-to-br from-cyan-500/15 via-[#07101f] to-purple-500/15 p-5 text-right transition hover:border-cyan-400 hover:bg-cyan-500/20"
              >
                <div className="text-2xl">🤖</div>
                <div className="mt-2 text-base font-black text-white">
                  {isArabic ? "الذكاء الاصطناعي والشات" : "AI & Smart Chat"}
                </div>
                <div className="mt-1 text-xs text-slate-300">
                  {isArabic
                    ? "اسأل مساعد مِفتاح الذكي في الدروس، البرمجة، والأفكار فوراً."
                    : "Ask Miftah AI for study help, coding, and instant ideas."}
                </div>
              </button>`;
      raw = raw.slice(0, insertCardAt) + aiCard + raw.slice(insertCardAt);
    }
  }
}

// 4. تقديم شاشات view === "ai" و view === "enjoy" و view === "islamic" في أعلى أولوية العرض قبل أي شاشة تانية
// نضمن عدم وجود أي hook غير آمن داخل ReligionAndBooksSection أو IslamicMode
raw = raw.replace(
  /if\s*\(\s*mode\s*===\s*"islamic"\s*\)\s*\{[\s\S]*?return\s*\(/,
  `if (mode === "islamic") {
    const safeHadiths = [
      { title: "الأعمال بالنيات", text: "إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.", source: "متفق عليه" },
      { title: "خيركم من تعلم القرآن", text: "خيركم من تعلم القرآن وعلمه.", source: "رواه البخاري" },
      { title: "الكلمة الطيبة", text: "اتقوا النار ولو بشق تمرة، فإن لم تجدوا فبكلمة طيبة.", source: "متفق عليه" },
      { title: "تبسمك في وجه أخيك", text: "تبسمك في وجه أخيك لك صدقة.", source: "رواه الترمذي" },
      { title: "الدين النصيحة", text: "الدين النصيحة.", source: "رواه مسلم" },
      { title: "من حسن إسلام المرء", text: "من حسن إسلام المرء تركه ما لا يعنيه.", source: "رواه الترمذي" },
      { title: "لا يؤمن أحدكم", text: "لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه.", source: "متفق عليه" },
      { title: "يسروا ولا تعسروا", text: "يسروا ولا تعسروا، وبشروا ولا تنفروا.", source: "متفق عليه" },
      { title: "المسلم من سلم المسلمون", text: "المسلم من سلم المسلمون من لسانه ويده.", source: "متفق عليه" },
      { title: "أحب الأعمال إلى الله", text: "أحب الأعمال إلى الله أدومها وإن قل.", source: "متفق عليه" },
      { title: "من سلك طريقاً يلتمس فيه علماً", text: "من سلك طريقاً يلتمس فيه علماً سهل الله له به طريقاً إلى الجنة.", source: "رواه مسلم" },
      { title: "القوي المؤمن", text: "المؤمن القوي خير وأحب إلى الله من المؤمن الضعيف وفي كل خير.", source: "رواه مسلم" }
    ];
    const dayIndex = Math.floor(Date.now() / 86400000);
    const dailySlice = Array.from({ length: 4 }, (_, idx) => safeHadiths[(dayIndex + idx) % safeHadiths.length]);

    return (`
);

// استبدال أي قائمة أحاديث داخل وضع الدين الإسلامي بالقائمة اليومية الآمنة (4 أحاديث تتغير كل يوم)
raw = raw.replace(
  /\(typeof HADITHS_LIST[\s\S]*?visibleHadiths\.map/g,
  "dailySlice.map"
);
raw = raw.replace(/\bvisibleHadiths\.map/g, "dailySlice.map");
[System.IO.File]::WriteAllText((Join-Path $PWD "polish_minister_ready.mjs"), @'
import fs from "node:fs";

const p = "app/page.tsx";
if (!fs.existsSync(p)) {
  throw new Error("app/page.tsx not found");
}

let raw = fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "");

// 1. ضمان أن type الخاص بـ view يشمل القيم الأساسية بدون أي تضارب أنواع
raw = raw.replace(
  /useState<([^>]+)>\("home"\)/,
  (_m, union) => {
    const needed = ['"home"', '"islamic"', '"enjoy"', '"ai"', '"games"'];
    const parts = union
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const item of needed) {
      if (!parts.includes(item)) parts.push(item);
    }
    return `useState<${parts.join(" | ")}>("home")`;
  }
);

// 2. توحيد أي مسارات فرعية للاستماع/الترفيه على view === "enjoy"
raw = raw.replace(/setView\("(?:listen|entertainment|media)"\)/g, 'setView("enjoy")');

// 3. إزالة أي useState مكتوب داخل شرط if (...) لتفادي كسر ترتيب Hooks وقت التشغيل
raw = raw.replace(
  /(if\s*\([^)]+\)\s*\{[\s\S]*?)^\s*const\s+\[[^\]]+\]\s*=\s*useState[^\n]*;\s*\n/gm,
  "$1"
);

// 4. ضمان وجود حالات قسم الذكاء الاصطناعي في أعلى المكون الرئيسي
if (!/\bconst\s+\[\s*aiChatInput\b/.test(raw)) {
  const mainFnMatch = raw.match(/export\s+default\s+function\s+[A-Za-z0-9_]+\s*\([^)]*\)\s*\{/);
  if (mainFnMatch && mainFnMatch.index !== undefined) {
    const pos = mainFnMatch.index + mainFnMatch[0].length;
    const hooksBlock = `
  const [aiChatInput, setAiChatInput] = useState<string>("");
  const [aiChatMessages, setAiChatMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "أهلاً بك في مساعد مِفتاح الذكي. اسأل في المذاكرة، البرمجة، أو الأفكار وسأساعدك فوراً.",
    },
  ]);
`;
    raw = raw.slice(0, pos) + hooksBlock + raw.slice(pos);
  }
}

// 5. ضمان وجود isArabic داخل المكون الرئيسي إذا كانت مستخدمة
const aiHookIdx = raw.indexOf("const [aiChatMessages");
if (aiHookIdx !== -1) {
  const retIdx = raw.indexOf("\n  return (", aiHookIdx);
  if (retIdx !== -1) {
    const scopeBeforeReturn = raw.slice(aiHookIdx, retIdx);
    if (!/\bisArabic\b/.test(scopeBeforeReturn)) {
      raw =
        raw.slice(0, retIdx) +
        '\n  const isArabic = typeof lang === "string" ? lang !== "en" : true;\n' +
        raw.slice(retIdx);
    }
  }
}

// 6. إضافة زرار واضح للذكاء الاصطناعي في الهيدر إن لم يكن موجوداً
if (!raw.includes('data-miftah-ai-nav="1"')) {
  const homeBtnIdx = raw.indexOf('onClick={() => setView("home")}');
  if (homeBtnIdx !== -1) {
    const closeBtnIdx = raw.indexOf("</button>", homeBtnIdx);
    if (closeBtnIdx !== -1) {
      const navBtn = `
              <button
                type="button"
                data-miftah-ai-nav="1"
                onClick={() => setView("ai")}
                className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/30"
              >
                {isArabic ? "🤖 الذكاء الاصطناعي" : "🤖 AI Chat"}
              </button>`;
      raw = raw.slice(0, closeBtnIdx + 9) + navBtn + raw.slice(closeBtnIdx + 9);
    }
  }
}

// 7. تأمين قائمة أحاديث يومية متغيرة محدودة (5 أحاديث تتغير كل يوم) داخل وضع الدين الإسلامي
if (raw.includes('mode === "islamic"') && !raw.includes("ministerDailyHadiths")) {
  raw = raw.replace(
    /if\s*\(\s*mode\s*===\s*"islamic"\s*\)\s*\{/,
    `if (mode === "islamic") {
    const ministerDailyHadiths = [
      { title: "الأعمال بالنيات", text: "إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.", source: "متفق عليه" },
      { title: "فضل تعلم القرآن وتعليمه", text: "خيركم من تعلم القرآن وعلمه.", source: "رواه البخاري" },
      { title: "الكلمة الطيبة", text: "اتقوا النار ولو بشق تمرة، فإن لم تجدوا فبكلمة طيبة.", source: "متفق عليه" },
      { title: "التبسم في وجه الآخرين", text: "تبسمك في وجه أخيك لك صدقة.", source: "رواه الترمذي" },
      { title: "تيسير الأمور", text: "يسروا ولا تعسروا، وبشروا ولا تنفروا.", source: "متفق عليه" },
      { title: "حفظ اللسان واليد", text: "المسلم من سلم المسلمون من لسانه ويده.", source: "متفق عليه" },
      { title: "طلب العلم", text: "من سلك طريقاً يلتمس فيه علماً سهل الله له به طريقاً إلى الجنة.", source: "رواه مسلم" },
      { title: "المداومة على الخير", text: "أحب الأعمال إلى الله أدومها وإن قل.", source: "متفق عليه" }
    ];
    const dayBucket = Math.floor(Date.now() / 86400000);
    const todayHadiths = Array.from({ length: 5 }, (_, idx) => ministerDailyHadiths[(dayBucket + idx) % ministerDailyHadiths.length]);`
  );
  raw = raw.replace(/\bvisibleHadiths\b/g, "todayHadiths");
}

fs.writeFileSync(p, raw, "utf8");
console.log("Applied clean polish for navigation, Islamic daily hadiths, Enjoy route, and AI section.");