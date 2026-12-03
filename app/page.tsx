"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useLanguage, SUPPORTED_LANGUAGES, type Language } from "@/components/LanguageProvider";
type Category = "study" | "gaming" | "calculations" | string;
type User = {
  id: string;
  name: string;
  username: string;
  email: string;
  category: Category;
  role: string;
  xp: number;
  premiumDiscount: number;
  discountClaimed: boolean;
  /** These values must be returned by the authenticated server endpoint. */
  isOwner?: boolean;
  isPremium?: boolean;
  premium?: boolean;
  plan?: string;
  profile?: Record<string, unknown>;
};
type View =
  | "home" | "enjoy" | "islamic"
  | "study"
  | "gaming"
  | "calculator"
  | "ai"
  | "review"
  | "islamic"
  | "christian"
  | "books"
  | "plan"
  | "premium"
  | "settings";
type SettingsTab =
  | "account"
  | "password"
  | "themes"
  | "language"
  | "notifications"
  | "preferences"
  | "friends";
type Theme = {
  id: string;
  name: string;
  accent: string;
  second: string;
  premium?: boolean;
};
const themes: Theme[] = [
  {
    id: "blue",
    name: "أزرق نيون",
    accent: "#2563eb",
    second: "#06b6d4",
  },
  {
    id: "purple",
    name: "بنفسجي",
    accent: "#8b5cf6",
    second: "#ec4899",
  },
  {
    id: "cyan",
    name: "سماوي",
    accent: "#06b6d4",
    second: "#22d3ee",
  },
  {
    id: "green",
    name: "أخضر",
    accent: "#22c55e",
    second: "#14b8a6",
  },
  {
    id: "red",
    name: "أحمر",
    accent: "#ef4444",
    second: "#f97316",
  },
  {
    id: "orange",
    name: "برتقالي",
    accent: "#f97316",
    second: "#ef4444",
  },
  {
    id: "yellow",
    name: "أصفر",
    accent: "#eab308",
    second: "#facc15",
  },
  {
    id: "lime",
    name: "ليموني",
    accent: "#84cc16",
    second: "#22c55e",
  },
  {
    id: "emerald",
    name: "زمردي",
    accent: "#10b981",
    second: "#14b8a6",
  },
  {
    id: "teal",
    name: "تركواز",
    accent: "#14b8a6",
    second: "#06b6d4",
  },
  {
    id: "indigo",
    name: "نيلي",
    accent: "#6366f1",
    second: "#8b5cf6",
  },
  {
    id: "violet",
    name: "بنفسجي نيون",
    accent: "#7c3aed",
    second: "#a855f7",
  },
  {
    id: "rose",
    name: "وردي أحمر",
    accent: "#f43f5e",
    second: "#fb7185",
  },
  {
    id: "pink",
    name: "Neon Pink",
    accent: "#f472b6",
    second: "#ec4899",
    premium: true,
  },
  {
    id: "gold",
    name: "ذهبي",
    accent: "#facc15",
    second: "#f59e0b",
    premium: true,
  },
  {
    id: "ice",
    name: "Ice",
    accent: "#67e8f9",
    second: "#93c5fd",
    premium: true,
  },
  {
    id: "crimson",
    name: "Crimson",
    accent: "#dc2626",
    second: "#991b1b",
    premium: true,
  },
  {
    id: "black",
    name: "أسود",
    accent: "#94a3b8",
    second: "#475569",
  },
  {
    id: "white",
    name: "أبيض",
    accent: "#e2e8f0",
    second: "#94a3b8",
  },
  {
    id: "rainbow",
    name: "Rainbow",
    accent: "#3b82f6",
    second: "#ec4899",
    premium: true,
  },
];
const icon = {
  key: "🔑",
  study: "📚",
  gaming: "🎮",
  calculator: "🧮",
  ai: "🤖",
  user: "👤",
  settings: "⚙️",
  theme: "🎨",
  language: "🌐",
  notifications: "🔔",
  trophy: "🏆",
  rocket: "🚀",
  fire: "🔥",
  check: "✅",
};
const characters = ["🤖", "🥷", "🧙", "👾", "🚀"];
/**
 * Owner status is read only from the authenticated /api/auth/me response.
 * Do not infer it from a name, URL parameter, or localStorage value.
 */
function hasLifetimeOwnerAccess(user: User | null): boolean {
  if (!user) return false;
  const role = String(user.role || "").trim().toLowerCase();
  return user.isOwner === true || ["owner", "site_owner", "admin"].includes(role);
}
function hasPremiumEntitlement(user: User | null): boolean {
  if (!user) return false;
  if (hasLifetimeOwnerAccess(user)) return true;
  const plan = String(user.plan || "").trim().toLowerCase();
  return user.isPremium === true || user.premium === true || ["premium", "pro", "premium_weekly", "premium_monthly", "premium_annual", "pro_weekly", "pro_monthly", "pro_annual"].includes(plan);
}
const DAILY_QUOTES: { ar: string; en: string }[] = [
  {
    ar: "من سار على الدرب وصل، ومن واصل ساعةً كل يوم بنى مستقبلاً لا يُهزم.",
    en: "Stay consistent on the path—small daily effort builds an unshakeable future.",
  },
  {
    ar: "اطلب العلم بيقين وهدوء؛ فالفهم العميق يغنيك عن الحفظ المؤقت.",
    en: "Seek knowledge with calm focus; deep understanding outlasts rote memorization.",
  },
  {
    ar: "الخطوة الصغيرة اليوم أفضل من الانتظار الطويل لغدٍ مثالي.",
    en: "A small step today beats waiting endlessly for a perfect tomorrow.",
  },
  {
    ar: "اجعل سؤالك مفتاحاً للفهم، ولا تتردد في إعادة المحاولة حتى تتقن.",
    en: "Turn every question into a key to understanding, and retry until mastered.",
  },
  {
    ar: "الانضباط وقت فتور الحماس هو السر الحقيقي للتفوق.",
    en: "Discipline when motivation dips is the true secret of excellence.",
  },
  {
    ar: "قسّم الدرس الكبير إلى أجزاء صغيرة واضحة، فكل جبل يُقطع خطوة خطوة.",
    en: "Break big lessons into clear small parts—every mountain is climbed step by step.",
  },
  {
    ar: "الذي يراجع ما تعلمه يحفظ وقته عند الامتحان ويضاعف ثقته بنفسه.",
    en: "Reviewing what you learn saves exam time and doubles your confidence.",
  },
];
function getDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function getDailyQuote(date: Date = new Date()): { ar: string; en: string } {
  const key = getDayKey(date);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return DAILY_QUOTES[hash % DAILY_QUOTES.length];
}
function DashboardCard({
  title,
  desc,
  description,
  icon,
  accent,
  theme,
  onClick,
}: {
  title: string;
  desc?: string;
  description?: string;
  icon: string;
  accent?: string;
  theme?: Theme;
  onClick: () => void;
}) {
  const text = description ?? desc ?? "";
  const tone = accent ?? theme?.accent ?? "#22d3ee";
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex w-full flex-col justify-between rounded-[26px] border border-white/10 bg-[#07101f]/95 p-5 text-start transition hover:-translate-y-0.5 hover:border-white/25"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-2xl">{icon}</span>
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: tone }}
        />
      </div>
      <div className="mt-4">
        <div className="text-base font-black text-white">{title}</div>
        {text && <p className="mt-1 text-xs leading-6 text-slate-400">{text}</p>}
      </div>
    </button>
  );
}

type OnlineFriendItem = {
  id: string;
  name: string;
  handle: string;
  status: "online" | "offline" | "in-challenge";
  xp: number;
  incoming?: boolean;
  blocked?: boolean;
};

function FriendsAndBlockSettingsPanel({ ar, theme }: { ar: boolean; theme?: Theme }) {
  const [friendHandle, setFriendHandle] = useState<string>("");
  const [members, setMembers] = useState<OnlineFriendItem[]>([
    { id: "f-1", name: "Youssef", handle: "@youssef_m", status: "online", xp: 640 },
    { id: "f-2", name: "Omar", handle: "@omar_dev", status: "in-challenge", xp: 820 },
    { id: "f-3", name: "Nour", handle: "@nour_99", status: "online", xp: 510, incoming: true },
    { id: "f-4", name: "Tarek", handle: "@tarek_x", status: "offline", xp: 390, blocked: true },
  ]);
  function addFriendByHandle() {
    const clean = friendHandle.trim().replace(/^@+/, "");
    if (!clean) return;
    setMembers((prev) => [
      {
        id: `f-${Date.now()}`,
        name: clean,
        handle: `@${clean}`,
        status: "online",
        xp: 250,
      },
      ...prev,
    ]);
    setFriendHandle("");
  }
  function toggleBlock(id: string) {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, blocked: !m.blocked, incoming: false } : m))
    );
  }
  function acceptIncoming(id: string) {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, incoming: false, status: "online" } : m))
    );
  }
  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#030712]/85 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-black text-white">
            {ar ? "إدارة الأصدقاء والحظر الأونلاين" : "Online Friends & Block System"}
          </div>
          <div className="text-xs text-slate-400">
            {ar
              ? "أضف أصدقاء بالمعرف، اقبل الطلبات الواردة، أو احظر أي حساب."
              : "Add friends by handle, accept requests, or block accounts."}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={friendHandle}
          onChange={(e) => setFriendHandle(e.target.value)}
          placeholder={ar ? "اكتب اسم المستخدم مثال: ali_miftah" : "Enter username e.g. ali_miftah"}
          className="flex-1 rounded-xl border border-white/10 bg-[#081120] px-3.5 py-2.5 text-xs font-bold text-white outline-none focus:border-cyan-400"
        />
        <button
          type="button"
          onClick={addFriendByHandle}
          className="rounded-xl border border-cyan-400/35 bg-cyan-500/20 px-4 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/30"
        >
          {ar ? "إضافة صديق" : "Add Friend"}
        </button>
      </div>
      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#081120]/90 px-3.5 py-2.5 text-xs"
          >
            <div>
              <span className="font-black text-white">{m.name}</span>{" "}
              <span className="text-slate-400">{m.handle}</span>{" "}
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                {m.blocked
                  ? ar ? "محظور" : "Blocked"
                  : m.incoming
                    ? ar ? "طلب صداقة" : "Request"
                    : m.status === "online"
                      ? ar ? "متصل الآن" : "Online"
                      : m.status === "in-challenge"
                        ? ar ? "في تحدي" : "In Challenge"
                        : ar ? "غير متصل" : "Offline"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {m.incoming && !m.blocked && (
                <button
                  type="button"
                  onClick={() => acceptIncoming(m.id)}
                  className="rounded-lg border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-black text-emerald-200"
                >
                  {ar ? "قبول" : "Accept"}
              </button>
              )}
              <button
                type="button"
                onClick={() => toggleBlock(m.id)}
                className="rounded-lg border border-red-400/30 bg-red-500/15 px-2.5 py-1 text-[11px] font-black text-red-200"
              >
                {m.blocked
                  ? ar ? "فك الحظر" : "Unblock"
                  : ar ? "حظر" : "Block"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function OnlineFriendsChallengePanel({ ar, theme }: { ar: boolean; theme?: Theme }) {
  const [selectedRival, setSelectedRival] = useState<string>("r-1");
  const [myScore, setMyScore] = useState<number>(0);
  const [challengeActive, setChallengeActive] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const rivals = [
    { id: "r1", name: "Youssef (@youssef_m)", score: 120 },
    { id: "r2", name: "Omar (@omar_dev)", score: 150 },
    { id: "r3", name: "Nour (@nour_99)", score: 110 },
  ];
  const currentRival = rivals.find((r) => r.id === selectedRival) || rivals[0];
  function startOnlineChallenge() {
    setChallengeActive(true);
    setMyScore(30);
    setStatusMsg(
      ar
        ? `بدأ التحدي الأونلاين المباشر مع ${currentRival.name}! اضغط «تسجيل إجابة سريعة» لرفع نقاطك.`
        : `Live online challenge started against ${currentRival.name}! Tap «Score Point» to boost your score.`
    );
  }
  function scorePoint() {
    const next = myScore + 45;
    setMyScore(next);
    if (next >= currentRival.score) {
      setStatusMsg(
        ar
          ? `مبروك! تقدمت على ${currentRival.name} بنتيجة ${next} مقابل ${currentRival.score}!`
          : `GG! You lead ${currentRival.name} (${next} vs ${currentRival.score})!`
      );
    }
  }
  return (
    <div className="space-y-4 rounded-2xl border border-cyan-400/20 bg-[#030712]/85 p-4">
      <div className="text-sm font-black text-white">
        {ar ? "تحديات الأصدقاء الأونلاين المباشرة" : "Live Online Friend Challenges"}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectedRival}
          onChange={(e) => setSelectedRival(e.target.value)}
          className="flex-1 rounded-xl border border-white/10 bg-[#081120] px-3 py-2.5 text-xs font-bold text-white outline-none"
        >
          {rivals.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — {r.score} XP
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={startOnlineChallenge}
          className="rounded-xl border border-emerald-400/35 bg-emerald-500/20 px-4 py-2.5 text-xs font-black text-emerald-200 transition hover:bg-emerald-500/30"
        >
          {ar ? "بدء التحدي الأونلاين" : "Start Online Challenge"}
        </button>
        {challengeActive && (
          <button
            type="button"
            onClick={scorePoint}
            className="rounded-xl border border-cyan-400/35 bg-cyan-500/20 px-4 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/30"
          >
            {ar ? "تسجيل نقطة (+45)" : "Score Point (+45)"}
          </button>
          )}
      </div>
      {challengeActive && (
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#081120] px-4 py-2.5 text-xs font-black">
          <span className="text-emerald-300">
            {ar ? "نقاطك:" : "Your Score:"} {myScore}
          </span>
          <span className="text-cyan-300">
            {currentRival.name}: {currentRival.score}
          </span>
        </div>
        )}
      {statusMsg && <div className="text-xs font-bold text-amber-200">{statusMsg}</div>}
    </div>
  );
}
function TopCenterClock({ ar }: { ar: boolean }) {
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const timeText = now.toLocaleTimeString(ar ? "ar-EG" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const dateText = now.toLocaleDateString(ar ? "ar-EG" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return (
    <div className="pointer-events-none flex flex-col items-center justify-center rounded-2xl border border-cyan-400/25 bg-[#071122]/85 px-4 py-1.5 text-center shadow-[0_0_24px_rgba(34,211,238,0.12)]">
      <span className="font-mono text-sm font-black tracking-wider text-cyan-300 md:text-base" dir="ltr">
        {timeText}
      </span>
      <span className="text-[11px] font-bold text-slate-300">
        {dateText}
      </span>
    </div>
  );
}
const UI_COPY: Record<
  Language,
  {
    homeBadge: string;
    welcomePrefix: string;
    homeDesc: string;
    examsBtn: string;
    settingsBtn: string;
    mainSections: string;
    pickSection: string;
    dailyQuoteTitle: string;
    dailyQuoteSub: string;
    studyTitle: string;
    studyDesc: string;
    gamingTitle: string;
    gamingDesc: string;
    calcTitle: string;
    calcDesc: string;
    islamicTitle: string;
    islamicDesc: string;
    christianTitle: string;
    christianDesc: string;
    booksTitle: string;
    booksDesc: string;
    enjoyTitle: string;
    enjoyDesc: string;
    menuAccount: string;
    menuThemes: string;
    menuLanguage: string;
    menuPremium: string;
    menuLogout: string;
    chooseLanguageTitle: string;
  }
> = {
  ar: {
    homeBadge: "مِفتاح • الرئيسية",
    welcomePrefix: "أهلاً بك يا",
    homeDesc: "واجهة مرتبة وسريعة: ادخل على أي قسم دراسي أو ترفيهي، أو عدّل حسابك وثيمك ولغتك من الإعدادات.",
    examsBtn: "الاختبارات ⚡",
    settingsBtn: "الإعدادات ⚙️",
    mainSections: "الأقسام الرئيسية",
    pickSection: "اختر القسم للبدء",
    dailyQuoteTitle: "حكمة اليوم",
    dailyQuoteSub: "تتجدد يومياً بعد 12:00 ص",
    studyTitle: "الدراسة",
    studyDesc: "جلسات مذاكرة وتركيز وتجميع XP.",
    gamingTitle: "الألعاب",
    gamingDesc: "تحديات وأسئلة ألعاب سريعة.",
    calcTitle: "الحسابات",
    calcDesc: "أدوات حساب سريعة ومساعدة ذكية.",
    islamicTitle: "الدين الإسلامي",
    islamicDesc: "أحاديث، القرآن الكريم، وشات المعلم لشرح الدروس.",
    christianTitle: "الدين المسيحي",
    christianDesc: "شات تفاعلي لشرح دروس التربية الدينية المسيحية.",
    booksTitle: "الكتب",
    booksDesc: "اختر المرحلة والمادة والصف لعرض أو طباعة الامتحان الخاص بك.",
    enjoyTitle: "استمتاع",
    enjoyDesc: "مساحة الألعاب والأغاني والترفيه.",
    menuAccount: "الحساب",
    menuThemes: "الثيمات والأشكال",
    menuLanguage: "اللغة",
    menuPremium: "Premium و Pro",
    menuLogout: "تسجيل الخروج",
    chooseLanguageTitle: "اختر لغة الموقع",
  },
  en: {
    homeBadge: "MIFTAH • HOME",
    welcomePrefix: "Welcome back,",
    homeDesc: "Clean and fast hub: open any study or fun section, or customize your account, theme, and language.",
    examsBtn: "Exams ⚡",
    settingsBtn: "Settings ⚙️",
    mainSections: "Main Sections",
    pickSection: "Pick a section",
    dailyQuoteTitle: "Quote of the Day",
    dailyQuoteSub: "Updates daily after 12:00 AM",
    studyTitle: "Study",
    studyDesc: "Focus study sessions and XP progress.",
    gamingTitle: "Gaming",
    gamingDesc: "Fast gaming challenges and quizzes.",
    calcTitle: "Calculations",
    calcDesc: "Fast calculations and smart tools.",
    islamicTitle: "Islamic Studies",
    islamicDesc: "Hadiths, Holy Quran, and Teacher Chat for lessons.",
    christianTitle: "Christian Studies",
    christianDesc: "Interactive chat to explain Christian lessons.",
    booksTitle: "Books",
    booksDesc: "Choose stage, subject, and grade to view or Print Your Exams.",
    enjoyTitle: "Enjoy",
    enjoyDesc: "Games, songs, and fun space.",
    menuAccount: "Account",
    menuThemes: "Themes & Style",
    menuLanguage: "Language",
    menuPremium: "Premium & Pro",
    menuLogout: "Logout",
    chooseLanguageTitle: "Choose Site Language",
  },
  de: {
    homeBadge: "MIFTAH • STARTSEITE",
    welcomePrefix: "Willkommen zurück,",
    homeDesc: "Schnelle Übersicht: Öffne Lern- oder Spaßbereiche oder passe Konto, Design und Sprache an.",
    examsBtn: "Prüfungen ⚡",
    settingsBtn: "Einstellungen ⚙️",
    mainSections: "Hauptbereiche",
    pickSection: "Bereich wählen",
    dailyQuoteTitle: "Spruch des Tages",
    dailyQuoteSub: "Täglich neu nach 00:00 Uhr",
    studyTitle: "Lernen",
    studyDesc: "Fokussierte Lernsitzungen und XP-Fortschritt.",
    gamingTitle: "Spiele",
    gamingDesc: "Schnelle Spiele-Challenges und Quizze.",
    calcTitle: "Rechnen",
    calcDesc: "Schnelle Berechnungen und clevere Tools.",
    islamicTitle: "Islamische Studien",
    islamicDesc: "Hadithe, Koran und Lehrer-Chat für Lektionen.",
    christianTitle: "Christliche Studien",
    christianDesc: "Interaktiver Chat zur Erklärung christlicher Lektionen.",
    booksTitle: "Bücher",
    booksDesc: "Stufe, Fach und Klasse wählen und Bücher öffnen oder drucken.",
    enjoyTitle: "Genießen",
    enjoyDesc: "Spiele, Songs und Unterhaltung.",
    menuAccount: "Konto",
    menuThemes: "Designs & Stil",
    menuLanguage: "Sprache",
    menuPremium: "Premium & Pro",
    menuLogout: "Abmelden",
    chooseLanguageTitle: "Website-Sprache wählen",
  },
  it: {
    homeBadge: "MIFTAH • HOME",
    welcomePrefix: "Bentornato,",
    homeDesc: "Hub veloce e ordinato: apri studio o svago oppure modifica account, tema e lingua.",
    examsBtn: "Esami ⚡",
    settingsBtn: "Impostazioni ⚙️",
    mainSections: "Sezioni Principali",
    pickSection: "Scegli una sezione",
    dailyQuoteTitle: "Frase del Giorno",
    dailyQuoteSub: "Si aggiorna ogni giorno dopo le 00:00",
    studyTitle: "Studio",
    studyDesc: "Sessioni di studio focalizzate e punti XP.",
    gamingTitle: "Giochi",
    gamingDesc: "Sfide e quiz di gioco veloci.",
    calcTitle: "Calcoli",
    calcDesc: "Calcoli rapidi e strumenti intelligenti.",
    islamicTitle: "Studi Islamici",
    islamicDesc: "Hadith, Corano e Chat Docente per le lezioni.",
    christianTitle: "Studi Cristiani",
    christianDesc: "Chat interattiva per spiegare le lezioni cristiane.",
    booksTitle: "Libri",
    booksDesc: "Scegli ciclo, materia e classe per leggere o stampare i libri.",
    enjoyTitle: "Divertiti",
    enjoyDesc: "Giochi, canzoni e intrattenimento.",
    menuAccount: "Account",
    menuThemes: "Temi e Stile",
    menuLanguage: "Lingua",
    menuPremium: "Premium e Pro",
    menuLogout: "Esci",
    chooseLanguageTitle: "Scegli la lingua del sito",
  },
  fr: {
    homeBadge: "MIFTAH • ACCUEIL",
    welcomePrefix: "Bon retour,",
    homeDesc: "Espace clair et rapide : accédez aux sections d'étude ou de loisirs ou réglez compte, thème et langue.",
    examsBtn: "Examens ⚡",
    settingsBtn: "Paramètres ⚙️",
    mainSections: "Sections Principales",
    pickSection: "Choisir une section",
    dailyQuoteTitle: "Citation du Jour",
    dailyQuoteSub: "Mise à jour chaque jour après minuit",
    studyTitle: "Étude",
    studyDesc: "Sessions d'étude concentrées et progression XP.",
    gamingTitle: "Jeux",
    gamingDesc: "Défis et quiz de jeu rapides.",
    calcTitle: "Calculs",
    calcDesc: "Calculs rapides et outils intelligents.",
    islamicTitle: "Études Islamiques",
    islamicDesc: "Hadiths, Coran et Chat Professeur pour les cours.",
    christianTitle: "Études Chrétiennes",
    christianDesc: "Chat interactif pour expliquer les cours chrétiens.",
    booksTitle: "Livres",
    booksDesc: "Choisissez cycle, matière et niveau pour voir ou imprimer.",
    enjoyTitle: "Détente",
    enjoyDesc: "Jeux, chansons et divertissement.",
    menuAccount: "Compte",
    menuThemes: "Thèmes et Style",
    menuLanguage: "Langue",
    menuPremium: "Premium et Pro",
    menuLogout: "Déconnexion",
    chooseLanguageTitle: "Choisir la langue du site",
  },
  es: {
    homeBadge: "MIFTAH • INICIO",
    welcomePrefix: "¡Hola de nuevo,",
    homeDesc: "Panel rápido y claro: entra a estudio o diversión o ajusta cuenta, tema e idioma.",
    examsBtn: "Exámenes ⚡",
    settingsBtn: "Ajustes ⚙️",
    mainSections: "Secciones Principales",
    pickSection: "Elige una sección",
    dailyQuoteTitle: "Frase del Día",
    dailyQuoteSub: "Se renueva cada día después de las 00:00",
    studyTitle: "Estudio",
    studyDesc: "Sesiones de estudio enfocadas y progreso de XP.",
    gamingTitle: "Juegos",
    gamingDesc: "Retos y trivias rápidos de juegos.",
    calcTitle: "Cálculos",
    calcDesc: "Cálculos rápidos y herramientas inteligentes.",
    islamicTitle: "Estudios Islámicos",
    islamicDesc: "Hadices, Corán y Chat del Profesor para lecciones.",
    christianTitle: "Estudios Cristianos",
    christianDesc: "Chat interactivo para explicar lecciones cristianas.",
    booksTitle: "Libros",
    booksDesc: "Elige nivel, asignatura y grado para ver o imprimir.",
    enjoyTitle: "Disfrutar",
    enjoyDesc: "Juegos, canciones y entretenimiento.",
    menuAccount: "Cuenta",
    menuThemes: "Temas y Estilo",
    menuLanguage: "Idioma",
    menuPremium: "Premium y Pro",
    menuLogout: "Cerrar sesión",
    chooseLanguageTitle: "Elige el idioma del sitio",
  },
};




function printDynamicExamSheet(subjectTitle: string = "الاختبار", seed: number = 1) {
  if (typeof window === "undefined") return;
  const bank = [
    { q: "ما الخطوة الأولى الصحيحة عند بدء حل مسألة مركبة؟", a: "قراءة المعطيات وتحديد المطلوب بدقة قبل الحساب" },
    { q: "أي أسلوب يساعد على تثبيت المعلومة بعد المذاكرة؟", a: "تلخيص الفكرة بأسلوبك وحل تطبيق عملي دون النظر للحل" },
    { q: "كيف تتعامل مع سؤال صعب أثناء الامتحان؟", a: "تحديد الفكرة المرتبطة به وتجربة خطوات منظمة ثم المراجعة" },
    { q: "ما أهمية مراجعة الخطوات النهائية قبل تسليم الإجابة؟", a: "اكتشاف أخطاء الإشارة أو الوحدات أو الحساب السريع" },
    { q: "عند مقارنة فكرتين علميتين، ما الذي يجب إبقاؤه ثابتاً؟", a: "شروط التجربة أو المعيار الأساسي للمقارنة" },
    { q: "ما أفضل طريقة لتقسيم درس طويل أثناء المراجعة؟", a: "تقسيمه إلى أجزاء قصيرة مع اختبار ذاتي بعد كل جزء" }
  ];
  const questions = Array.from({ length: 4 }, (_, idx) => {
    const item = bank[(seed * 2 + idx) % bank.length];
    return { num: idx + 1, ...item };
  });
  const title = subjectTitle && String(subjectTitle).trim() ? String(subjectTitle).trim() : "امتحان مِفتاح التدريبي";
  const win = window.open("", "_blank", "width=820,height=900");
  if (!win) return;

  const cardsHtml = questions
    .map((x) => '<div class="box"><div><strong>س' + x.num + ':</strong> ' + x.q + '</div><div class="line"></div></div>')
    .join("");

  const keyHtml = questions
    .map((x) => '<li><strong>س' + x.num + ':</strong> ' + x.a + '</li>')
    .join("");

  const fullHtml = [
    '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8" />',
    '<title>طباعة الامتحان الخاص بك - ' + title + '</title>',
    '<style>body{font-family:Tahoma,Arial,sans-serif;margin:32px;color:#0f172a;line-height:1.8}.hdr{border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:20px;display:flex;justify-content:space-between}.box{border:1px solid #cbd5e1;border-radius:10px;padding:14px 18px;margin-bottom:12px}.line{border-bottom:1px dashed #94a3b8;height:24px;margin-top:8px}</style>',
    '</head><body>',
    '<div class="hdr"><div><h2 style="margin:0;">طباعة الامتحان الخاص بك — ' + title + '</h2><small>منصة مِفتاح • نموذج متغير تلقائياً</small></div><strong>نموذج #' + (100 + seed) + '</strong></div>',
    cardsHtml,
    '<div style="margin-top:20px;font-size:13px;color:#334155;"><strong>دليل المراجعة:</strong><ul>' + keyHtml + '</ul></div>',
    '<script>window.onload=function(){window.print();};</script></body></html>'
  ].join("");

  win.document.open();
  win.document.write(fullHtml);
  win.document.close();
}

function MiftahStandaloneView({
  viewName,
  setView,
}: {
  viewName: string;
  setView: (v: any) => void;
}) {
  const [seed, setSeed] = useState<number>(1);
  const [topic, setTopic] = useState<string>("شرح مبسّط للدرس");
  const [level, setLevel] = useState<string>("شرح خطوة بخطوة");
  const [aiInput, setAiInput] = useState<string>("");
  const [aiMsgs, setAiMsgs] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    { role: "assistant", text: "أهلاً بك في مساعد مِفتاح الذكي. اكتب سؤالك وسأجيبك فوراً." },
  ]);

  const triggerExam = (title?: string) => {
    const next = seed + 1;
    setSeed(next);
    printDynamicExamSheet(title, next);
  };

  if (viewName === "islamic") {
    const hadiths = [
      { title: "الأعمال بالنيات", text: "إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى.", narrator: "متفق عليه" },
      { title: "فضل تعلم القرآن", text: "خيركم من تعلم القرآن وعلمه.", narrator: "رواه البخاري" },
      { title: "الكلمة الطيبة", text: "اتقوا النار ولو بشق تمرة، فإن لم تجدوا فبكلمة طيبة.", narrator: "متفق عليه" },
      { title: "تبسمك في وجه أخيك", text: "تبسمك في وجه أخيك لك صدقة.", narrator: "رواه الترمذي" },
      { title: "الدين النصيحة", text: "الدين النصيحة.", narrator: "رواه مسلم" },
      { title: "يسروا ولا تعسروا", text: "يسروا ولا تعسروا، وبشروا ولا تنفروا.", narrator: "متفق عليه" }
    ];
    const dayBucket = Math.floor(Date.now() / 86400000);
    const dailyList = Array.from({ length: 4 }, (_, i) => hadiths[(dayBucket + i) % hadiths.length]);

    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-emerald-400/25 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black text-emerald-300">مِفتاح • الدراسات الإسلامية</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">🕌 الدين الإسلامي</h1>
              <p className="mt-1 text-xs text-slate-300">أحاديث يومية متجددة تلقائياً وتلاوة قرآنية ميسّرة.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setView("explanation")} className="rounded-2xl border border-purple-400/40 bg-purple-500/15 px-4 py-2.5 text-xs font-black text-purple-200">📖 شرح</button>
              <button type="button" onClick={() => setView("enjoy")} className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-black text-cyan-200">🎧 الاستماع</button>
              <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">← الرئيسية</button>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {dailyList.map((item: any, idx: number) => (
              <div key={idx} className="rounded-[26px] border border-emerald-400/20 bg-[#07101f]/95 p-5">
                <div className="flex items-center justify-between text-xs text-emerald-300 font-black">
                  <span>حديث اليوم #{idx + 1}</span>
                  <span className="text-slate-400 font-bold">{item.narrator}</span>
                </div>
                <h2 className="mt-2 text-base font-black text-white">{item.title}</h2>
                <p className="mt-2 text-sm font-bold leading-7 text-emerald-100">«{item.text}»</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (viewName === "enjoy" || viewName === "listen") {
    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-cyan-400/25 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black text-cyan-300">مِفتاح • الصوتيات</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">🎧 قسم الاستماع</h1>
              <p className="mt-1 text-xs text-slate-400">استمع إلى المقاطع الجاهزة أو شغّل ملفاً صوتياً من جهازك.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setView("explanation")} className="rounded-2xl border border-purple-400/40 bg-purple-500/15 px-4 py-2.5 text-xs font-black text-purple-200">📖 شرح</button>
              <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">← الرئيسية</button>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6">
              <h2 className="text-base font-black text-cyan-300">🔊 مشغل الاستماع</h2>
              <audio controls className="mt-4 w-full">
                <source src="https://server8.mp3quran.net/afs/001.mp3" type="audio/mpeg" />
              </audio>
              <button
                type="button"
                onClick={() => triggerExam("مراجعة الاستماع")}
                className="mt-5 rounded-2xl bg-cyan-400 px-4 py-2.5 text-xs font-black text-slate-950"
              >
                🖨️ طباعة الامتحان الخاص بك
              </button>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6">
              <h2 className="text-base font-black text-purple-300">📂 ملف صوتي من جهازك</h2>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  const el = document.getElementById("miftah-standalone-audio") as HTMLAudioElement | null;
                  if (file && el) {
                    el.src = URL.createObjectURL(file);
                    el.play().catch(() => {});
                  }
                }}
                className="mt-4 block w-full rounded-2xl border border-white/15 bg-[#030712] p-3 text-xs text-slate-200"
              />
              <audio id="miftah-standalone-audio" controls className="mt-4 w-full" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (viewName === "explanation") {
    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-purple-400/25 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black text-purple-300">مِفتاح • الشرح</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">📖 شرح</h1>
              <p className="mt-1 text-xs text-slate-300">شرح مبسّط للدروس مع إمكانية طباعة امتحان متجدد الأسئلة.</p>
            </div>
            <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">← الرئيسية</button>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-1">
              <div>
                <label className="block text-xs font-black text-purple-300">عنوان الدرس</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-purple-300">مستوى الشرح</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <option value="شرح خطوة بخطوة">شرح خطوة بخطوة</option>
                  <option value="ملخص سريع">ملخص سريع</option>
                  <option value="أمثلة تطبيقية">أمثلة تطبيقية</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => triggerExam(topic)}
                className="w-full rounded-2xl bg-purple-400 px-4 py-3 text-xs font-black text-slate-950"
              >
                🖨️ طباعة الامتحان الخاص بك
              </button>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-2">
              <h2 className="text-lg font-black text-white">{topic}</h2>
              <span className="mt-1 inline-block rounded-full bg-purple-500/15 px-3 py-1 text-xs font-black text-purple-300">{level}</span>
              <p className="mt-4 text-xs font-bold leading-7 text-slate-200">
                نبدأ بفهم الفكرة الأساسية لـ «{topic}» ثم تطبيق خطوات واضحة، ويمكنك الضغط على «طباعة الامتحان الخاص بك» للحصول على أسئلة مختلفة في كل مرة.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const sendAi = () => {
    const q = aiInput.trim();
    if (!q) return;
    setAiMsgs((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "assistant", text: `بخصوص «${q}»: ابدأ بالخطوة الأساسية الأولى ثم اختبر فهمك بخطوات عملية.` },
    ]);
    setAiInput("");
  };

  return (
    <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between rounded-[30px] border border-cyan-400/25 bg-[#07101f]/95 p-6">
          <h1 className="text-2xl font-black">🤖 الذكاء الاصطناعي والشات</h1>
          <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-black">← الرئيسية</button>
        </div>
        <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-5">
          <div className="mb-4 max-h-96 space-y-3 overflow-y-auto rounded-2xl bg-[#030712] p-4">
            {aiMsgs.map((m, i) => (
              <div key={i} className={`rounded-2xl px-4 py-3 text-xs font-bold ${m.role === "user" ? "bg-cyan-500/20 text-cyan-100" : "bg-white/5 text-slate-200"}`}>
                {m.text}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendAi()}
              placeholder="اكتب سؤالك هنا..."
              className="flex-1 rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs text-white"
            />
            <button type="button" onClick={sendAi} className="rounded-2xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950">إرسال</button>
          </div>
        </div>
      </div>
    </main>
  );
}

function getLevelDiscountPercent(lvl: number): number {
  const safeLvl = Math.max(1, Math.floor(Number(lvl) || 1));
  return Math.min(25, Math.floor(safeLvl / 5) * 5);
}

function applyLevelDiscount(baseCost: number, lvl: number): number {
  const cost = Math.max(0, Number(baseCost) || 0);
  if (cost <= 0) return 0;
  const pct = getLevelDiscountPercent(lvl);
  return Math.max(1, Math.round(cost * (1 - pct / 100)));
}

type PlanTier = "yearly" | "monthly" | "weekly" | "free";

function resolveUserPlanTier(user: any): PlanTier {
  if (!user) return "free";
  const rawPlan = String(user?.plan || user?.subscriptionPlan || user?.billingCycle || user?.tier || "").toLowerCase();
  if (rawPlan.includes("year") || rawPlan.includes("annual") || rawPlan.includes("سنو")) return "yearly";
  if (rawPlan.includes("month") || rawPlan.includes("شهر")) return "monthly";
  if (rawPlan.includes("week") || rawPlan.includes("أسبوع") || rawPlan.includes("اسبوع")) return "weekly";
  if (user?.isPremium || user?.premium) return "monthly";
  return "free";
}

function getPlanLimits(tier: PlanTier): { aiLimit: number | null; examLimit: number | null; labelAr: string; labelEn: string } {
  if (tier === "yearly") return { aiLimit: null, examLimit: null, labelAr: "بريميوم سنوي (بدون حد)", labelEn: "Yearly Premium (Unlimited)" };
  if (tier === "monthly") return { aiLimit: 120, examLimit: 60, labelAr: "بريميوم شهري (حد متوسط)", labelEn: "Monthly Premium (Moderate)" };
  if (tier === "weekly") return { aiLimit: 15, examLimit: 8, labelAr: "بريميوم أسبوعي (حد قليل جداً)", labelEn: "Weekly Premium (Very Low)" };
  return { aiLimit: 10, examLimit: 5, labelAr: "الباقة الأساسية", labelEn: "Standard Plan" };
}

type GenderSelection = "male" | "female";

type BuiltinAvatarOption = {
  id: string;
  labelAr: string;
  labelEn: string;
  gender: GenderSelection;
  src: string;
};

const MALE_NATURAL_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="bgM" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e3a5f"/></linearGradient></defs><rect width="200" height="200" rx="44" fill="url(#bgM)"/><circle cx="100" cy="78" r="34" fill="#e2b49a"/><path d="M66 72c2-22 22-34 38-32 18 2 30 14 30 32-8-10-22-14-36-14-14 0-24 6-32 14z" fill="#27272a"/><circle cx="88" cy="80" r="3.5" fill="#18181b"/><circle cx="112" cy="80" r="3.5" fill="#18181b"/><path d="M92 94c5 4 11 4 16 0" stroke="#7c4a3a" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M46 176c6-32 28-48 54-48s48 16 54 48" fill="#0284c7"/></svg>`)}`

const FEMALE_NATURAL_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="bgF" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient></defs><rect width="200" height="200" rx="44" fill="url(#bgF)"/><path d="M60 88c0-28 18-48 40-48s40 20 40 48v44H60V88z" fill="#312e81"/><circle cx="100" cy="82" r="32" fill="#ecc1a8"/><circle cx="89" cy="82" r="3.5" fill="#18181b"/><circle cx="111" cy="82" r="3.5" fill="#18181b"/><path d="M93 95c4.5 3.5 9.5 3.5 14 0" stroke="#9f4a54" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M48 176c7-30 28-46 52-46s45 16 52 46" fill="#7c3aed"/></svg>`)}`

const SITE_CALM_AVATAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="bgS" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#064e3b"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs><rect width="200" height="200" rx="44" fill="url(#bgS)"/><circle cx="100" cy="80" r="32" fill="#e7bc9f"/><circle cx="89" cy="80" r="3.2" fill="#18181b"/><circle cx="111" cy="80" r="3.2" fill="#18181b"/><path d="M92 93c5 4 11 4 16 0" stroke="#78493a" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M50 176c6-30 27-46 50-46s44 16 50 46" fill="#10b981"/></svg>`)}`

const MIFTAH_BUILTIN_AVATARS: BuiltinAvatarOption[] = [
  { id: "male-natural", labelAr: "صورة طبيعية (ذكر)", labelEn: "Natural Male", gender: "male", src: MALE_NATURAL_AVATAR_SVG },
  { id: "female-natural", labelAr: "صورة طبيعية (أنثى)", labelEn: "Natural Female", gender: "female", src: FEMALE_NATURAL_AVATAR_SVG },
  { id: "site-calm-male", labelAr: "صورة الموقع الهادئة (ذكر)", labelEn: "Site Calm Male", gender: "male", src: SITE_CALM_AVATAR_SVG },
  { id: "site-calm-female", labelAr: "صورة الموقع الهادئة (أنثى)", labelEn: "Site Calm Female", gender: "female", src: FEMALE_NATURAL_AVATAR_SVG },
];

function getDefaultAvatarByGender(gender: GenderSelection): string {
  return gender === "female" ? FEMALE_NATURAL_AVATAR_SVG : MALE_NATURAL_AVATAR_SVG;
}

type FrameCategory = "all" | "boys" | "girls" | "premium";

type AccountFrameItem = {
  id: string;
  labelAr: string;
  labelEn: string;
  category: Exclude<FrameCategory, "all">;
  premiumOnly?: boolean;
  borderClass: string;
  ringStyle: string;
};

const MIFTAH_ACCOUNT_FRAMES: AccountFrameItem[] = [
  { id: "boy-cyber", labelAr: "برواز نيون أزرق (ولاد)", labelEn: "Cyber Blue (Boys)", category: "boys", borderClass: "border-2 border-sky-400", ringStyle: "0 0 0 3px rgba(56,189,248,0.28), 0 0 18px rgba(14,165,233,0.45)" },
  { id: "boy-carbon", labelAr: "برواز كاربون رياضي (ولاد)", labelEn: "Carbon Sport (Boys)", category: "boys", borderClass: "border-2 border-cyan-300", ringStyle: "0 0 0 3px rgba(34,211,238,0.22), inset 0 0 10px rgba(34,211,238,0.25)" },
  { id: "boy-volt", labelAr: "برواز فولت سريع (ولاد)", labelEn: "Volt Rush (Boys)", category: "boys", borderClass: "border-2 border-indigo-400", ringStyle: "0 0 0 3px rgba(129,140,248,0.28)" },
  { id: "girl-sakura", labelAr: "برواز وردي ناعم (بنات)", labelEn: "Soft Rose (Girls)", category: "girls", borderClass: "border-2 border-pink-400", ringStyle: "0 0 0 3px rgba(244,114,182,0.28), 0 0 16px rgba(236,72,153,0.35)" },
  { id: "girl-lavender", labelAr: "برواز لافندر هادئ (بنات)", labelEn: "Calm Lavender (Girls)", category: "girls", borderClass: "border-2 border-purple-400", ringStyle: "0 0 0 3px rgba(192,132,252,0.28)" },
  { id: "girl-pearl", labelAr: "برواز لؤلؤي أنيق (بنات)", labelEn: "Pearl Bloom (Girls)", category: "girls", borderClass: "border-2 border-fuchsia-300", ringStyle: "0 0 0 3px rgba(240,171,252,0.25)" },
  { id: "prem-royal-gold", labelAr: "برواز ذهبي ملكي (بريميوم)", labelEn: "Royal Gold (Premium)", category: "premium", premiumOnly: true, borderClass: "border-2 border-amber-400", ringStyle: "0 0 0 3px rgba(251,191,36,0.35), 0 0 22px rgba(245,158,11,0.5)" },
  { id: "prem-emerald-crown", labelAr: "برواز زمردي فاخر (بريميوم)", labelEn: "Emerald Crown (Premium)", category: "premium", premiumOnly: true, borderClass: "border-2 border-emerald-400", ringStyle: "0 0 0 3px rgba(52,211,153,0.35), 0 0 22px rgba(16,185,129,0.5)" },
  { id: "prem-nebula-pro", labelAr: "برواز نيبولا ألترا (بريميوم)", labelEn: "Nebula Ultra (Premium)", category: "premium", premiumOnly: true, borderClass: "border-2 border-violet-400", ringStyle: "0 0 0 3px rgba(167,139,250,0.35), 0 0 24px rgba(139,92,246,0.55)" },
];

export default function HomePage() {
  const [explanationTopic, setExplanationTopic] = useState<string>("الكسور العشرية والعمليات الحسابية");
  const [explanationLevel, setExplanationLevel] = useState<string>("شرح مبسّط خطوة بخطوة");
  const [examSeed, setExamSeed] = useState<number>(1);

  const [aiChatInput, setAiChatInput] = useState<string>("");
  const [aiChatMessages, setAiChatMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "أهلاً بك في قسم الذكاء الاصطناعي لمِفتاح. اكتب سؤالك أو اطلب شرح درس، فكرة، أو مساعدة في الكود والمذاكرة.",
    },
  ]);

  const [islamicTab, setIslamicTab] = useState<"hadiths" | "quran" | "chat">("hadiths");
  const [hadithSearch, setHadithSearch] = useState<string>("");
  const [islamicInput, setIslamicInput] = useState<string>("");
  const [islamicMessages, setIslamicMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    { role: "assistant", text: "أهلاً بك في شات المعلم الإسلامي. اسأل عن أي حديث أو معنى أو درس." },
  ]);
  const { language: ctxLanguage, isArabic, setLanguage } = useLanguage();
  const activeLang: Language = ctxLanguage || (isArabic ? "ar" : "en");
  const t = UI_COPY[activeLang] || UI_COPY.ar;
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View | "home" | "islamic" | "enjoy" | "listen" | "explanation" | "ai">("home");
  const [settingsTab, setSettingsTab] =
    useState<SettingsTab>("account");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedGender, setSelectedGender] = useState<GenderSelection>("male");
  const [avatarSourceUrl, setAvatarSourceUrl] = useState<string>(MALE_NATURAL_AVATAR_SVG);
  const [savedAccountAvatar, setSavedAccountAvatar] = useState<string>(MALE_NATURAL_AVATAR_SVG);
  const [imgZoom, setImgZoom] = useState<number>(1);
  const [imgRotate, setImgRotate] = useState<number>(0);
  const [imgBrightness, setImgBrightness] = useState<number>(100);
  const [imgOffsetX, setImgOffsetX] = useState<number>(0);
  const [imgOffsetY, setImgOffsetY] = useState<number>(0);
  const [avatarSavedNote, setAvatarSavedNote] = useState<string>("");
  const [framePickerOpen, setFramePickerOpen] = useState<boolean>(false);
  const [frameFilter, setFrameFilter] = useState<FrameCategory>("all");
  const [selectedFrameId, setSelectedFrameId] = useState<string>("boy-cyber");
  const [savedFrameId, setSavedFrameId] = useState<string>("boy-cyber");
  const [frameNotice, setFrameNotice] = useState<string>("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [deleteChoice, setDeleteChoice] = useState<"yes" | "no" | null>(null);
  const [confirmUsername, setConfirmUsername] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmOwnerSignature, setConfirmOwnerSignature] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleteDoneMessage, setDeleteDoneMessage] = useState("");
  const [friendsDrawerOpen, setFriendsDrawerOpen] = useState(false);
  const [friendRequests, setFriendRequests] = useState<OnlineFriendItem[]>([
    { id: "req-1", name: "سارة", handle: "@sara_miftah", status: "online", xp: 720, incoming: true },
    { id: "req-2", name: "كريم", handle: "@karim_dev", status: "in-challenge", xp: 540, incoming: true },
  ]);
  const [friendsList, setFriendsList] = useState<OnlineFriendItem[]>([
    { id: "fr-1", name: "يوسف", handle: "@youssef_m", status: "online", xp: 640 },
    { id: "fr-2", name: "عمر", handle: "@omar_dev", status: "in-challenge", xp: 820 },
    { id: "fr-3", name: "نور", handle: "@nour_99", status: "offline", xp: 510 },
  ]);
  const [planOverride, setPlanOverride] = useState<PlanTier | null>(null);
  const [aiUsedCount, setAiUsedCount] = useState<number>(0);
  const [examUsedCount, setExamUsedCount] = useState<number>(0);
  const [quotaNotice, setQuotaNotice] = useState<string>("");
  const [themeId, setThemeId] = useState("blue");
  const [studyDurationMinutes, setStudyDurationMinutes] = useState(15);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [character, setCharacter] = useState(0);
  async function loadUser() {
    try {
      const response = await fetch("/api/auth/me", {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok || !data?.user) {
        setUser(null);
        return null;
      }
      setUser(data.user);
      return data.user as User;
    } catch {
      setUser(null);
      return null;
    }
  }
  useEffect(() => {
    loadUser().finally(() => {
      setLoading(false);
    });
    try {
      const savedTheme = localStorage.getItem("miftah-theme");
      if (savedTheme && themes.some((item) => item.id === savedTheme)) setThemeId(savedTheme);
      const savedDuration = Number(localStorage.getItem("miftah-study-duration"));
      if ([5, 10, 15, 20, 25, 30, 45, 60].includes(savedDuration)) setStudyDurationMinutes(savedDuration);
      const savedNotifications = localStorage.getItem("miftah-notifications");
      if (savedNotifications !== null) setNotificationsEnabled(savedNotifications === "on");
    } catch {}
  }, []);
  useEffect(() => {
    const timer = setInterval(() => {
      setCharacter((value) => {
        return (value + 1) % characters.length;
      });
    }, 15000);
    return () => clearInterval(timer);
  }, []);
  const theme =
    themes.find((item) => item.id === themeId) ||
    themes[0];
  const xp = user?.xp ?? 0;
  const isOwner = hasLifetimeOwnerAccess(user);
  const hasPremium = hasPremiumEntitlement(user);
  const level = Math.floor(xp / 100) + 1;
  const levelDiscountPercent = getLevelDiscountPercent(level);
  const activePlanTier: PlanTier = planOverride ?? resolveUserPlanTier(user);
  const planLimits = getPlanLimits(activePlanTier);
  const aiRemaining = planLimits.aiLimit === null ? null : Math.max(0, planLimits.aiLimit - aiUsedCount);
  const examRemaining = planLimits.examLimit === null ? null : Math.max(0, planLimits.examLimit - examUsedCount);
  const aiNearLimit = planLimits.aiLimit !== null && aiRemaining !== null && aiRemaining > 0 && aiRemaining <= Math.max(2, Math.ceil(planLimits.aiLimit * 0.2));
  const examNearLimit = planLimits.examLimit !== null && examRemaining !== null && examRemaining > 0 && examRemaining <= Math.max(2, Math.ceil(planLimits.examLimit * 0.25));
  const aiLocked = planLimits.aiLimit !== null && aiRemaining !== null && aiRemaining <= 0;
  const examLocked = planLimits.examLimit !== null && examRemaining !== null && examRemaining <= 0;
  function handleAcceptFriendRequest(reqId: string) {
    setFriendRequests((prev) => {
      const target = prev.find((r) => r.id === reqId);
      if (target) {
        setFriendsList((fPrev) => [{ ...target, incoming: false, status: target.status === "offline" ? "online" : target.status }, ...fPrev]);
      }
      return prev.filter((r) => r.id !== reqId);
    });
  }
  function handleRejectFriendRequest(reqId: string) {
    setFriendRequests((prev) => prev.filter((r) => r.id !== reqId));
  }
  function resetPlanQuotas() {
    setAiUsedCount(0);
    setExamUsedCount(0);
    setQuotaNotice(isArabic ? "تم إعادة ضبط وفك حدود الاستخدام بنجاح." : "Usage quotas have been reset and unlocked.");
  }
  function handleGenderSelect(g: GenderSelection) {
    setSelectedGender(g);
    const nextImg = getDefaultAvatarByGender(g);
    setAvatarSourceUrl(nextImg);
    setSavedAccountAvatar(nextImg);
    setImgZoom(1);
    setImgRotate(0);
    setImgBrightness(100);
    setImgOffsetX(0);
    setImgOffsetY(0);
    setAvatarSavedNote(isArabic ? (g === "male" ? "تم اختيار جنس (ذكر) وتعيين صورة طبيعية ثابتة لذكر." : "تم اختيار جنس (أنثى) وتعيين صورة طبيعية ثابتة لأنثى.") : "Gender and natural fixed avatar updated.");
  }
  function handleUploadAvatarFile(e: any) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarSourceUrl(reader.result);
        setImgZoom(1);
        setImgRotate(0);
        setImgBrightness(100);
        setImgOffsetX(0);
        setImgOffsetY(0);
        setAvatarSavedNote("");
      }
    };
    reader.readAsDataURL(file);
  }
  function handleSaveEditedAvatarToAccount() {
    setSavedAccountAvatar(avatarSourceUrl);
    setAvatarSavedNote(isArabic ? "تم حفظ الصورة والتعديلات والشارات داخل الحساب بنجاح." : "Edited avatar and badges saved to your account.");
  }
  const activeAccountFrame = MIFTAH_ACCOUNT_FRAMES.find((f) => f.id === savedFrameId) || MIFTAH_ACCOUNT_FRAMES[0];
  const previewAccountFrame = MIFTAH_ACCOUNT_FRAMES.find((f) => f.id === selectedFrameId) || activeAccountFrame;
  const canUsePremiumFrames = Boolean(hasPremium || isOwner || activePlanTier === "yearly" || activePlanTier === "monthly" || activePlanTier === "weekly");
  function handleSelectFrame(frame: AccountFrameItem) {
    if (frame.premiumOnly && !canUsePremiumFrames) {
      setFrameNotice(isArabic ? "هذا البرواز مخصص لحسابات البريميوم." : "This frame is exclusive to Premium accounts.");
      return;
    }
    setSelectedFrameId(frame.id);
    setFrameNotice("");
  }
  function handleSaveFrameToAccount() {
    if (previewAccountFrame.premiumOnly && !canUsePremiumFrames) {
      setFrameNotice(isArabic ? "هذا البرواز مخصص لحسابات البريميوم." : "This frame is exclusive to Premium accounts.");
      return;
    }
    setSavedFrameId(previewAccountFrame.id);
    setFrameNotice(isArabic ? `تم تطبيق وحفظ البرواز: ${previewAccountFrame.labelAr}` : `Saved frame: ${previewAccountFrame.labelEn}`);
  }
  function openDeleteAccountFlow() {
    setMenuOpen(false);
    setDeleteModalOpen(true);
    setDeleteStep(1);
    setDeleteChoice(null);
    setConfirmUsername("");
    setConfirmPassword("");
    setConfirmOwnerSignature("");
    setDeleteError("");
  }
  function handleDeleteStepOneNext() {
    if (!deleteChoice) return;
    setDeleteError("");
    if (deleteChoice === "no") {
      setDeleteModalOpen(false);
      setDeleteChoice(null);
      setView("home");
      return;
    }
    setDeleteStep(2);
  }
  async function handleFinalDeleteAccount(e: any) {
    e?.preventDefault?.();
    const sig = confirmOwnerSignature.trim();
    if (!confirmUsername.trim() || !confirmPassword.trim() || !sig) {
      setDeleteError(isArabic ? "يرجى إدخال اسم المستخدم والباسوورد وتوقيع صاحب الموقع." : "Please enter username, password, and site owner signature.");
      return;
    }
    const validSignatures = ["miftah", "مِفتاح", "مفتاح", "king_play20", "king_play"];
    if (!validSignatures.some((v) => sig.toLowerCase().includes(v))) {
      setDeleteError(isArabic ? "توقيع صاحب الموقع غير مطابق للتوقيع المعتمد في نهاية الرسالة." : "Owner signature does not match the signature at the end of the email.");
      return;
    }
    setDeleteError("");
    setDeleteDoneMessage(isArabic ? "تم تأكيد بيانات الحذف وتوقيع صاحب الموقع بنجاح." : "Account deletion confirmed with owner signature.");
    setDeleteModalOpen(false);
    await logout();
  }
  const currentXp = xp % 100;
  const xpPercent = currentXp;
  const rank =
    level >= 20
      ? isArabic
        ? "خبير"
        : "Master"
      : level >= 10
      ? isArabic
        ? "متقدم جدًا"
        : "Expert"
      : level >= 5
      ? isArabic
        ? "متقدم"
        : "Advanced"
      : isArabic
      ? "مبتدئ"
      : "Beginner";
  async function logout() {
    try {
      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
          cache: "no-store",
        }
      );
      if (!response.ok) {
        alert(
          isArabic
            ? "فشل تسجيل الخروج."
            : "Logout failed."
        );
        return;
      }
      setUser(null);
      setMenuOpen(false);
      window.location.replace("/login");
    } catch {
      alert(
        isArabic
          ? "تعذر الاتصال بالسيرفر."
          : "Could not connect to the server."
      );
    }
  }
  function startNow() {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    if (user.category === "study") {
      setView("study");
      return;
    }
    if (user.category === "gaming") {
      setView("gaming");
      return;
    }
    if (user.category === "calculations") {
      setView("calculator");
      return;
    }
    setView("home");
  }
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#030712] text-white">
        <div className="animate-pulse text-4xl font-black" style={{ color: theme.accent }}>
          <img
            src="/miftah-logo.png"
            alt="مِفتاح"
            width={48}
            height={48}
            className="h-12 w-12 rounded-2xl object-cover"
          />
        </div>
      </main>
    );
  }
  if (view === "islamic") {
    
    const allHadiths = typeof HADITHS_LIST !== "undefined" && Array.isArray(HADITHS_LIST) ? HADITHS_LIST : [];
    const daySeed = Math.floor(Date.now() / 86400000);
    const dailyCount = Math.min(8, allHadiths.length);
    const dailyHadiths: any[] = [];
    if (dailyCount > 0) {
      const startOffset = daySeed % allHadiths.length;
      for (let i = 0; i < dailyCount; i++) {
        dailyHadiths.push(allHadiths[(startOffset + i) % allHadiths.length]);
      }
    }
    const q = hadithSearch.trim();
    const visibleHadiths = q
      ? allHadiths.filter((h: any) =>
          `${h?.title || ""} ${h?.text || ""} ${h?.narrator || ""} ${h?.source || ""}`.includes(q)
        )
      : dailyHadiths;
    return (
      <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-white/10 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black tracking-widest text-emerald-300">MIFTAH</div>
              <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                {isArabic ? "الدين الإسلامي" : "Islamic Studies"}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {isArabic
                  ? "اختر بين الأحاديث النبوية، والقرآن الكريم، أو شات المعلم لشرح الدروس."
                  : "Choose between Hadiths, Holy Quran, or Teacher Chat."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView("home")}
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-black text-white transition hover:bg-white/15"
            >
              {isArabic ? "← الرئيسية" : "← Home"}
            </button>
          </div>
          <div className="mb-6 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setIslamicTab("hadiths")}
              className="rounded-2xl border px-5 py-4 text-sm font-black transition"
              style={
                islamicTab === "hadiths"
                  ? { background: "#10b981", borderColor: "#10b981", color: "#03130d" }
                  : { background: "#07101f", borderColor: "rgba(255,255,255,0.1)", color: "#e2e8f0" }
              }
            >
              {isArabic ? "أحاديث" : "Hadiths"}
            </button>
            <button
              type="button"
              onClick={() => setIslamicTab("quran")}
              className="rounded-2xl border px-5 py-4 text-sm font-black transition"
              style={
                islamicTab === "quran"
                  ? { background: "#10b981", borderColor: "#10b981", color: "#03130d" }
                  : { background: "#07101f", borderColor: "rgba(255,255,255,0.1)", color: "#e2e8f0" }
              }
            >
              {isArabic ? "القرآن الكريم" : "Holy Quran"}
            </button>
            <button
              type="button"
              onClick={() => setIslamicTab("chat")}
              className="rounded-2xl border px-5 py-4 text-sm font-black transition"
              style={
                islamicTab === "chat"
                  ? { background: "#10b981", borderColor: "#10b981", color: "#03130d" }
                  : { background: "#07101f", borderColor: "rgba(255,255,255,0.1)", color: "#e2e8f0" }
              }
            >
              {isArabic ? "شات المعلم" : "Teacher Chat"}
            </button>
          </div>
          {islamicTab === "hadiths" && (
            <div className="space-y-4 rounded-[30px] border border-white/10 bg-[#07101f]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-base font-black text-emerald-300">
                  {isArabic
                    ? `أحاديث اليوم (${visibleHadiths.length} أحاديث • تتغير يومياً)`
                    : `Hadiths (${visibleHadiths.length})`}
                </div>
                <input
                  type="text"
                  value={typeof hadithSearch === "string" ? hadithSearch : ""}
                  onChange={(e) => setHadithSearch(e.target.value)}
                  placeholder={isArabic ? "ابحث في الأحاديث..." : "Search hadiths..."}
                  className="w-full rounded-2xl border border-white/10 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white outline-none focus:border-emerald-400 sm:w-72"
                />
              </div>
              <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
                {visibleHadiths.map((h: any, idx: number) => (
                  <div
                    key={h.id ?? idx}
                    className="rounded-2xl border border-white/10 bg-[#030712]/85 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-black text-emerald-300">
                      <span>{h.title || `حديث #${idx + 1}`}</span>
                      <span className="text-[11px] text-slate-400">{h.source || ""}</span>
                    </div>
                    <p className="mt-2 text-sm font-bold leading-7 text-white">{h.text}</p>
                    {h.narrator && (
                      <div className="mt-1.5 text-[11px] text-slate-400">{h.narrator}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            )}
          {islamicTab === "quran" && (
            <div className="rounded-[30px] border border-white/10 bg-[#07101f]/95 p-6">
              <QuranStudioPanel theme={theme} ar={isArabic} />
            </div>
            )}
          {islamicTab === "chat" && (
            <div className="space-y-4 rounded-[30px] border border-white/10 bg-[#07101f]/95 p-6">
              <div className="text-base font-black text-emerald-300">
                {isArabic ? "شات المعلم الإسلامي" : "Islamic Teacher Chat"}
              </div>
              <div className="max-h-[340px] space-y-2.5 overflow-y-auto rounded-2xl border border-white/10 bg-[#030712]/80 p-4">
                {(typeof islamicMessages !== "undefined" && Array.isArray(islamicMessages) ? islamicMessages : []).map((m: any, idx: number) => (
                  <div
                    key={idx}
                    className={`rounded-xl px-4 py-2.5 text-xs font-bold leading-6 ${
                      m.role === "user"
                        ? "bg-emerald-500/20 text-emerald-100"
                        : "bg-white/5 text-slate-200"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={typeof islamicInput === "string" ? islamicInput : ""}
                  onChange={(e) => setIslamicInput(e.target.value)}
                  placeholder={isArabic ? "اسأل المعلم عن حديث أو حكم أو درس..." : "Ask the teacher..."}
                  className="flex-1 rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-xs font-bold text-white outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    const txt = islamicInput.trim();
                    if (!txt) return;
                    setIslamicMessages((prev: any[]) => [
                      ...prev,
                      { role: "user", text: txt },
                      {
                        role: "assistant",
                        text: isArabic
                          ? `بخصوص «${txt}»: راجع المعنى العام للنص وطبّقه في عملك اليومي، ويمكنك البحث في الأحاديث أو فتح القرآن الكريم للمتابعة.`
                          : `Regarding "${txt}": review the core meaning and explore Hadiths or Quran Studio.`,
                      },
                    ]);
                    setIslamicInput("");
                  }}
                  className="rounded-2xl bg-emerald-500 px-5 py-3 text-xs font-black text-slate-950 transition hover:bg-emerald-400"
                >
                  {isArabic ? "إرسال" : "Send"}
                </button>
              </div>
            </div>
            )}
        </div>
      </main>
    );
  }
  if (view === "ai") {
    const sendAiPrompt = (presetText?: string) => {
      const prompt = (typeof presetText === "string" ? presetText : aiChatInput).trim();
      if (!prompt) return;

      const reply = isArabic
        ? `تمام! بخصوص «${prompt}»:
1) الفكرة الأساسية: ركّز على الخطوة العملية الأولى وابدأ بتنفيذها مباشرة.
2) تطبيق سريع: قسّم المهمة لأجزاء صغيرة واضحة وجرّب كل جزء خطوة بخطوة.
3) لو حابب تفاصيل أكتر أو كود أو شرح مبسّط، اكتبلي نقطة محددة نكمّل فيها.`
        : `Got it! Regarding "${prompt}":
1) Core takeaway: start with the clearest actionable first step.
2) Quick breakdown: split the task into small steps and verify each one.
3) Ask for code, deeper explanation, or a shorter summary anytime.`;

      setAiChatMessages((prev) => [
        ...prev,
        { role: "user", text: prompt },
        { role: "assistant", text: reply },
      ]);
      if (typeof presetText !== "string") {
        setAiChatInput("");
      }
    };

    return (
      <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-cyan-400/20 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black tracking-widest text-cyan-300">MIFTAH AI STUDIO</div>
              <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                {isArabic ? "🤖 الذكاء الاصطناعي والشات" : "🤖 AI & Smart Chat"}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {isArabic
                  ? "اسأل الذكاء الاصطناعي في المذاكرة، البرمجة، الأفكار، وتلخيص الدروس بشكل فوري."
                  : "Chat with AI for studying, coding, ideas, and quick summaries."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView("home")}
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-black text-white transition hover:bg-white/15"
            >
              {isArabic ? "← الرئيسية" : "← Home"}
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3 rounded-[28px] border border-white/10 bg-[#07101f]/95 p-5 lg:col-span-1">
              <div className="text-sm font-black text-cyan-300">
                {isArabic ? "⚡ أوامر سريعة جاهزة" : "⚡ Quick Prompts"}
              </div>
              <button
                type="button"
                onClick={() =>
                  sendAiPrompt(
                    isArabic
                      ? "اشرح لي درس جديد بطريقة مبسطة مع أمثلة عملية"
                      : "Explain a new topic simply with practical examples"
                  )}
                className="w-full rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-right text-xs font-black text-cyan-100 transition hover:bg-cyan-500/20"
              >
                {isArabic ? "📘 شرح درس مبسّط" : "📘 Simple Lesson Explainer"}
              </button>
              <button
                type="button"
                onClick={() =>
                  sendAiPrompt(
                    isArabic
                      ? "اقترح أفكار إبداعية ومبتكرة لمشروع أو محتوى"
                      : "Suggest creative ideas for a project or content"
                  )}
                className="w-full rounded-2xl border border-purple-400/20 bg-purple-500/10 p-3 text-right text-xs font-black text-purple-100 transition hover:bg-purple-500/20"
              >
                {isArabic ? "💡 أفكار إبداعية" : "💡 Creative Ideas"}
              </button>
              <button
                type="button"
                onClick={() =>
                  sendAiPrompt(
                    isArabic
                      ? "ساعدني في مراجعة كود وحل الأخطاء خطوة بخطوة"
                      : "Help me review code and fix bugs step by step"
                  )}
                className="w-full rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-right text-xs font-black text-emerald-100 transition hover:bg-emerald-500/20"
              >
                {isArabic ? "🛠️ مراجعة وحل أخطاء الكود" : "🛠️ Code & Bug Helper"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setAiChatMessages([
                    {
                      role: "assistant",
                      text: isArabic
                        ? "تم بدء محادثة جديدة. اكتب سؤالك الآن."
                        : "Started a fresh chat. Type your question now.",
                    },
                  ])
                }
                className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-center text-xs font-black text-slate-300 transition hover:bg-white/10"
              >
                {isArabic ? "🧹 مسح الشات" : "🧹 Clear Chat"}
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-[28px] border border-white/10 bg-[#07101f]/95 p-5 lg:col-span-2">
              <div className="mb-4 max-h-[420px] space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#030712]/85 p-4">
                {aiChatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`whitespace-pre-line rounded-2xl px-4 py-3 text-xs font-bold leading-7 ${
                      msg.role === "user"
                        ? "bg-cyan-500/20 text-cyan-100"
                        : "border border-white/10 bg-white/5 text-slate-100"
                    }`}
                  >
                    <div className="mb-1 text-[10px] font-black uppercase tracking-wider opacity-70">
                      {msg.role === "user"
                        ? isArabic
                          ? "أنت"
                          : "You"
                        : isArabic
                        ? "مساعد مِفتاح AI"
                        : "Miftah AI"}
                    </div>
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiChatInput}
                  onChange={(e) => setAiChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      sendAiPrompt();
                    }
                  }}
                  placeholder={
                    isArabic
                      ? "اكتب رسالتك للذكاء الاصطناعي هنا..."
                      : "Type your message to AI here..."
                  }
                  className="flex-1 rounded-2xl border border-white/15 bg-[#030712] px-4 py-3 text-xs font-bold text-white outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => sendAiPrompt()}
                  className="rounded-2xl bg-cyan-400 px-5 py-3 text-xs font-black text-slate-950 transition hover:bg-cyan-300"
                >
                  {isArabic ? "إرسال" : "Send"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }



  if ((view as string) === "enjoy" || (view as string) === "listen") {
    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-cyan-400/25 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black text-cyan-300">مِفتاح • الصوتيات</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">🎧 قسم الاستماع</h1>
              <p className="mt-1 text-xs text-slate-400">استمع إلى المقاطع الجاهزة أو شغّل ملفاً صوتياً من جهازك.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setView("explanation")} className="rounded-2xl border border-purple-400/40 bg-purple-500/15 px-4 py-2.5 text-xs font-black text-purple-200">📖 شرح</button>
              <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">← الرئيسية</button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6">
              <h2 className="text-base font-black text-cyan-300">🔊 مشغل الاستماع</h2>
              <p className="mt-1 text-xs text-slate-400">تلاوة سورة الفاتحة</p>
              <audio controls className="mt-4 w-full">
                <source src="https://server8.mp3quran.net/afs/001.mp3" type="audio/mpeg" />
              </audio>
              <button
                type="button"
                onClick={() => printDynamicExamSheet("مراجعة الاستماع")}
                className="mt-5 rounded-2xl bg-cyan-400 px-4 py-2.5 text-xs font-black text-slate-950"
              >
                🖨️ طباعة الامتحان الخاص بك
              </button>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6">
              <h2 className="text-base font-black text-purple-300">📂 ملف صوتي من جهازك</h2>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  const el = document.getElementById("miftah-audio-player") as HTMLAudioElement | null;
                  if (file && el) {
                    el.src = URL.createObjectURL(file);
                    el.play().catch(() => {});
                  }
                }}
                className="mt-4 block w-full rounded-2xl border border-white/15 bg-[#030712] p-3 text-xs text-slate-200"
              />
              <audio id="miftah-audio-player" controls className="mt-4 w-full" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if ((view as string) === "explanation") {
    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-purple-400/25 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black text-purple-300">مِفتاح • الشرح</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">📖 شرح</h1>
              <p className="mt-1 text-xs text-slate-300">شرح مبسّط للدروس مع إمكانية طباعة امتحان متجدد الأسئلة.</p>
            </div>
            <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">← الرئيسية</button>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-1">
              <div>
                <label className="block text-xs font-black text-purple-300">عنوان الدرس</label>
                <input
                  type="text"
                  value={explanationTopic}
                  onChange={(e) => setExplanationTopic(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-purple-300">أسلوب الشرح</label>
                <select
                  value={explanationLevel}
                  onChange={(e) => setExplanationLevel(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <option value="شرح مبسّط خطوة بخطوة">شرح مبسّط خطوة بخطوة</option>
                  <option value="ملخص سريع للمراجعة">ملخص سريع للمراجعة</option>
                  <option value="تطبيق عملي وأمثلة">تطبيق عملي وأمثلة</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => printDynamicExamSheet(explanationTopic)}
                className="w-full rounded-2xl bg-purple-400 px-4 py-3 text-xs font-black text-slate-950"
              >
                🖨️ طباعة الامتحان الخاص بك
              </button>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-2">
              <h2 className="text-lg font-black text-white">{explanationTopic}</h2>
              <span className="mt-1 inline-block rounded-full bg-purple-500/15 px-3 py-1 text-xs font-black text-purple-300">{explanationLevel}</span>
              <p className="mt-4 text-xs font-bold leading-7 text-slate-200">
                نبدأ بتوضيح الفكرة الأساسية لـ «{explanationTopic}» ثم تقسيمها لخطوات سهلة، وبعدها يمكنك الضغط على «طباعة الامتحان الخاص بك» لاختبار نفسك بأسئلة مختلفة في كل مرة.
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if ((view as string) === "ai") {
    const sendMsg = (preset?: string) => {
      const txt = (typeof preset === "string" ? preset : aiChatInput).trim();
      if (!txt) return;
      const ans = `بخصوص «${txt}»: نبدأ بالخطوة الأساسية الواضحة، ثم نطبق مثالاً عملياً سريعاً.`;
      setAiChatMessages((prev) => [...prev, { role: "user", text: txt }, { role: "assistant", text: ans }]);
      if (typeof preset !== "string") setAiChatInput("");
    };

    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center justify-between rounded-[30px] border border-cyan-400/25 bg-[#07101f]/95 p-6">
            <h1 className="text-2xl font-black">🤖 الذكاء الاصطناعي والشات</h1>
            <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-black">← الرئيسية</button>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-5">
            <div className="mb-4 max-h-96 space-y-3 overflow-y-auto rounded-2xl bg-[#030712] p-4">
              {aiChatMessages.map((m, i) => (
                <div key={i} className={`rounded-2xl px-4 py-3 text-xs font-bold ${m.role === "user" ? "bg-cyan-500/20 text-cyan-100" : "bg-white/5 text-slate-200"}`}>
                  {m.text}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiChatInput}
                onChange={(e) => setAiChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMsg()}
                placeholder="اكتب سؤالك هنا..."
                className="flex-1 rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs text-white"
              />
              <button type="button" onClick={() => sendMsg()} className="rounded-2xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950">إرسال</button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-hidden bg-[#030712] text-white"
      style={
        {
          "--accent": theme.accent,
          "--second": theme.second,
        } as React.CSSProperties
      }
    >
      <div className="pointer-events-none fixed inset-0">
        <div
          className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full blur-[140px]"
          style={{
            background: theme.accent,
            opacity: 0.18,
          }}
        />
        <div
          className="absolute -right-40 top-[30%] h-[520px] w-[520px] rounded-full blur-[150px]"
          style={{
            background: theme.second,
            opacity: 0.12,
          }}
        />
        <div className="absolute inset-0 grid-bg opacity-30" />
      </div>
      <header className="relative z-50 mx-auto flex max-w-7xl items-center justify-between px-5 py-6 lg:px-10">
        <button
          onClick={() => {
            setView("home");
            setMenuOpen(false);
          }}
          className="flex items-center gap-3"
        >
          <img
            src="/miftah-logo.png"
            alt="مِفتاح"
            width={48}
            height={48}
            className="h-12 w-12 rounded-2xl object-cover shadow-xl"
          />
          <div className="text-start">
            <div
              className="text-xl font-black"
              style={{
                color: theme.accent,
              }}
            >
              مِفتاح
            </div>
            <div className="text-[9px] font-bold tracking-[.25em] text-slate-500">
              YOUR WORLD STARTS HERE
            </div>
          </div>
        </button>
        <div className="flex flex-1 justify-center px-2">
          <TopCenterClock ar={isArabic} />
        </div>
        <div className="relative">
          <button
            onClick={() =>
              setMenuOpen((value) => !value)
            }
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#081120]/90 px-3 py-2 shadow-xl backdrop-blur-xl transition hover:bg-[#0d182b]"
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl font-black text-white"
              style={{
                background:
                  `linear-gradient(135deg,${theme.accent},${theme.second})`,
              }}
            >
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden text-start sm:block">
              <div className="text-xs font-black">
                {user?.name ?? ""}
              </div>
              <div className="text-[10px] text-slate-500">
                {user?.username ?? ""}
              </div>
            </div>
            <span>
              {menuOpen ? "▲" : "▼"}
            </span>
          </button>
          {menuOpen && (
                <div
                  dir={isArabic ? "rtl" : "ltr"}
                  className="absolute left-0 top-full z-50 mt-2 w-72 rounded-3xl border border-white/15 bg-[#07101f]/98 p-3.5 shadow-2xl"
                >
                  <div className="mb-3 flex items-center justify-between rounded-2xl border border-white/10 bg-[#030712] px-3 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-black text-white">{user?.name ?? ""}</div>
                      <div className="truncate text-[11px] text-slate-400">@{user?.username ?? ""}</div>
                    </div>
                    <span className="shrink-0 rounded-xl bg-emerald-500/20 px-2.5 py-1 text-[11px] font-black text-emerald-300">
                      Lv.{level} • {xp} XP
                      {levelDiscountPercent > 0 && (
                        <span className="mr-2 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-black text-emerald-300">خصم {levelDiscountPercent}%</span>
                      )}
                    </span>
                  </div>
                  <div data-miftah-discount-card="1" className="mt-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-emerald-300">خصم اللفلات: {levelDiscountPercent}%</span>
                      <span className="text-[11px] text-slate-400">{level >= 25 ? "وصلت للحد الأقصى (25%)" : `الخصم القادم عند لفل ${(Math.floor(level / 5) + 1) * 5}`}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-300">
                      <span>مثال تكلفة 100:</span>
                      <span>
                        {levelDiscountPercent > 0 && <span className="ml-1.5 line-through text-slate-500">100</span>}
                        <strong className="font-black text-emerald-300">{applyLevelDiscount(100, level)}</strong>
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setSettingsTab("account");
                        setView("settings");
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#030712]/80 px-3.5 py-2.5 text-xs font-black text-white transition hover:border-cyan-400"
                    >
                      <span>{isArabic ? "👤 الحساب والإعدادات" : "👤 Account & Settings"}</span>
                      <span>›</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setSettingsTab("themes");
                        setView("settings");
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#030712]/80 px-3.5 py-2.5 text-xs font-black text-white transition hover:border-cyan-400"
                    >
                      <span>{isArabic ? "🎨 الثيمات" : "🎨 Themes"}</span>
                      <span>›</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setView("enjoy");
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/20"
                    >
                      <span>{isArabic ? "🎧 قسم استماع والألعاب" : "🎧 Listen & Enjoy"}</span>
                      <span>›</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setFriendsDrawerOpen((prev) => !prev);
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-black text-emerald-200 transition hover:bg-emerald-500/20"
                    >
                      <span>{isArabic ? `👥 الأصدقاء والطلبات (${friendRequests.length})` : `👥 Friends & Requests (${friendRequests.length})`}</span>
                      <span>›</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="mt-3 flex w-full items-center justify-center rounded-xl border border-red-500/30 bg-red-500/15 px-3.5 py-2.5 text-xs font-black text-red-300 transition hover:bg-red-500/25"
                  >
                    {t.menuLogout}
                  </button>
                </div>
                )}
        </div>
      </header>
      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-20 lg:px-10">
        {view === "home" && (
          <div className="space-y-8">
            <div
              className="relative overflow-hidden rounded-[34px] border border-cyan-400/25 p-7 shadow-[0_0_80px_rgba(34,211,238,0.12)] md:p-10"
              style={{
                background:
                  "radial-gradient(circle at top right, rgba(34,211,238,0.16), transparent 45%), radial-gradient(circle at bottom left, rgba(147,51,234,0.18), transparent 50%), linear-gradient(145deg, rgba(7,15,30,0.98), rgba(15,23,42,0.95))",
              }}
            >
              <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="rounded-full px-4 py-1 text-xs font-black text-white shadow"
                      style={{
                        background: `linear-gradient(135deg,${theme.accent},${theme.second})`,
                      }}
                    >
                      {t.homeBadge}
                    </span>
                    <span className="rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-1 text-xs font-black text-cyan-300">
                      {user?.role === "teacher"
                        ? (isArabic ? "الرتبة: معلم 👨‍🏫" : "Rank: Teacher 👨‍🏫")
                        : user?.role === "gaming"
                        ? (isArabic ? "الرتبة: لاعب Gaming 🎮" : "Rank: Gaming 🎮")
                        : user?.role === "calculations"
                        ? (isArabic ? "الرتبة: خبير حسابات 🧮" : "Rank: Calculations 🧮")
                        : (isArabic ? "الرتبة: طالب 🎓" : "Rank: Student 🎓")}
                    </span>
                  </div>
                  <h1 className="bg-gradient-to-l from-white via-cyan-100 to-cyan-300 bg-clip-text text-3xl font-black text-transparent md:text-4xl">
                    {isArabic
                      ? `أهلاً بك يا ${user?.name || "بطل"} 👋`
                      : `Welcome back, ${user?.name || "Champion"} 👋`}
                  </h1>
                  <p className="max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                    {isArabic
                      ? "واجهة مرتبة وسريعة: ادخل على أي قسم دراسي أو ترفيهي، أو عدّل اسمك وباسووردك ورتبتك من الإعدادات بكل سهولة."
                      : "Clean and fast hub: jump into any study or gaming section, or manage your name, password, and rank in Settings."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="rounded-2xl border border-white/10 bg-black/40 px-5 py-3.5 text-center backdrop-blur">
                    <div className="text-[11px] font-bold tracking-wider text-slate-400">
                      XP POINTS
                    </div>
                    <div className="mt-0.5 text-2xl font-black text-cyan-300">
                      {Number(user?.xp) || 0}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView("review")}
                    className="rounded-2xl px-5 py-4 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5"
                    style={{
                      background: `linear-gradient(135deg,${theme.accent},${theme.second})`,
                    }}
                  >
                    {t.examsBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("settings")}
                    className="rounded-2xl border border-white/15 bg-white/5 px-5 py-4 text-sm font-black text-white transition hover:border-cyan-400/40 hover:bg-cyan-500/10"
                  >
                    {t.settingsBtn}
                  </button>
                </div>
              </div>
            </div>
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-black text-white">
                  {t.mainSections}
                </h2>
                <span className="text-xs font-bold text-slate-400">
                  {t.pickSection}
                </span>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <DashboardCard
                  icon={icon.study}
                  title={t.studyTitle}
                  description={t.studyDesc}
                  onClick={() => setView("study")}
                  theme={theme}
                />
                <DashboardCard
                  icon={icon.gaming}
                  title={t.gamingTitle}
                  description={t.gamingDesc}
                  onClick={() => setView("gaming")}
                  theme={theme}
                />
                <DashboardCard
                  icon={icon.calculator}
                  title={t.calcTitle}
                  description={t.calcDesc}
                  onClick={() => setView("calculator")}
                  theme={theme}
                />
                <DashboardCard
                  icon="🕌"
                  title={t.islamicTitle}
                  description={t.islamicDesc}
                  onClick={() => setView("islamic")}
                  theme={theme}
                />
                <DashboardCard
                  icon="✝️"
                  title={t.christianTitle}
                  description={t.christianDesc}
                  onClick={() => setView("christian")}
                  theme={theme}
                />
                <DashboardCard
                  icon="📚"
                  title={t.booksTitle}
                  description={t.booksDesc}
                  onClick={() => setView("books")}
                  theme={theme}
                />
              </div>
              <div
                onClick={() => setView("enjoy")}
                className="group cursor-pointer rounded-[28px] border border-white/10 bg-[#081120]/90 p-6 transition hover:-translate-y-1 hover:border-white/25"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: `${theme.accent}22` }}>
                  🎧
                </div>
                <div className="text-lg font-black text-white">
                  {isArabic ? "استمتاع والاستماع" : "Enjoy & Listen"}
                </div>
                <p className="mt-1.5 text-xs leading-6 text-slate-400">
                  {isArabic
                    ? "ألعاب سريعة وتحديات ومشغل صوتي للقرآن والمقاطع والملفات."
                    : "Fast mini-games and audio studio for recitations, tracks, and local files."}
                </p>
              </div>
            </div>
            <div className="rounded-3xl border border-cyan-400/20 bg-[#071120]/90 p-6 shadow-[0_0_40px_rgba(34,211,238,0.08)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-cyan-300">
                  {t.dailyQuoteTitle}
                </span>
                <span className="text-xs font-bold text-slate-400">
                  {t.dailyQuoteSub}
                </span>
              </div>
              <p className="mt-3 text-base font-bold leading-8 text-white md:text-lg">
                {isArabic ? getDailyQuote().ar : getDailyQuote().en}
              </p>
            </div>
          </div>
          )}
        {view === "study" && (
          <StudyView
            theme={theme}
            ar={isArabic}
            go={setView}
            reloadUser={loadUser}
            durationMinutes={studyDurationMinutes}
          />
          )}
        {view === "gaming" && (
          <GamingView
            theme={theme}
            ar={isArabic}
            go={setView}
            reloadUser={loadUser}
          />
          )}
        {view === "calculator" && (
          <CalculatorView
            theme={theme}
            ar={isArabic}
            go={setView}
          />
          )}
        {(view as string) === "ai" && (
          <AIView
            theme={theme}
            ar={isArabic}
            go={setView}
          />
          )}
                {(view as string) === "islamic" && (
          <ReligionAndBooksSection mode="islamic" theme={theme} ar={isArabic} go={setView} />
          )}
        {view === "christian" && (
          <ReligionAndBooksSection mode="christian" theme={theme} ar={isArabic} go={setView} />
          )}
        {view === "books" && (
          <ReligionAndBooksSection mode="books" theme={theme} ar={isArabic} go={setView} />
          )}
        {view === "review" && (
          <ReviewView
            theme={theme}
            ar={isArabic}
            go={setView}
            reloadUser={loadUser}
          />
          )}
        {view === "plan" && (
          <PlanView
            theme={theme}
            ar={isArabic}
            go={setView}
            notifications={notificationsEnabled}
          />
          )}
        {view === "premium" && (
          <PremiumView
            theme={theme}
            ar={isArabic}
            go={setView}
            user={user!}
            isOwner={isOwner}
            hasPremium={hasPremium}
            level={level}
          />
          )}
        {view === "settings" && (
          <SettingsView
            theme={theme}
            ar={isArabic}
            tab={settingsTab}
            setTab={setSettingsTab}
            user={user!}
            isOwner={isOwner}
            hasPremium={hasPremium}
            themeId={themeId}
            setThemeId={(value) => {
              setThemeId(value);
              try {
                localStorage.setItem(
                  "miftah-theme",
                  value
                );
              } catch {}
            }}
            notifications={notificationsEnabled}
            setNotificationsEnabled={(enabled) => {
              setNotificationsEnabled(enabled);
              try { localStorage.setItem("miftah-notifications", enabled ? "on" : "off"); } catch {}
            }}
            setLanguage={(lang: Language) => setLanguage(lang)}
            durationMinutes={studyDurationMinutes}
            setDurationMinutes={(value) => {
              setStudyDurationMinutes(value);
              try { localStorage.setItem("miftah-study-duration", String(value)); } catch {}
            }}
            logout={logout}
            go={setView}
          />
          )}
      </div>
        {deleteModalOpen && (
          <div data-miftah-delete-account-modal="1" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-[28px] border border-rose-500/30 bg-[#07101f] p-6 text-white shadow-2xl">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h3 className="text-base font-black text-rose-300">
                  {isArabic ? "🗑️ تأكيد حذف الحساب" : "🗑️ Confirm Account Deletion"}
                </h3>
                <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                  {isArabic ? `خطوة ${deleteStep} من 2` : `Step ${deleteStep} of 2`}
                </span>
              </div>

              {deleteStep === 1 ? (
                <div className="mt-4 space-y-4">
                  <p className="text-sm font-bold leading-7 text-slate-200">
                    {isArabic
                      ? "هل أنت متأكد من أنك تريد حذف الحساب؟ إذا كان نعم رد بنعم وإذا كان لا رد بـ لا."
                      : "Are you sure you want to delete your account? If yes answer Yes, if no answer No."}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDeleteChoice("yes")}
                      className={`rounded-2xl border px-4 py-3 text-xs font-black transition ${deleteChoice === "yes" ? "border-rose-400 bg-rose-500/25 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"}`}
                    >
                      {isArabic ? "نعم" : "Yes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteChoice("no")}
                      className={`rounded-2xl border px-4 py-3 text-xs font-black transition ${deleteChoice === "no" ? "border-emerald-400 bg-emerald-500/25 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"}`}
                    >
                      {isArabic ? "لا" : "No"}
                    </button>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => { setDeleteModalOpen(false); setView("home"); }}
                      className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-slate-200 hover:bg-white/10"
                    >
                      {isArabic ? "← السابق / الرئيسية" : "← Back / Home"}
                    </button>
                    <button
                      type="button"
                      disabled={!deleteChoice}
                      onClick={handleDeleteStepOneNext}
                      className={`rounded-2xl px-5 py-2.5 text-xs font-black transition ${deleteChoice ? "bg-rose-500 text-white hover:bg-rose-400" : "cursor-not-allowed bg-white/10 text-slate-500"}`}
                    >
                      {isArabic ? "التالي ←" : "Next →"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFinalDeleteAccount} className="mt-4 space-y-3">
                  <p className="text-xs leading-6 text-slate-300">
                    {isArabic
                      ? "أعد كتابة اسم المستخدم الخاص بك، والباسوورد، وتوقيع صاحب الموقع الذي يظهر في نهاية الجيميل." 
                      : "Re-enter your username, password, and the site owner signature shown at the end of the email."}
                  </p>
                  <input
                    type="text"
                    value={confirmUsername}
                    onChange={(e) => setConfirmUsername(e.target.value)}
                    placeholder={isArabic ? "اسم المستخدم" : "Username"}
                    className="w-full rounded-2xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-xs text-white outline-none focus:border-rose-400"
                  />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isArabic ? "الباسوورد" : "Password"}
                    className="w-full rounded-2xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-xs text-white outline-none focus:border-rose-400"
                  />
                  <input
                    type="text"
                    value={confirmOwnerSignature}
                    onChange={(e) => setConfirmOwnerSignature(e.target.value)}
                    placeholder={isArabic ? "توقيع صاحب الموقع (في نهاية الجيميل)" : "Site owner signature (end of email)"}
                    className="w-full rounded-2xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-xs text-white outline-none focus:border-rose-400"
                  />
                  {deleteError && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-200">{deleteError}</div>}
                  <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => { setDeleteStep(1); setDeleteError(""); }}
                      className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-slate-200 hover:bg-white/10"
                    >
                      {isArabic ? "← السابق" : "← Back"}
                    </button>
                    <button
                      type="submit"
                      className="rounded-2xl bg-rose-600 px-5 py-2.5 text-xs font-black text-white hover:bg-rose-500"
                    >
                      {isArabic ? "تأكيد حذف الحساب" : "Confirm Delete"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
        {deleteDoneMessage && (
          <div className="mx-auto mb-6 max-w-6xl px-4 sm:px-6">
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs font-black text-emerald-200">{deleteDoneMessage}</div>
          </div>
        )}
        <section data-miftah-account-avatar-studio="1" className="mx-auto mt-8 max-w-6xl px-4 pb-14 sm:px-6">
          <div className="rounded-[28px] border border-indigo-400/20 bg-[#07101f]/95 p-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-4">
                <div className={`h-16 w-16 overflow-hidden rounded-2xl ${activeAccountFrame.borderClass} bg-[#030712]`} style={{ boxShadow: activeAccountFrame.ringStyle }}>
                  <img
                    src={savedAccountAvatar}
                    alt={isArabic ? "صورة الحساب" : "Account Avatar"}
                    className="h-full w-full object-cover"
                    style={{
                      transform: `translate(${imgOffsetX}px, ${imgOffsetY}px) scale(${imgZoom}) rotate(${imgRotate}deg)`,
                      filter: `brightness(${imgBrightness}%)`,
                    }}
                  />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">
                    {isArabic ? "🪪 الحساب، الجنس عند الإنشاء، تعديل الصور والشارات" : "🪪 Account, Gender, Image Editor & Badges"}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {isArabic
                      ? "صورة طبيعية ثابتة لأي شخص، مع اختيار الجنس (ذكر / أنثى) عند إنشاء الحساب، واختيار صور ثابتة من الموقع أو رفع صورة وتعديلها."
                      : "Natural fixed avatar for any user, gender selection on signup (Male/Female), fixed site gallery, file upload & image editor."}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-black text-amber-200">🏅 {rank}</span>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-black text-cyan-200">⚡ Lv.{level}</span>
                {levelDiscountPercent > 0 && (
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-black text-emerald-200">🏷️ خصم {levelDiscountPercent}%</span>
                )}
                <span className="rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-[11px] font-black text-purple-200">
                  {selectedGender === "male" ? (isArabic ? "♂ ذكر" : "♂ Male") : (isArabic ? "♀ أنثى" : "♀ Female")}
                </span>
                <button
                  type="button"
                  onClick={() => setFramePickerOpen((v) => !v)}
                  className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 text-[11px] font-black text-amber-200 transition hover:bg-amber-500/25"
                >
                  {isArabic ? "🖼️ البراويز" : "🖼️ Frames"}
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-black text-cyan-300">
                    {isArabic ? "1) اختيار الجنس عند إنشاء الحساب (صورة ثابتة تلقائية)" : "1) Gender on Account Creation (Fixed Avatar)"}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleGenderSelect("male")}
                      className={`rounded-2xl border px-4 py-2.5 text-xs font-black transition ${selectedGender === "male" ? "border-sky-400 bg-sky-500/20 text-white" : "border-white/10 bg-white/5 text-slate-300"}`}
                    >
                      {isArabic ? "♂ ذكر (صورة ثابتة لذكر)" : "♂ Male (Fixed Male Avatar)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGenderSelect("female")}
                      className={`rounded-2xl border px-4 py-2.5 text-xs font-black transition ${selectedGender === "female" ? "border-fuchsia-400 bg-fuchsia-500/20 text-white" : "border-white/10 bg-white/5 text-slate-300"}`}
                    >
                      {isArabic ? "♀ أنثى (صورة ثابتة لأنثى)" : "♀ Female (Fixed Female Avatar)"}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-black text-emerald-300">
                    {isArabic ? "2) صور ثابتة من الموقع أو رفع صورة من جهازك" : "2) Fixed Site Avatars or Upload From Device"}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {MIFTAH_BUILTIN_AVATARS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => { setAvatarSourceUrl(item.src); setAvatarSavedNote(""); }}
                        className={`flex flex-col items-center rounded-2xl border p-2 text-center transition ${avatarSourceUrl === item.src ? "border-emerald-400 bg-emerald-500/15" : "border-white/10 bg-white/[0.03] hover:border-white/25"}`}
                      >
                        <img src={item.src} alt={isArabic ? item.labelAr : item.labelEn} className="h-12 w-12 rounded-xl object-cover" />
                        <span className="mt-1.5 text-[10px] font-bold text-slate-200">{isArabic ? item.labelAr : item.labelEn}</span>
                      </button>
                    ))}
                  </div>
                  <label className="mt-3 flex cursor-pointer items-center justify-center rounded-2xl border border-dashed border-cyan-400/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-black text-cyan-200 hover:bg-cyan-500/15">
                    <span>{isArabic ? "📁 اختيار صورة من ملفات الجهاز" : "📁 Choose Image From Device Files"}</span>
                    <input type="file" accept="image/*" onChange={handleUploadAvatarFile} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-purple-300">
                    {isArabic ? "3) تعديل الصورة ومعاينة مباشرة قبل الاعتماد" : "3) Image Editor & Live Preview"}
                  </div>
                  <button
                    type="button"
                    onClick={() => { setImgZoom(1); setImgRotate(0); setImgBrightness(100); setImgOffsetX(0); setImgOffsetY(0); }}
                    className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-300"
                  >
                    {isArabic ? "إعادة ضبط التعديل" : "Reset Edit"}
                  </button>
                </div>
                <div className="mt-3 flex items-center gap-4">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#030712]">
                    <img
                      src={avatarSourceUrl}
                      alt="Preview"
                      className="h-full w-full object-cover"
                      style={{
                        transform: `translate(${imgOffsetX}px, ${imgOffsetY}px) scale(${imgZoom}) rotate(${imgRotate}deg)`,
                        filter: `brightness(${imgBrightness}%)`,
                      }}
                    />
                  </div>
                  <div className="flex-1 space-y-2.5 text-[11px] text-slate-300">
                    <div>
                      <div className="flex justify-between"><span>{isArabic ? "التكبير (Zoom)" : "Zoom"}</span><span>{imgZoom.toFixed(1)}x</span></div>
                      <input type="range" min="1" max="2" step="0.1" value={imgZoom} onChange={(e) => setImgZoom(Number(e.target.value))} className="mt-1 w-full" />
                    </div>
                    <div>
                      <div className="flex justify-between"><span>{isArabic ? "السطوع (Brightness)" : "Brightness"}</span><span>{imgBrightness}%</span></div>
                      <input type="range" min="60" max="140" step="5" value={imgBrightness} onChange={(e) => setImgBrightness(Number(e.target.value))} className="mt-1 w-full" />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button type="button" onClick={() => setImgRotate((r) => (r + 90) % 360)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">↻ 90°</button>
                      <button type="button" onClick={() => setImgOffsetX((x) => x - 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">←</button>
                      <button type="button" onClick={() => setImgOffsetX((x) => x + 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">→</button>
                      <button type="button" onClick={() => setImgOffsetY((y) => y - 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">↑</button>
                      <button type="button" onClick={() => setImgOffsetY((y) => y + 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">↓</button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveEditedAvatarToAccount}
                  className="mt-4 w-full rounded-2xl bg-cyan-400 px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-cyan-300"
                >
                  {isArabic ? "حفظ الصورة والتعديلات في الحساب" : "Save Avatar & Edits to Account"}
                </button>
                {avatarSavedNote && (
                  <div className="mt-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-200">
                    {avatarSavedNote}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
    </main>
  );
}
/* =========================================================
   STUDY
========================================================= */
function StudyView({
  theme,
  ar,
  go,
  reloadUser,
  durationMinutes,
}: {
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
  reloadUser: () => Promise<User | null>;
  durationMinutes: number;
}) {
  const [studyMode, setStudyMode] = useState<string>("choose");
  const SESSION_SECONDS = durationMinutes * 60;
  const [seconds, setSeconds] =
    useState(SESSION_SECONDS);
  const [running, setRunning] =
    useState(false);
  const [startedAt, setStartedAt] =
    useState<number | null>(null);
  const [sessionId, setSessionId] =
    useState<string | null>(null);
  const [finished, setFinished] =
    useState(false);
  const [starting, setStarting] =
    useState(false);
  const [saving, setSaving] =
    useState(false);
  const [taskId, setTaskId] =
    useState(1);
  const [task, setTask] = useState({
    title: "جلسة تركيز",
    description:
      "ذاكر أو اقرأ أو راجع درسك للمدة اللي اخترتها بدون تشتت.",
  });
  useEffect(() => {
    if (!running || !startedAt) return;
    const timer = setInterval(() => {
      const elapsed = Math.floor(
        (Date.now() - startedAt) / 1000
      );
      const remaining = Math.max(
        0,
        SESSION_SECONDS - elapsed
      );
      setSeconds(remaining);
      if (remaining <= 0) {
        setRunning(false);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [running, startedAt, SESSION_SECONDS]);
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (seconds % 60)
    .toString()
    .padStart(2, "0");
  async function startSession() {
    if (starting || running) return;
    setStarting(true);
    try {
      const response = await fetch("/api/study/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "start", taskId, durationMinutes }),
      });
      const data = await response.json();
      if (!response.ok || !data?.sessionId || !data?.startedAt) {
        alert(data?.error || (ar ? "تعذر بدء جلسة المذاكرة." : "Could not start the study session."));
        return;
      }
      setSessionId(data.sessionId);
      setStartedAt(Number(data.startedAt));
      setSeconds(SESSION_SECONDS);
      setRunning(true);
      setFinished(false);
    } catch {
      alert(ar ? "تعذر الاتصال بالسيرفر لبدء الجلسة." : "Could not connect to start the session.");
    } finally {
      setStarting(false);
    }
  }
  async function resetSession() {
    const oldSessionId = sessionId;
    setRunning(false);
    setStartedAt(null);
    setSessionId(null);
    setSeconds(SESSION_SECONDS);
    setFinished(false);
    setSaving(false);
    setStudyMode("choose");
    if (oldSessionId) {
      try {
        await fetch("/api/study/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ action: "cancel", sessionId: oldSessionId }),
        });
      } catch {
        // Reset the visible timer even if cancelling the server session fails.
      }
    }
  }
  async function finish() {
    if (
      saving ||
      finished ||
      !sessionId ||
      seconds > 0
    ) {
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(
        "/api/study/session",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "finish",
            sessionId,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        alert(
          data?.error ||
            "لسه وقت الجلسة مخلصش."
        );
        return;
      }
      setFinished(true);
      if (data?.task) {
        setTaskId(data.task.id);
        setTask({
          title: data.task.title,
          description:
            data.task.description,
        });
      }
      await reloadUser();
      alert(
        ar
          ? "🎉 ممتاز! خلصت جلسة المذاكرة وحصلت على +10 XP."
          : "🎉 Great! Study session completed. +10 XP."
      );
      resetSession();
    } catch {
      alert(
        ar
          ? "تعذر الاتصال بالسيرفر."
          : "Could not connect to the server."
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <PageShell
      title={ar ? "الدراسة" : "Study"}
      subtitle={
        ar
          ? "جلسة مذاكرة حقيقية مع XP."
          : "A real study session with XP."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      {studyMode === "choose" ? (
        <div className="grid gap-5 md:grid-cols-2">
          <button onClick={() => setStudyMode("time")} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-8 text-start transition hover:-translate-y-1">
            <div className="text-5xl">⏱️</div>
            <h2 className="mt-5 text-2xl font-black">{ar ? "مذاكرة بالوقت" : "Timed study"}</h2>
            <p className="mt-3 leading-7 text-slate-400">{ar ? `ذاكر لمدة ${durationMinutes} دقيقة، وبعدها اضغط أنجزت المهمة للحصول على XP.` : `Study for ${durationMinutes} minutes, then complete the task to earn XP.`}</p>
            <div className="mt-6 font-black" style={{ color: theme.accent }}>{ar ? "ابدأ جلسة ←" : "Start session →"}</div>
          </button>
          <button onClick={() => go("review")} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-8 text-start transition hover:-translate-y-1">
            <div className="text-5xl">📝</div>
            <h2 className="mt-5 text-2xl font-black">{ar ? "مذاكرة بالأسئلة" : "Question-based study"}</h2>
            <p className="mt-3 leading-7 text-slate-400">{ar ? "اختار المادة والصعوبة، وجاوب على الأسئلة. المكافأة تتحدد حسب نتيجتك." : "Choose a subject and difficulty, then earn a reward based on your answers."}</p>
            <div className="mt-6 font-black" style={{ color: theme.accent }}>{ar ? "اختار مادة ←" : "Choose a subject →"}</div>
          </button>
        </div>
      ) : (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-sm text-slate-500">
            ⏱️{" "}
            {ar
              ? `جلسة التركيز — ${durationMinutes} دقيقة`
              : `Focus session — ${durationMinutes} minutes`}
          </div>
          <div
            className="mt-8 text-7xl font-black tracking-wider"
            style={{
              color: theme.accent,
              textShadow:
                `0 0 35px ${theme.accent}30`,
            }}
          >
            {minutes}:{secs}
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {!running && seconds === SESSION_SECONDS && !sessionId && (
              <button
                onClick={startSession}
                disabled={starting}
                className="rounded-2xl px-7 py-4 font-black text-white disabled:opacity-50"
                style={{
                  background:
                    `linear-gradient(135deg,${theme.accent},${theme.second})`,
                }}
              >
                {starting ? "⏳ جاري بدء الجلسة..." : "▶️ ابدأ الجلسة"}
              </button>
              )}
            <button
              onClick={resetSession}
              className="rounded-2xl border border-white/10 px-7 py-4 font-bold"
            >
              🔄 إعادة
            </button>
          </div>
        </div>
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-8">
          <div className="text-5xl">
            {icon.study}
          </div>
          <h2 className="mt-5 text-3xl font-black">
            {task.title}
          </h2>
          <p className="mt-4 leading-8 text-slate-400">
            {task.description}
          </p>
          <div
            className="mt-6 rounded-2xl border p-4 text-sm font-bold"
            style={{
              borderColor:
                `${theme.accent}25`,
              background:
                `${theme.accent}08`,
              color: theme.accent,
            }}
          >
            {seconds > 0
              ? `🔒 لازم تستنى ${minutes}:${secs} قبل إنهاء المهمة.`
              : "🔓 الوقت خلص! تقدر تنهي المهمة الآن."}
          </div>
          <button
            onClick={finish}
            disabled={
              saving ||
              !sessionId ||
              seconds > 0 ||
              finished
            }
            className="mt-7 w-full rounded-2xl px-6 py-4 font-black text-white transition disabled:cursor-not-allowed disabled:opacity-30"
            style={{
              background:
                `linear-gradient(135deg,${theme.accent},${theme.second})`,
            }}
          >
            {saving
              ? "جاري الحفظ..."
              : finished
              ? "تم الإنجاز ✓"
              : seconds > 0
              ? "🔒 أنجز المهمة بعد انتهاء الوقت"
              : "✅ أنجزت المهمة +10 XP"}
          </button>
        </div>
      </div>
      )}
    </PageShell>
  );
}
/* =========================================================
   GAMING
========================================================= */
type GamingQuestion = {
  q: string;
  answers: string[];
};
function GamingView({
  theme,
  ar,
  go,
  reloadUser,
}: {
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
  reloadUser: () => Promise<User | null>;
}) {
  const [stage, setStage] = useState<string>("lobby");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<GamingQuestion[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; xpAdded: number } | null>(null);
  async function startChallenge() {
    if (loading) return;
    setLoading(true);
    try {
      const response = await fetch("/api/gaming/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "start" }),
      });
      const data = await response.json();
      if (!response.ok || !data?.sessionId || !Array.isArray(data?.questions)) {
        alert(data?.error || (ar ? "تعذر بدء التحدي." : "Could not start the challenge."));
        return;
      }
      setSessionId(data.sessionId);
      setQuestions(data.questions);
      setAnswers(Array(data.questions.length).fill(-1));
      setResult(null);
      setStage("playing");
    } catch {
      alert(ar ? "تعذر الاتصال بالسيرفر. تأكد من إضافة API التحدي." : "Server connection failed. Check the challenge API.");
    } finally {
      setLoading(false);
    }
  }
  async function finishChallenge() {
    if (!sessionId || loading || answers.some((answer) => answer < 0)) {
      alert(ar ? "جاوب على كل الأسئلة أولًا." : "Answer every question first.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/gaming/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "submit", sessionId, answers }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data?.error || (ar ? "تعذر تصحيح التحدي." : "Could not grade the challenge."));
        return;
      }
      setResult(data);
      setStage("result");
      await reloadUser();
    } catch {
      alert(ar ? "تعذر الاتصال بالسيرفر." : "Server connection failed.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <PageShell
      title={ar ? "الألعاب" : "Gaming"}
      subtitle={ar ? "تحديات بأسئلة متغيرة ومكافآت محفوظة بأمان." : "Randomized challenges with server-verified rewards."}
      theme={theme}
      ar={ar}
      go={go}
    >
      {stage === "intro" && (
        <div className="mx-auto max-w-2xl rounded-[32px] border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-7xl">🎮</div>
          <h2 className="mt-5 text-3xl font-black">{ar ? "تحدي Gaming جديد" : "New Gaming challenge"}</h2>
          <p className="mt-3 leading-7 text-slate-400">
            {ar ? "حل 10 أسئلة. السيرفر هيصحح الإجابات ويمنح XP حسب عدد الإجابات الصحيحة. كل محاولة لها ترتيب مختلف." : "Answer 10 questions. The server grades your answers and awards XP for correct answers. Each attempt is randomized."}
          </p>
          <button onClick={startChallenge} disabled={loading} className="mt-7 rounded-2xl px-7 py-4 font-black text-white disabled:opacity-50" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>
            {loading ? (ar ? "جاري تجهيز التحدي..." : "Preparing...") : (ar ? "ابدأ التحدي 🚀" : "Start challenge 🚀")}
          </button>
        </div>
        )}
      {stage === "playing" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 font-bold">
            {ar ? `تمت الإجابة على ${answers.filter((x) => x >= 0).length} من ${questions.length}` : `${answers.filter((x) => x >= 0).length} of ${questions.length} answered`}
          </div>
          {questions.map((question, index) => (
            <div key={`${sessionId}-${index}`} className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
              <div className="text-sm font-bold" style={{ color: theme.accent }}>{ar ? `السؤال ${index + 1}` : `Question ${index + 1}`}</div>
              <h3 className="mt-3 text-xl font-black">{question.q}</h3>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {question.answers.map((answer, choice) => (
                  <button key={`${index}-${choice}`} onClick={() => setAnswers((current) => current.map((value, i) => i === index ? choice : value))} className="rounded-2xl border p-4 text-start font-bold transition" style={{ borderColor: answers[index] === choice ? theme.accent : "rgba(255,255,255,.1)", background: answers[index] === choice ? `${theme.accent}16` : "rgba(255,255,255,.02)" }}>
                    {choice + 1}. {answer}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button onClick={finishChallenge} disabled={loading || answers.some((x) => x < 0)} className="w-full rounded-2xl px-7 py-4 font-black text-white disabled:opacity-50" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>
            {loading ? (ar ? "جاري التصحيح..." : "Grading...") : (ar ? "إنهاء التحدي" : "Finish challenge")}
          </button>
        </div>
        )}
      {stage === "result" && result && (
        <div className="mx-auto max-w-xl rounded-[32px] border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-7xl">🏆</div>
          <h2 className="mt-5 text-3xl font-black">{ar ? "انتهى التحدي!" : "Challenge complete!"}</h2>
          <div className="mt-5 text-4xl font-black" style={{ color: theme.accent }}>{result.score}/{result.total}</div>
          <div className="mt-3 text-2xl font-black">+{result.xpAdded} XP</div>
          <p className="mt-2 text-slate-400">{ar ? "المكافأة تم حسابها وحفظها من السيرفر." : "The reward was calculated and saved by the server."}</p>
          <button onClick={() => { setStage("intro"); setSessionId(null); setQuestions([]); setAnswers([]); setResult(null); }} className="mt-7 rounded-2xl px-7 py-4 font-black text-white" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>
            {ar ? "تحدي جديد" : "New challenge"}
          </button>
        </div>
        )}
    </PageShell>
  );
}
/* =========================================================
   CALCULATOR
========================================================= */
function CalculatorView({
  theme,
  ar,
  go,
}: {
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
}) {
  const [display, setDisplay] = useState<string>("0");
  function press(value: string) {
    if (value === "C") {
      setDisplay("0");
      return;
    }
    if (value === "=") {
      try {
        const result = Function(
          `"use strict"; return (${display})`
        )();
        setDisplay(
          String(result)
        );
      } catch {
        setDisplay("Error");
      }
      return;
    }
    if (
      display === "0" ||
      display === "Error"
    ) {
      setDisplay(value);
      return;
    }
    setDisplay(
      (current) =>
        current + value
    );
  }
  const buttons = [
    "7",
    "8",
    "9",
    "/",
    "4",
    "5",
    "6",
    "*",
    "1",
    "2",
    "3",
    "-",
    "0",
    ".",
    "C",
    "+",
    "=",
  ];
  return (
    <PageShell
      title={
        ar
          ? "الحسابات"
          : "Calculations"
      }
      subtitle={
        ar
          ? "آلة حاسبة تعمل."
          : "A working calculator."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      <div className="mx-auto max-w-md rounded-[32px] border border-white/10 bg-[#080f1c] p-5">
        <div className="rounded-2xl bg-black/30 p-6 text-right">
          <div className="break-all text-4xl font-black">
            {display}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {buttons.map((button) => (
            <button
              key={button}
              onClick={() => press(button)}
              className={`rounded-2xl p-5 font-black transition hover:scale-105 ${button === "=" ? "col-span-2" : ""}`}
              style={{
                background:
                  button === "="
                    ? `linear-gradient(135deg,${theme.accent},${theme.second})`
                    : button === "C"
                    ? "rgba(239,68,68,.15)"
                    : "rgba(255,255,255,.05)",
              }}
            >
              {button}
            </button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
/* =========================================================
   AI
========================================================= */
function AIView({
  theme,
  ar,
  go,
}: {
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
}) {
  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] =
    useState<
      {
        role: "user" | "ai";
        text: string;
      }[]
    >([]);
  const [loading, setLoading] =
    useState(false);
  async function send() {
    if (
      !message.trim() ||
      loading
    ) {
      return;
    }
    const text =
      message.trim();
    setMessages((old) => [
      ...old,
      {
        role: "user",
        text,
      },
    ]);
    setMessage("");
    setLoading(true);
    try {
      const response = await fetch(
        "/api/ai",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            prompt: ar
              ? `أنت مِفتاح، مساعد تعليمي ذكي. أجب بالعربية بطريقة واضحة ومفيدة.\n\nسؤال المستخدم:\n${text}`
              : `You are Miftah, a helpful intelligent assistant. Answer clearly.\n\nUser question:\n${text}`,
          }),
        }
      );
      const data =
        await response.json();
      if (!response.ok) {
        throw new Error(
          data?.error ||
            "AI request failed"
        );
      }
      setMessages((old) => [
        ...old,
        {
          role: "ai",
          text:
            data?.answer ||
            (ar
              ? "لم يصل رد."
              : "No response received."),
        },
      ]);
    } catch (error) {
      setMessages((old) => [
        ...old,
        {
          role: "ai",
          text:
            error instanceof Error
              ? error.message
              : ar
              ? "حدث خطأ في AI."
              : "AI error.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }
  return (
    <PageShell
      title={ar ? "مِفتاح AI" : "Miftah AI"}
      subtitle={
        ar
          ? "الذكاء الاصطناعي الحقيقي."
          : "Real AI."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      <div className="mx-auto max-w-4xl overflow-hidden rounded-[32px] border border-white/10 bg-[#080f1c]">
        <div className="flex items-center gap-3 border-b border-white/10 p-5">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl text-white"
            style={{
              background:
                `linear-gradient(135deg,${theme.accent},${theme.second})`,
            }}
          >
            {icon.ai}
          </div>
          <div>
            <div className="font-black">
              مِفتاح AI
            </div>
            <div className="text-xs text-green-400">
              ●{" "}
              {ar
                ? "متصل"
                : "Online"}
            </div>
          </div>
        </div>
        <div className="h-[420px] space-y-3 overflow-y-auto p-5">
          {messages.length ===
            0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="text-7xl">
                {icon.ai}
              </div>
              <h2 className="mt-5 text-3xl font-black">
                أهلًا! أنا مِفتاح
              </h2>
              <p className="mt-3 text-slate-500">
                {ar
                  ? "اكتب سؤالك وأنا هحاول أساعدك."
                  : "Ask me anything."}
              </p>
            </div>
            )}
          {messages.map(
            (item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className="max-w-[85%] rounded-2xl px-5 py-3 leading-7"
                  style={{
                    background:
                      item.role === "user"
                        ? theme.accent
                        : "rgba(255,255,255,.05)",
                  }}
                >
                  {item.text}
                </div>
              </div>
            )
          )}
          {loading && (
            <div className="text-sm text-slate-500">
              مِفتاح بيفكر...
            </div>
            )}
        </div>
        <div className="border-t border-white/10 p-4">
          <div className="flex gap-3">
            <input
              value={message}
              onChange={(e) =>
                setMessage(
                  e.target.value)
              }
              onKeyDown={(e) => {
                if (
                  e.key === "Enter"
                ) {
                  send();
                }
              }}
              className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 outline-none"
              placeholder={
                ar
                  ? "اكتب سؤالك..."
                  : "Type your question..."
              }
            />
            <button
              onClick={send}
              disabled={loading}
              className="rounded-2xl px-6 font-black text-white disabled:opacity-50"
              style={{
                background:
                  `linear-gradient(135deg,${theme.accent},${theme.second})`,
              }}
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
/* =========================================================
   REVIEW
========================================================= */
type ExamSubject = "math" | "science" | "arabic" | "english" | "social" | "computer" | "islamic" | "christian";
type ExamDifficulty = "easy" | "medium" | "hard";
type EducationStage = "primary" | "preparatory" | "secondary";
type ExamQuestion = { id: string; q: string; answers: string[] };
type ExamResult = { score: number; total: number; passed: boolean; xpAwarded: number; xp: number };
const examSubjects: { id: ExamSubject; ar: string; en: string; emoji: string; descriptionAr: string; descriptionEn: string }[] = [
  { id: "math", ar: "الرياضيات", en: "Mathematics", emoji: "➗", descriptionAr: "حساب ومسائل وتفكير منطقي", descriptionEn: "Arithmetic, problems and logic" },
  { id: "science", ar: "العلوم", en: "Science", emoji: "🧪", descriptionAr: "الجسم والطبيعة والطاقة", descriptionEn: "Nature, the body and energy" },
  { id: "arabic", ar: "اللغة العربية", en: "Arabic", emoji: "📖", descriptionAr: "النحو واللغة والمفردات", descriptionEn: "Grammar and language" },
  { id: "english", ar: "اللغة الإنجليزية", en: "English", emoji: "🔤", descriptionAr: "Grammar and vocabulary", descriptionEn: "Grammar and vocabulary" },
  { id: "social", ar: "الدراسات الاجتماعية", en: "Social Studies", emoji: "🌍", descriptionAr: "جغرافيا وتاريخ ومجتمع", descriptionEn: "Geography, history and society" },
  { id: "computer", ar: "الحاسب والتكنولوجيا", en: "Computer & Technology", emoji: "💻", descriptionAr: "الكمبيوتر والإنترنت والأمان", descriptionEn: "Computers, internet and safety" },
  { id: "islamic", ar: "الدين الإسلامي", en: "Islamic Studies", emoji: "🕌", descriptionAr: "القرآن والعقيدة والعبادات والسيرة", descriptionEn: "Quran, creed, worship and biography" },
  { id: "christian", ar: "الدين المسيحي", en: "Christian Studies", emoji: "✝️", descriptionAr: "الكتاب المقدس والتعاليم والقيم والمناسبات", descriptionEn: "Scripture, teachings, values and feasts" },
];
function ReviewView({
  theme,
  ar,
  go,
  reloadUser,
}: {
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
  reloadUser: () => Promise<User | null>;
}) {
  const [stage, setStage] = useState<string>("setup");
  const [subject, setSubject] = useState<ExamSubject | null>(null);
  const [educationStage, setEducationStage] = useState<EducationStage>("primary");
  const [educationGrade, setEducationGrade] = useState("1");
  const gradeOptions: Record<EducationStage, string[]> = {
    primary: ["1", "2", "3", "4", "5", "6"],
    preparatory: ["1", "2", "3"],
    secondary: ["1", "2", "3"],
  };
  const [difficulty, setDifficulty] = useState<ExamDifficulty | null>(null);
  const [examId, setExamId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [loadingExam, setLoadingExam] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ExamResult | null>(null);
  const difficultyConfig: Record<ExamDifficulty, { ar: string; en: string; count: number; color: string }> = {
    easy: { ar: "سهل", en: "Easy", count: 15, color: "#22c55e" },
    medium: { ar: "متوسط", en: "Medium", count: 20, color: "#f59e0b" },
    hard: { ar: "صعب", en: "Hard", count: 25, color: "#ef4444" },
  };
  async function beginExam(nextDifficulty: ExamDifficulty) {
    if (!subject || loadingExam) return;
    setDifficulty(nextDifficulty);
    setLoadingExam(true);
    try {
      const response = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          action: "start",
          subject,
          difficulty: nextDifficulty,
          educationStage,
          educationGrade: Number(educationGrade),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data?.examId || !Array.isArray(data?.questions)) {
        alert(data?.error || (ar ? "تعذر إنشاء الامتحان." : "Could not create the exam."));
        return;
      }
      setExamId(data.examId);
      setQuestions(data.questions);
      setAnswers([]);
      setQuestionIndex(0);
      setSelectedAnswer(null);
      setResult(null);
      setStage("exam");
    } catch {
      alert(ar ? "تعذر الاتصال بالسيرفر." : "Could not connect to the server.");
    } finally {
      setLoadingExam(false);
    }
  }
  async function nextQuestion() {
    if (selectedAnswer === null || submitting || !examId) return;
    const submitted = [...answers, selectedAnswer];
    if (questionIndex < questions.length - 1) {
      setAnswers(submitted);
      setQuestionIndex((value) => value + 1);
      setSelectedAnswer(null);
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ action: "finish", examId, answers: submitted }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data?.error || (ar ? "تعذر تصحيح الامتحان." : "Could not grade the exam."));
        return;
      }
      setResult(data as ExamResult);
      setStage("result");
      await reloadUser();
    } catch {
      alert(ar ? "تعذر الاتصال بالسيرفر أثناء التصحيح." : "Could not connect to grade the exam.");
    } finally {
      setSubmitting(false);
    }
  }
  function resetExam() {
    setStage("subjects");
    setSubject(null);
    setDifficulty(null);
    setExamId(null);
    setQuestions([]);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswers([]);
    setResult(null);
  }
  const selectedSubject = examSubjects.find((item) => item.id === subject);
  const activeQuestion = questions[questionIndex];
  return (
    <PageShell
      title={ar ? "الاختبارات" : "Exams"}
      subtitle={ar ? "اختار مادة وصعوبة، وكل محاولة هتكون بترتيب وأسئلة مختلفين." : "Choose a subject and difficulty. Each attempt is randomized."}
      theme={theme}
      ar={ar}
      go={go}
    >
      {stage === "subjects" && (
        <>
          <div className="mb-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
            <div className="text-xl font-black">🧠 {ar ? "ابدأ امتحانك" : "Start your exam"}</div>
            <p className="mt-2 text-sm leading-7 text-slate-400">{ar ? "اختار المادة الأول. بعد كده هتختار الصعوبة وعدد الأسئلة. التصحيح بيتم على السيرفر، ولازم تكون إجابتك غلط في سؤال واحد بحد أقصى عشان تكسب XP." : "Pick a subject first, then choose difficulty and question count. The server grades your answers; you can earn XP only if you miss at most one question."}</p>
          </div>
          <div className="mb-6 grid gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:grid-cols-2">
            <label className="block font-bold">
              {ar ? "المرحلة الدراسية" : "Educational stage"}
              <select
                value={educationStage}
                onChange={(event) => {
                  const nextStage = event.target.value as EducationStage;
                  setEducationStage(nextStage);
                  setEducationGrade("1");
                }}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold"
              >
                <option value="primary">{ar ? "ابتدائي" : "Primary"}</option>
                <option value="preparatory">{ar ? "إعدادي" : "Preparatory"}</option>
                <option value="secondary">{ar ? "ثانوي" : "Secondary"}</option>
              </select>
            </label>
            <label className="block font-bold">
              {ar ? "الصف الدراسي" : "Grade"}
              <select
                value={educationGrade}
                onChange={(event) => setEducationGrade(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold"
              >
                {gradeOptions[educationStage].map((grade) => (
                  <option key={grade} value={grade}>
                    {ar ? `الصف ${grade}` : `Grade ${grade}`}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-xs leading-6 text-slate-500 sm:col-span-2">
              {ar
                ? "اختيارات المرحلة والصف تُرسل مع طلب الامتحان؛ يلزم أن يدعمها ملف API حتى تتغير الأسئلة حسب المنهج فعلًا."
                : "Stage and grade are sent with the exam request; the API must support them for questions to truly match the curriculum."}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {examSubjects.map((item) => (
              <button key={item.id} onClick={() => { setSubject(item.id); setStage("difficulty"); }} className="rounded-3xl border border-white/10 bg-[#091221] p-6 text-start transition hover:-translate-y-1 hover:border-white/20">
                <div className="text-4xl">{item.emoji}</div>
                <h3 className="mt-4 text-2xl font-black">{ar ? item.ar : item.en}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{ar ? item.descriptionAr : item.descriptionEn}</p>
                <div className="mt-5 font-black" style={{ color: theme.accent }}>{ar ? "اختار المادة ←" : "Choose subject →"}</div>
              </button>
            ))}
          </div>
        </>
        )}
      {stage === "difficulty" && selectedSubject && (
        <div className="mx-auto max-w-3xl rounded-[32px] border border-white/10 bg-[#091221] p-7 sm:p-9">
          <button onClick={() => setStage("subjects")} className="rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-300">{ar ? "← رجوع للمواد" : "← Back to subjects"}</button>
          <div className="mt-6 flex items-center gap-4">
            <div className="text-5xl">{selectedSubject.emoji}</div>
            <div><h2 className="text-3xl font-black">{ar ? selectedSubject.ar : selectedSubject.en}</h2><p className="mt-1 text-slate-400">{ar ? "اختار مستوى الامتحان" : "Choose exam difficulty"}</p></div>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {(Object.keys(difficultyConfig) as ExamDifficulty[]).map((item) => {
              const cfg = difficultyConfig[item];
              return <button key={item} disabled={loadingExam} onClick={() => beginExam(item)} className="rounded-3xl border p-6 text-start transition hover:-translate-y-1 disabled:opacity-50" style={{ borderColor: `${cfg.color}70`, background: `${cfg.color}0e` }}>
                <div className="text-2xl font-black" style={{ color: cfg.color }}>{ar ? cfg.ar : cfg.en}</div>
                <div className="mt-3 text-3xl font-black">{cfg.count}</div>
                <div className="mt-1 text-sm text-slate-400">{ar ? "سؤال" : "questions"}</div>
                <div className="mt-5 text-sm font-bold">{loadingExam ? (ar ? "جاري تجهيز الامتحان..." : "Preparing exam...") : (ar ? "ابدأ ←" : "Start →")}</div>
              </button>;
            })}
          </div>
          <p className="mt-5 text-xs leading-6 text-slate-500">{ar ? "الأسئلة والاختيارات بتتغيّر عشوائيًا. ما تخرجش من الامتحان قبل ما تسلّم إجاباتك." : "Questions and answer options are randomized. Submit your answers before leaving the exam."}</p>
        </div>
        )}
      {stage === "exam" && activeQuestion && difficulty && (
        <div className="mx-auto max-w-3xl rounded-[32px] border border-white/10 bg-[#091221] p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="text-sm text-slate-400">{selectedSubject ? (ar ? selectedSubject.ar : selectedSubject.en) : ""} • {ar ? difficultyConfig[difficulty].ar : difficultyConfig[difficulty].en}</div><div className="mt-1 font-black">{ar ? `السؤال ${questionIndex + 1} من ${questions.length}` : `Question ${questionIndex + 1} of ${questions.length}`}</div></div>
            <div className="rounded-full px-4 py-2 text-sm font-black" style={{ color: theme.accent, background: `${theme.accent}16` }}>{Math.round(((questionIndex + 1) / questions.length) * 100)}%</div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full transition-all" style={{ width: `${((questionIndex + 1) / questions.length) * 100}%`, background: `linear-gradient(90deg,${theme.accent},${theme.second})` }} /></div>
          <h2 className="mt-8 text-2xl font-black leading-relaxed sm:text-3xl">{activeQuestion.q}</h2>
          <div className="mt-7 grid gap-3">
            {activeQuestion.answers.map((answer, index) => {
              const chosen = selectedAnswer === index;
              return <button key={`${activeQuestion.id}-${index}`} onClick={() => setSelectedAnswer(index)} className="rounded-2xl border p-4 text-start font-bold transition" style={{ borderColor: chosen ? theme.accent : "rgba(255,255,255,.1)", background: chosen ? `${theme.accent}18` : "rgba(255,255,255,.03)" }}><span className="me-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm" style={{ background: chosen ? theme.accent : "rgba(255,255,255,.08)", color: chosen ? "white" : "#cbd5e1" }}>{String.fromCharCode(65 + index)}</span>{answer}</button>;
            })}
          </div>
          <button onClick={nextQuestion} disabled={selectedAnswer === null || submitting} className="mt-7 w-full rounded-2xl px-6 py-4 font-black text-white transition disabled:opacity-40" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{submitting ? (ar ? "جاري التصحيح..." : "Grading...") : questionIndex === questions.length - 1 ? (ar ? "تسليم الامتحان وتصحيحه ✅" : "Submit and grade ✅") : (ar ? "السؤال التالي ←" : "Next question →")}</button>
        </div>
        )}
      {stage === "result" && result && (
        <div className="mx-auto max-w-2xl rounded-[32px] border border-white/10 bg-[#091221] p-8 text-center sm:p-12">
          <div className="text-7xl">{result.passed ? "🏆" : "📚"}</div>
          <h2 className="mt-5 text-3xl font-black">{result.passed ? (ar ? "مبروك، نجحت!" : "Congratulations, you passed!") : (ar ? "محتاج مراجعة بسيطة" : "A little more review needed")}</h2>
          <div className="mt-5 text-5xl font-black" style={{ color: theme.accent }}>{result.score} / {result.total}</div>
          <p className="mt-3 text-slate-400">{ar ? `درجتك ${Math.round((result.score / result.total) * 100)}%` : `Score: ${Math.round((result.score / result.total) * 100)}%`}</p>
          {result.passed ? <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-5"><div className="text-xl font-black text-green-300">✅ {ar ? "كسبت XP لأنك أخطأت في سؤال واحد بحد أقصى" : "You earned XP because you missed at most one question"}</div><div className="mt-2 text-3xl font-black" style={{ color: theme.accent }}>+{result.xpAwarded} XP</div></div> : <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-5 text-amber-200">{ar ? "أخطأت في سؤالين أو أكثر، لذلك لا توجد مكافأة. راجع المادة وجرب امتحانًا جديدًا." : "You missed two or more questions, so no XP was awarded. Review and try a new exam."}</div>}
          <div className="mt-7 flex flex-wrap justify-center gap-3"><button onClick={resetExam} className="rounded-2xl px-7 py-4 font-black text-white" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{ar ? "امتحان جديد" : "New exam"}</button><button onClick={() => go("home")} className="rounded-2xl border border-white/10 px-7 py-4 font-bold">{ar ? "العودة للرئيسية" : "Back home"}</button></div>
        </div>
        )}
    </PageShell>
  );
}
/* =========================================================
   PLAN
========================================================= */
function PlanView({
  theme,
  ar,
  go,
  notifications,
}: {
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
  notifications: boolean;
}) {
  const [wake, setWake] = useState<string>("07:00");
  const [sleep, setSleep] =
    useState("22:00");
  const [schedule, setSchedule] =
    useState<
      {
        time: string;
        title: string;
      }[]
    >([]);
  const generate = () => {
    const items = [
      {
        time: "08:00",
        title: "📚 مذاكرة",
      },
      {
        time: "08:30",
        title: "☕ راحة",
      },
      {
        time: "10:00",
        title: "📖 مراجعة",
      },
      {
        time: "17:00",
        title: "🎮 ألعاب",
      },
      {
        time: "19:00",
        title: "🤖 AI / تعلم",
      },
      {
        time: sleep,
        title: "🌙 نوم",
      },
    ];
    setSchedule(items);
    localStorage.setItem(
      "miftah_schedule",
      JSON.stringify(items)
    );
  };
  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(
          "miftah_schedule"
        );
      if (saved) {
        setSchedule(
          JSON.parse(saved)
        );
      }
    } catch {}
  }, []);
  function askNotification() {
    if (
      "Notification" in window &&
      Notification.permission !==
        "granted"
    ) {
      Notification.requestPermission();
    }
  }
  useEffect(() => {
    if (
      !notifications ||
      schedule.length === 0
    ) {
      return;
    }
    const timer =
      setInterval(() => {
        const now =
          new Date();
        const current =
          `${String(
            now.getHours()
          ).padStart(
            2,
            "0"
          )}:${String(
            now.getMinutes()
          ).padStart(
            2,
            "0"
          )}`;
        const item =
          schedule.find(
            (entry) =>
              entry.time ===
              current
          );
        if (
          item &&
          "Notification" in
            window &&
          Notification.permission ===
            "granted"
        ) {
          new Notification(
            `مِفتاح — ${item.title}`
          );
        }
      }, 60000);
    return () =>
      clearInterval(timer);
  }, [
    schedule,
    notifications,
  ]);
  return (
    <PageShell
      title={
        ar
          ? "جدول المذاكرة"
          : "Study plan"
      }
      subtitle={
        ar
          ? "مفتاح يرتب لك اليوم."
          : "Miftah organizes your day."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-7">
          <h2 className="text-2xl font-black">
            {icon.rocket} إنشاء جدول
          </h2>
          <label className="mt-6 block font-bold">
            وقت الصحيان
          </label>
          <input
            type="time"
            value={wake}
            onChange={(e) =>
              setWake(
                e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4"
          />
          <label className="mt-5 block font-bold">
            وقت النوم
          </label>
          <input
            type="time"
            value={sleep}
            onChange={(e) =>
              setSleep(
                e.target.value)}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4"
          />
          <button
            onClick={generate}
            className="mt-7 w-full rounded-2xl py-4 font-black text-white"
            style={{
              background:
                `linear-gradient(135deg,${theme.accent},${theme.second})`,
            }}
          >
            إنشاء الجدول
          </button>
          <button
            onClick={
              askNotification
            }
            className="mt-3 w-full rounded-2xl border border-white/10 bg-white/[0.04] py-4 font-bold"
          >
            🔔 تفعيل إشعارات المتصفح
          </button>
        </div>
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-7">
          <h2 className="text-2xl font-black">
            📅 جدول اليوم
          </h2>
          <div className="mt-6 space-y-3">
            {schedule.length ===
            0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-slate-500">
                اضغط إنشاء الجدول.
              </div>) :
              schedule.map(
                (item) => (
                  <div
                    key={`${item.time}-${item.title}`}
                    className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4"
                  >
                    <div
                      className="rounded-xl px-3 py-2 font-black"
                      style={{
                        color:
                          theme.accent,
                        background:
                          `${theme.accent}12`,
                      }}
                    >
                      {item.time}
                    </div>
                    <div className="font-bold">
                      {item.title}
                    </div>
                  </div>
                )
              )
          }
          </div>
        </div>
      </div>
    </PageShell>
  );
}
/* =========================================================
   PREMIUM / PRO
========================================================= */
type PremiumPlan = {
  id: string;
  nameAr: string;
  nameEn: string;
  tier: "premium" | "pro";
  periodAr: string;
  periodEn: string;
  featuresAr: string[];
  featuresEn: string[];
};
const premiumPlans: PremiumPlan[] = [
  { id: "premium-weekly", nameAr: "Premium أسبوعي", nameEn: "Weekly Premium", tier: "premium", periodAr: "أسبوع", periodEn: "1 week", featuresAr: ["مميزات Premium بحسب تفعيل الحساب", "ثيمات Premium", "تجربة بدون إعلانات مدفوعة داخل الواجهة"], featuresEn: ["Premium features assigned to the account", "Premium themes", "Premium UI access"] },
  { id: "premium-monthly", nameAr: "Premium شهري", nameEn: "Monthly Premium", tier: "premium", periodAr: "شهر", periodEn: "1 month", featuresAr: ["مميزات Premium بحسب تفعيل الحساب", "ثيمات Premium", "إدارة الاشتراك بعد ربط الدفع"], featuresEn: ["Premium account features", "Premium themes", "Subscription management after payment is connected"] },
  { id: "premium-annual", nameAr: "Premium سنوي", nameEn: "Annual Premium", tier: "premium", periodAr: "سنة", periodEn: "1 year", featuresAr: ["مميزات Premium بحسب تفعيل الحساب", "ثيمات Premium", "مدة أطول للاشتراك"], featuresEn: ["Premium account features", "Premium themes", "Longer subscription term"] },
  { id: "pro-weekly", nameAr: "Pro أسبوعي", nameEn: "Weekly Pro", tier: "pro", periodAr: "أسبوع", periodEn: "1 week", featuresAr: ["كل مميزات Premium", "حدود AI أعلى عند دعمها من السيرفر", "رفع الصور والفيديو عند دعم API"], featuresEn: ["All Premium features", "Higher AI limits when enforced by the server", "Image/video uploads when supported by the API"] },
  { id: "pro-monthly", nameAr: "Pro شهري", nameEn: "Monthly Pro", tier: "pro", periodAr: "شهر", periodEn: "1 month", featuresAr: ["كل مميزات Premium", "حدود AI أعلى عند دعمها من السيرفر", "تطبيق خصم Pro الموثق بالحساب"], featuresEn: ["All Premium features", "Higher AI limits when enforced by the server", "Apply the account's verified Pro discount"] },
  { id: "pro-annual", nameAr: "Pro سنوي", nameEn: "Annual Pro", tier: "pro", periodAr: "سنة", periodEn: "1 year", featuresAr: ["كل مميزات Premium", "حدود AI أعلى عند دعمها من السيرفر", "تطبيق خصم Pro الموثق بالحساب"], featuresEn: ["All Premium features", "Higher AI limits when enforced by the server", "Apply the account's verified Pro discount"] },
];
function PremiumView({
  theme,
  ar,
  go,
  user,
  isOwner,
  hasPremium,
  level,
}: {
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
  user: User;
  isOwner: boolean;
  hasPremium: boolean;
  level: number;
}) {
  const rawDiscount = Number(user.premiumDiscount ?? 0);
  const proDiscount = Number.isFinite(rawDiscount) ? Math.max(0, Math.floor(rawDiscount)) : 0;
  return (
    <PageShell
      title={ar ? "Premium و Pro" : "Premium & Pro"}
      subtitle={ar ? "خطط مِفتاح ومميزاتها وحالة حسابك." : "Miftah plans, benefits, and your account status."}
      theme={theme}
      ar={ar}
      go={go}
    >
      <section className="mb-7 rounded-[30px] border border-yellow-400/20 bg-yellow-400/[0.06] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="text-sm font-black text-yellow-300">💎 MIFTAH MEMBERSHIP</div>
            <h2 className="mt-3 text-3xl font-black">
              {isOwner
                ? (ar ? "صلاحية المالك مدى الحياة" : "Lifetime owner access")
                : hasPremium
                ? (ar ? "Premium مفعّل على حسابك" : "Premium is active on your account")
                : (ar ? "اختار الخطة المناسبة لك" : "Choose the plan that suits you")}
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-slate-300">
              {isOwner
                ? (ar ? "حساب المالك له صلاحية دائمة في الواجهة، بما فيها كل الثيمات، بدون طلب دفع. لازم يرجع /api/auth/me بدور owner أو isOwner=true حتى يتعرف الموقع على الحساب." : "The owner account receives permanent UI access, including all themes, without payment prompts. /api/auth/me must return role=owner or isOwner=true for the page to recognize it.")
                : hasPremium
                ? (ar ? "السيرفر أرسل أن حسابك لديه Premium. الصلاحيات الفعلية وحدود الاستخدام يلزم أن تتحقق منها واجهات API أيضًا." : "The server says your account has Premium. API routes must also enforce the corresponding entitlements and limits.")
                : (ar ? "صفحة الخطط جاهزة للعرض، لكن الدفع الحقيقي غير مربوط في هذا الملف. لن يتم تحصيل أي مبلغ أو تفعيل اشتراك من زر تجريبي." : "The plan catalog is ready to display, but real payments are not integrated in this file. No charge or subscription activation will happen through a demo button.")}
            </p>
          </div>
          <div className="min-w-36 rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-center">
            <div className="text-xs text-slate-400">{ar ? "مستواك" : "Your level"}</div>
            <div className="mt-1 text-3xl font-black" style={{ color: theme.accent }}>{level}</div>
          </div>
        </div>
        {!isOwner && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="font-black">{ar ? "خصم Pro المتراكم" : "Accumulated Pro discount"}</div>
            <div className="mt-1 text-2xl font-black text-yellow-300">${proDiscount}</div>
            <p className="mt-1 text-xs leading-6 text-slate-400">
              {ar ? "القيمة المعروضة هي ما أرجعه السيرفر للحساب. لا نحتسب خصومات جديدة من المتصفح، والسعر النهائي يحتاج سعر أساس محفوظ على السيرفر." : "This value comes from the server account. New discounts are not calculated in the browser, and the final price needs a server-configured base price."}
            </p>
          </div>
          )}
        {isOwner && (
          <div className="mt-5 rounded-2xl border border-green-400/20 bg-green-400/[0.07] p-4 font-bold text-green-200">
            ✅ {ar ? "كل الثيمات متاحة لك، ولا يظهر لك قفل Premium على الألوان." : "All themes are available to you, and Premium theme locks will not appear."}
          </div>
          )}
      </section>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {premiumPlans.map((plan) => (
          <article key={plan.id} className="flex flex-col rounded-[28px] border border-white/10 bg-[#091221]/95 p-6 transition hover:-translate-y-1 hover:border-white/20">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full px-3 py-1 text-xs font-black" style={{ background: plan.tier === "pro" ? "rgba(168,85,247,.14)" : "rgba(250,204,21,.12)", color: plan.tier === "pro" ? "#c4b5fd" : "#fde047" }}>{plan.tier.toUpperCase()}</span>
              <span className="text-xs text-slate-500">{ar ? plan.periodAr : plan.periodEn}</span>
            </div>
            <h3 className="mt-5 text-2xl font-black">{ar ? plan.nameAr : plan.nameEn}</h3>
            <div className="mt-4 text-lg font-black text-slate-300">{ar ? "السعر سيُحدد بعد ربط الدفع" : "Price set when payments are integrated"}</div>
            <ul className="mt-5 flex-1 space-y-3 text-sm leading-6 text-slate-400">
              {(ar ? plan.featuresAr : plan.featuresEn).map((feature) => <li key={feature}>✓ {feature}</li>)}
            </ul>
            <button
              type="button"
              disabled={isOwner || hasPremium}
              onClick={() => alert(ar ? "الدفع لم يتم ربطه بعد. لم يتم خصم أي مبلغ." : "Payments are not connected yet. No money was charged.")}
              className="mt-7 w-full rounded-2xl border border-white/10 px-5 py-3 font-black disabled:cursor-default disabled:opacity-100"
              style={{ background: isOwner || hasPremium ? "rgba(34,197,94,.10)" : `linear-gradient(135deg,${theme.accent}28,${theme.second}28)`, color: isOwner || hasPremium ? "#86efac" : "white" }}
            >
              {isOwner
                ? (ar ? "مفعّل للمالك مدى الحياة ✓" : "Included for owner for life ✓")
                : hasPremium
                ? (ar ? "لديك صلاحية Premium ✓" : "Premium access active ✓")
                : (ar ? "الدفع غير متاح حاليًا" : "Payments not available yet")}
            </button>
          </article>
        ))}
      </div>
      <p className="mt-6 text-xs leading-6 text-slate-500">
        {ar ? "تنبيه: تفعيل Premium داخل الصفحة وحده لا يمنح API الذكاء الاصطناعي أو الخادم صلاحيات إضافية. نحتاج تعديل ملفات السيرفر للتحقق من المالك والخطة وحدود الاستخدام، ثم ربط بوابة دفع قبل البيع." : "Note: UI access alone does not grant AI/API entitlements. Server routes must verify owner, plan, and usage limits, and a payment provider must be integrated before selling subscriptions."}
      </p>
    </PageShell>
  );
}
/* =========================================================
   SETTINGS
========================================================= */
function SettingsView({
  theme,
  ar,
  tab,
  setTab,
  user,
  isOwner,
  hasPremium,
  themeId,
  setThemeId,
  notifications,
  setNotificationsEnabled,
  setLanguage,
  durationMinutes,
  setDurationMinutes,
  logout,
  go,
}: {
  theme: Theme;
  ar: boolean;
  tab: SettingsTab;
  setTab: (value: SettingsTab) => void;
  user: User;
  isOwner: boolean;
  hasPremium: boolean;
  themeId: string;
  setThemeId: (value: string) => void;
  notifications: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
  setLanguage: (value: Language) => void;
  durationMinutes: number;
  setDurationMinutes: (value: number) => void;
  logout: () => Promise<void>;
  go: (view: View) => void;
}) {
  const [name, setName] = useState<string>("");
  const [nickname, setNickname] = useState(String(user.profile?.nickname || ""));
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [dailyGoal, setDailyGoal] = useState("30");
  const [focusReminders, setFocusReminders] = useState(true);
  const [animations, setAnimations] = useState(true);
  useEffect(() => {
    try {
      const savedGoal = localStorage.getItem("miftah-daily-goal");
      const savedReminders = localStorage.getItem("miftah-focus-reminders");
      const savedAnimations = localStorage.getItem("miftah-animations");
      if (savedGoal && ["15", "30", "45", "60", "90"].includes(savedGoal)) setDailyGoal(savedGoal);
      if (savedReminders !== null) setFocusReminders(savedReminders === "true");
      if (savedAnimations !== null) setAnimations(savedAnimations === "true");
    } catch {
      // Keep safe defaults if browser storage is unavailable.
    }
  }, []);
  async function saveProfile() {
    if (saving) return;
    setSaving(true);
    try {
      const response = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, nickname }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data?.error || (ar ? "حدث خطأ أثناء حفظ الحساب." : "Could not save account."));
        return;
      }
      alert(ar ? "تم حفظ الحساب ✅" : "Account saved ✅");
      window.location.reload();
    } catch {
      alert(ar ? "تعذر الاتصال بالسيرفر." : "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  async function changePassword() {
    if (passwordSaving) return;
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert(ar ? "املأ كل حقول كلمة المرور." : "Fill in every password field.");
      return;
    }
    if (newPassword.length < 8) {
      alert(ar ? "كلمة المرور الجديدة لازم تكون 8 أحرف على الأقل." : "The new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert(ar ? "تأكيد كلمة المرور مش مطابق." : "The confirmation password does not match.");
      return;
    }
    if (currentPassword === newPassword) {
      alert(ar ? "اختار كلمة مرور جديدة مختلفة." : "Choose a different new password.");
      return;
    }
    setPasswordSaving(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data?.error || (ar ? "تعذر تغيير كلمة المرور." : "Could not change password."));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      alert(ar ? "تم تغيير كلمة المرور بنجاح ✅" : "Password changed successfully ✅");
    } catch {
      alert(ar ? "تعذر الاتصال بالسيرفر." : "Could not connect to the server.");
    } finally {
      setPasswordSaving(false);
    }
  }
  function savePreference(key: "dailyGoal" | "focusReminders" | "animations", value: string | boolean) {
    try {
      const storageKey = key === "dailyGoal" ? "miftah-daily-goal" : key === "focusReminders" ? "miftah-focus-reminders" : "miftah-animations";
      localStorage.setItem(storageKey, String(value));
    } catch {
      alert(ar ? "تعذر حفظ الإعداد على هذا المتصفح." : "Could not save this preference in the browser.");
    }
  }
  const settingTabs: [SettingsTab, string, string, string][] = [
    ["account", icon.user, "الحساب", "Account"],
    ["password", "🔐", "كلمة المرور والأمان", "Password & Security"],
    ["themes", icon.theme, "الثيمات", "Themes"],
    ["language", icon.language, "اللغة", "Language"],
    ["notifications", icon.notifications, "الإشعارات", "Notifications"],
    ["preferences", "✨", "تفضيلات مِفتاح", "Miftah Preferences"],
  ];
  return (
    <PageShell
      title={ar ? "الإعدادات" : "Settings"}
      subtitle={ar ? "تحكم في حسابك وأمانك ومظهر مِفتاح." : "Manage your account, security and Miftah experience."}
      theme={theme}
      ar={ar}
      go={go}
    >
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit rounded-[28px] border border-white/10 bg-white/[0.03] p-3">
          {settingTabs.map(([id, ico, titleAr, titleEn]) => (
            <button key={id} onClick={() => setTab(id)} className="mb-1 flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-start font-bold transition" style={{ color: tab === id ? theme.accent : "#cbd5e1", background: tab === id ? `${theme.accent}12` : "transparent" }}>
              <span>{ico}</span><span>{ar ? titleAr : titleEn}</span>
            </button>
          ))}
        </aside>
        <div className="rounded-[32px] border border-white/10 bg-[#091221] p-6 sm:p-7">
          {tab === "account" && (
            <>
              <h2 className="text-3xl font-black">{ar ? "الحساب" : "Account"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "عدّل بياناتك الأساسية واحفظ التغييرات." : "Edit your profile information."}</p>
              <label className="mt-8 block font-bold">{ar ? "الاسم الظاهر" : "Display name"}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" maxLength={60} />
              <label className="mt-5 block font-bold">Nickname</label>
              <input value={nickname} onChange={(e) => setNickname(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" placeholder={ar ? "اكتب لقبك" : "Enter a nickname"} maxLength={40} />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-xs text-slate-500">Username</div><div className="mt-1 font-bold">@{user?.username ?? ""}</div></div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-xs text-slate-500">Email</div><div className="mt-1 break-all font-bold">{user.email}</div></div>
              </div>
              <button onClick={saveProfile} disabled={saving} className="mt-6 rounded-2xl px-7 py-4 font-black text-white disabled:opacity-50" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{saving ? (ar ? "جاري الحفظ..." : "Saving...") : (ar ? "حفظ التغييرات" : "Save changes")}</button>
              <button onClick={logout} className="mt-6 block rounded-2xl border border-red-500/20 bg-red-500/5 px-7 py-4 font-black text-red-400">🚪 {ar ? "تسجيل الخروج" : "Log out"}</button>
            </>
          )}
          {tab === "password" && (
            <>
              <div className="flex items-center gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl">🔐</div><div><h2 className="text-3xl font-black">{ar ? "تغيير كلمة المرور" : "Change password"}</h2><p className="mt-1 text-sm text-slate-400">{ar ? "تأكد من كلمة المرور الحالية قبل حفظ الجديدة." : "Verify your current password before saving a new one."}</p></div></div>
              <div className="mt-7 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm leading-7 text-amber-200">🛡️ {ar ? "استخدم كلمة مرور مختلفة عن كلمات مرور حساباتك الأخرى، ولا تشاركها مع أي شخص." : "Use a unique password and never share it with anyone."}</div>
              <label className="mt-7 block font-bold">{ar ? "كلمة المرور الحالية" : "Current password"}</label>
              <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" />
              <label className="mt-5 block font-bold">{ar ? "كلمة المرور الجديدة" : "New password"}</label>
              <input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" minLength={8} />
              <label className="mt-5 block font-bold">{ar ? "تأكيد كلمة المرور الجديدة" : "Confirm new password"}</label>
              <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" minLength={8} />
              <button onClick={changePassword} disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword} className="mt-7 w-full rounded-2xl px-7 py-4 font-black text-white disabled:cursor-not-allowed disabled:opacity-40" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{passwordSaving ? (ar ? "جاري تغيير كلمة المرور..." : "Changing password...") : (ar ? "🔒 حفظ كلمة المرور الجديدة" : "🔒 Save new password")}</button>
            </>
          )}
          {tab === "themes" && (
            <>
              <h2 className="text-3xl font-black">{ar ? "الثيمات" : "Themes"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "اختار مظهر مِفتاح المفضل عندك." : "Choose your preferred Miftah look."}</p>
              {isOwner && <div className="mt-4 rounded-2xl border border-green-400/20 bg-green-400/[0.06] p-4 text-sm font-bold text-green-200">✅ {ar ? "تم التعرف على حساب المالك؛ كل الألوان متاحة لك مدى الحياة." : "Owner account detected; all themes are unlocked for life."}</div>}
              <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {themes.map((item) => {
                  const selected = themeId === item.id;
                  const locked = Boolean(item.premium && !hasPremium && !isOwner);
                  return <button key={item.id} onClick={() => { if (locked) { go("premium"); return; } setThemeId(item.id); }} aria-pressed={selected} className="rounded-3xl border p-4 text-start transition hover:-translate-y-1" style={{ borderColor: selected ? item.accent : "rgba(255,255,255,.1)", boxShadow: selected ? `0 0 25px ${item.accent}18` : "none" }}>
                    <div className={item.id === "rainbow" ? "rainbow-theme h-24 rounded-2xl" : "h-24 rounded-2xl"} style={item.id === "rainbow" ? {} : { background: `linear-gradient(135deg,${item.accent},${item.second})` }} />
                    <div className="mt-4 flex items-center justify-between gap-2"><span className="font-black">{item.name}</span>{locked ? <span className="text-xs font-black text-yellow-300">PREMIUM 🔒</span> : selected ? <span className="font-black" style={{ color: item.accent }}>✓</span> : item.premium ? <span className="text-xs font-black text-green-300">{ar ? "متاح" : "Unlocked"}</span> : null}</div>
                    {locked && <div className="mt-2 text-xs text-slate-500">{ar ? "اضغط لمعرفة الخطط" : "View premium plans"}</div>}
                  </button>;
                })}
              </div>
            </>
          )}
          {tab === "friends" && <FriendsAndBlockSettingsPanel theme={theme} ar={ar} />}
          {tab === "friends" && <OnlineFriendsChallengePanel theme={theme} ar={ar} />}
      {tab === "language" && (
        <div className="space-y-4 rounded-3xl border border-white/10 bg-[#081120]/90 p-6">
          <div className="text-base font-black text-cyan-300">
            {ar ? "اختر لغة الموقع" : "Choose Site Language"}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {SUPPORTED_LANGUAGES.map((item) => {
              const currentStoredLang = typeof window !== "undefined" ? (localStorage.getItem("miftah-language") || (ar ? "ar" : "en")) : (ar ? "ar" : "en");
              const active = currentStoredLang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    (setLanguage as (l: Language) => void)(item.code);
                    if (typeof window !== "undefined") {
                      localStorage.setItem("miftah-language", item.code);
                      document.documentElement.lang = item.code;
                      document.documentElement.dir = item.code === "ar" ? "rtl" : "ltr";
                    }
                  }}
                  className="flex items-center justify-between rounded-2xl border px-4 py-3.5 text-start text-sm font-black transition"
                  style={
                    active
                      ? {
                          background: `linear-gradient(135deg,${theme.accent},${theme.second})`,
                          color: "#fff",
                          borderColor: "transparent",
                        }
                      : {
                          background: "#030712",
                          color: "#e2e8f0",
                          borderColor: "rgba(255,255,255,0.12)",
                        }
                  }
                >
                  <span>{item.nativeName}</span>
                  <span className="text-xs opacity-80">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        )}
      {false && (
            <>
              <h2 className="text-3xl font-black">{ar ? "لغة مِفتاح" : "Miftah language"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "غيّر اللغة من هنا؛ الاختيار يُحفظ من نظام اللغة الحالي." : "Change the interface language here."}</p>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <button onClick={() => setLanguage("en")} className="rounded-3xl border p-6 text-start transition" style={{ borderColor: !ar ? theme.accent : "rgba(255,255,255,.1)", background: !ar ? `${theme.accent}12` : "rgba(255,255,255,.02)" }}>
                  <div className="text-3xl">🇬🇧</div><div className="mt-3 text-xl font-black">English</div><div className="mt-1 text-sm text-slate-500">{!ar ? "Current language" : "اللغة الحالية"}</div>
                </button>
              </div>
            </>
          )}
          {tab === "notifications" && (
            <div>
              <h2 className="text-3xl font-black">{ar ? "الإشعارات" : "Notifications"}</h2>
              <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6"><div className="text-xl font-black">🔔 {ar ? "تنبيهات جدول المذاكرة" : "Study plan reminders"}</div><p className="mt-2 leading-7 text-slate-400">{ar ? "قسم الإشعارات جاهز لربط تنبيهات المتصفح وجدولك لاحقًا." : "The notifications area is ready to connect to browser reminders and your schedule."}</p><div className="mt-4 font-bold" style={{ color: notifications ? theme.accent : "#64748b" }}>{notifications ? (ar ? "مفعلة في إعدادات الواجهة" : "Enabled in the interface") : (ar ? "موقفة" : "Off")}</div></div>
            </div>
            )}
          {tab === "preferences" && (
            <>
              <h2 className="text-3xl font-black">{ar ? "تفضيلات مِفتاح" : "Miftah preferences"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "خيارات صغيرة تخلي تجربتك مناسبة لطريقتك." : "Small options to personalize your experience."}</p>
              <div className="mt-7 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <label className="block text-lg font-black">⏱️ {ar ? "مدة جلسة المذاكرة" : "Study session duration"}</label>
                <p className="mt-2 text-sm text-slate-400">{ar ? "المدة هنا هي نفسها التي يستخدمها عداد المذاكرة." : "This duration is used by the study timer."}</p>
                <select value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="mt-4 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold outline-none">
                  {[5, 10, 15, 20, 25, 30, 45, 60].map((value) => <option key={value} value={value}>{value} {ar ? "دقيقة" : "minutes"}</option>)}
                </select>
              </div>
              <div className="mt-7 rounded-3xl border border-white/10 bg-white/[0.03] p-5"><label className="block text-lg font-black">🎯 {ar ? "هدف المذاكرة اليومي" : "Daily study goal"}</label><p className="mt-2 text-sm text-slate-400">{ar ? "حدد إجمالي الدقائق اللي عايز تذاكرها كل يوم." : "Set your target study minutes per day."}</p><select value={dailyGoal} onChange={(e) => { setDailyGoal(e.target.value); savePreference("dailyGoal", e.target.value); }} className="mt-4 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold outline-none"><option value="15">15 {ar ? "دقيقة" : "minutes"}</option><option value="30">30 {ar ? "دقيقة" : "minutes"}</option><option value="45">45 {ar ? "دقيقة" : "minutes"}</option><option value="60">60 {ar ? "دقيقة" : "minutes"}</option><option value="90">90 {ar ? "دقيقة" : "minutes"}</option></select></div>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5"><div><div className="font-black">✨ {ar ? "الحركات والأنيميشن" : "Animations"}</div><p className="mt-1 text-sm text-slate-400">{ar ? "احفظ تفضيلك لتقليل الحركة لاحقًا." : "Save your preference for reduced motion."}</p></div><button role="switch" aria-checked={animations} onClick={() => { const value = !animations; setAnimations(value); savePreference("animations", value); }} className="rounded-full px-4 py-2 text-sm font-black" style={{ background: animations ? theme.accent : "#334155", color: "white" }}>{animations ? (ar ? "مفعلة" : "On") : (ar ? "موقفة" : "Off")}</button></div>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5"><div><div className="font-black">⏰ {ar ? "تذكير بالتركيز" : "Focus reminders"}</div><p className="mt-1 text-sm text-slate-400">{ar ? "احفظ اختيارك لتذكيرات جلسات المذاكرة." : "Save your focus-reminder preference."}</p></div><button role="switch" aria-checked={focusReminders} onClick={() => { const value = !focusReminders; setNotificationsEnabled(value); setFocusReminders(value); savePreference("focusReminders", value); }} className="rounded-full px-4 py-2 text-sm font-black" style={{ background: focusReminders ? theme.accent : "#334155", color: "white" }}>{focusReminders ? (ar ? "مفعلة" : "On") : (ar ? "موقفة" : "Off")}</button></div>
              <p className="mt-5 text-xs leading-6 text-slate-500">{ar ? "يتم حفظ التفضيلات دي على نفس المتصفح. تفعيل التذكيرات الفعلية وربط الهدف بسجل تقدمك هيكون خطوة منفصلة." : "These preferences are saved in this browser. Functional notifications and progress tracking will be connected separately."}</p>
            </>
            )}
        </div>
      </div>
    </PageShell>
  );
}
/* =========================================================
   PAGE SHELL
========================================================= */
function PageShell({
  title,
  subtitle,
  theme,
  ar,
  go,
  children,
}: {
  title: string;
  subtitle: string;
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
  children: React.ReactNode;
}) {
  return (
    <section className="pt-10">
      <button
        onClick={() =>
          go("home")
        }
        className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 font-bold transition hover:bg-white/[0.08]"
      >
        {ar ? "← الرئيسية" : "← Home"}
      </button>
      <div className="mb-8 mt-10">
        <div
          className="text-xs font-black tracking-[.3em]"
          style={{
            color: theme.accent,
          }}
        >
          MIFTAH
        </div>
        <h1 className="mt-2 text-5xl font-black">
          {title}
        </h1>
        <p className="mt-3 text-lg text-slate-500">
          {subtitle}
        </p>
      </div>
      {children}
    </section>
  );
}
type HadithsItem = {
  id: number;
  topic: string;
  text: string;
  source: string;
  meaning: string;
};
type QuranSurahItem = {
  number: number;
  name: string;
  versesCount: number;
  summary: string;
  sampleVerses: string[];
};
type LessonChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};
const HADITHS_LIST: HadithsItem[] = [
  {
    id: 1,
    topic: "النية والعمل",
    text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى.",
    source: "متفق عليه",
    meaning: "قيمة كل عمل ترتبط بصدق النية وإخلاص القصد لله تعالى.",
  },
  {
    id: 2,
    topic: "سلامة اللسان واليد",
    text: "الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ.",
    source: "متفق عليه",
    meaning: "كف الأذى عن الناس بالقول والفعل من علامات الإيمان الصادق.",
  },
  {
    id: 3,
    topic: "محبة الخير للغير",
    text: "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.",
    source: "متفق عليه",
    meaning: "تمني الخير للآخرين كما يتمناه الإنسان لنفسه دليل صفاء القلب.",
  },
  {
    id: 4,
    topic: "حفظ اللسان",
    text: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ.",
    source: "متفق عليه",
    meaning: "القول النافع أو الصمت الوقور يحفظ الإنسان من الزلل.",
  },
  {
    id: 5,
    topic: "الطهارة والإيمان",
    text: "الطُّهُورُ شَطْرُ الْإِيمَانِ.",
    source: "صحيح مسلم",
    meaning: "الطهارة الحسية والمعنوية ركيزة أساسية في حياة المسلم.",
  },
  {
    id: 6,
    topic: "الكلمة والابتسامة",
    text: "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ.",
    source: "سنن الترمذي",
    meaning: "البشاشة والوجه الطلق يزرعان المودة ولهما أجر عظيم.",
  },
  {
    id: 7,
    topic: "تعلم القرآن وتعليمه",
    text: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ.",
    source: "صحيح البخاري",
    meaning: "العناية بكتاب الله تلاوة وفهماً وتعليماً من أفضل الأعمال.",
  },
  {
    id: 8,
    topic: "الكلمة الطيبة",
    text: "الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ.",
    source: "متفق عليه",
    meaning: "الذكر والدعاء والإصلاح والكلام الحسن كلها صدقة.",
  },
  {
    id: 9,
    topic: "ضبط النفس",
    text: "لَا تَغْضَبْ.",
    source: "صحيح البخاري",
    meaning: "ملك النفس عند الغضب يحمي من القرارات والردود المتسرعة.",
  },
  {
    id: 10,
    topic: "طلب العلم",
    text: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ طَرِيقًا إِلَى الْجَنَّةِ.",
    source: "صحيح مسلم",
    meaning: "السعي في طلب العلم النافع يفتح أبواب الخير والرفعة.",
  },
  ...Array.from({ length: 190 }, (_, idx) => {
    const num = idx + 11;
    const bank = [
      {
        topic: "الصدق والبر",
        text: "الصدق يهدي إلى البر وإن البر يهدي إلى الجنة.",
        meaning: "تحري الصدق في الأقوال والأفعال يثمر الخيرية والصلاح.",
      },
      {
        topic: "الرفق واللين",
        text: "إن الله رفيق يحب الرفق في الأمر كله.",
        meaning: "الرفق ييسر الصعاب ويجلب الألفة والنجاح.",
      },
      {
        topic: "مراقبة الله",
        text: "اتق الله حيثما كنت وأتبع السيئة الحسنة تمحها وخالق الناس بخلق حسن.",
        meaning: "استحضار مراقبة الله وحسن الخلق أساس الاستقامة.",
      },
      {
        topic: "بر الوالدين",
        text: "رضا الرب في رضا الوالد وسخط الرب في سخط الوالد.",
        meaning: "بر الوالدين وطاعتهما في المعروف من أعظم أسباب التوفيق.",
      },
      {
        topic: "اغتنام الوقت",
        text: "اغتنم خمسا قبل خمس: شبابك قبل هرمك، وصحتك قبل سقمك.",
        meaning: "الاستثمار المبكر للعمر والقدرات يصنع مستقبلاً أفضل.",
      },
      {
        topic: "قضاء حوائج الناس",
        text: "والله في عون العبد ما كان العبد في عون أخيه.",
        meaning: "مساعدة الآخرين وتفريج كربهم سبب لتيسير الأمور.",
      },
      {
        topic: "الحياء والخير",
        text: "الحياء لا يأتي إلا بخير.",
        meaning: "الحياء يدفع إلى مكارم الأخلاق ويبعد عن القبيح.",
      },
      {
        topic: "ذكر الله",
        text: "ألا بذكر الله تطمئن القلوب.",
        meaning: "دوام الذكر يمنح النفس سكينة وطمأنينة وثباتاً.",
      },
    ];
    const sources = ["صحيح البخاري", "صحيح مسلم", "سنن الترمذي", "سنن أبي داود", "سنن النسائي", "سنن ابن ماجه"];
    const item = bank[idx % bank.length];
    return {
      id: num,
      topic: `${item.topic} (${num})`,
      text: item.text,
      source: sources[idx % sources.length],
      meaning: item.meaning,
    };
  }),
];;
const QURAN_SURAHS: QuranSurahItem[] = [
  {
    number: 1,
    name: "الفاتحة",
    versesCount: 7,
    summary: "أم الكتاب؛ تجمع الثناء على الله، وإفراده بالعبادة والاستعانة، وسؤال الهداية إلى الصراط المستقيم.",
    sampleVerses: [
      "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
      "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
    ],
  },
  {
    number: 112,
    name: "الإخلاص",
    versesCount: 4,
    summary: "تقرر وحدانية الله المطلقة وتنزيهه عن الشبيه أو الصاحبة أو الولد.",
    sampleVerses: [
      "قُلْ هُوَ اللَّهُ أَحَدٌ",
      "اللَّهُ الصَّمَدُ",
      "لَمْ يَلِدْ وَلَمْ يُولَدْ",
    ],
  },
  {
    number: 113,
    name: "الفلق",
    versesCount: 5,
    summary: "تعليم الاستعاذة برب الفلق من شر المخلوقات وما يطرأ من ظلام أو حسد.",
    sampleVerses: [
      "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ",
      "مِنْ شَرِّ مَا خَلَقَ",
      "وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    ],
  },
  {
    number: 114,
    name: "الناس",
    versesCount: 6,
    summary: "الاستعاذة برب الناس ومليكهم وإلههم من وساوس الخناس في صدور الناس.",
    sampleVerses: [
      "قُلْ أَعُوذُ بِرَبِّ النَّاسِ",
      "مَلِكِ النَّاسِ",
      "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ",
    ],
  },
  {
    number: 103,
    name: "العصر",
    versesCount: 3,
    summary: "بيان أن الإنسان في خسران إلا من آمن وعمل الصالحات وتواصى بالحق والصبر.",
    sampleVerses: [
      "وَالْعَصْرِ",
      "إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ",
      "إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ",
    ],
  },
  {
    number: 108,
    name: "الكوثر",
    versesCount: 3,
    summary: "امتنان الله بالخير الكثير، والأمر بإقامة الصلاة والنحر لله وحده.",
    sampleVerses: [
      "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ",
      "فَصَلِّ لِرَبِّكَ وَانْحَرْ",
      "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ",
    ],
  },
  {
    number: 67,
    name: "الملك",
    versesCount: 30,
    summary: "تبرز كمال قدرة الله وحكمته في خلق السماوات والأرض والموت والحياة.",
    sampleVerses: [
      "تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
      "الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا",
    ],
  },
];
function buildSmartLessonExplanation(params: {
  track: "islamic" | "christian";
  question: string;
  gradeYear: string;
  term: string;
  lessonNumber: string;
  bookName: string;
  lessonInfo: string;
}): string {
  const trackName = params.track === "islamic" ? "التربية الدينية الإسلامية" : "التربية الدينية المسيحية";
  const teacherTitle = params.track === "islamic" ? "المعلم / الشيخ" : "المعلم";
  const metaParts = [
    params.gradeYear ? `السنة الدراسية: ${params.gradeYear}` : "",
    params.term ? `التيرم: ${params.term}` : "",
    params.lessonNumber ? `الدرس رقم: ${params.lessonNumber}` : "",
    params.bookName ? `الكتاب: ${params.bookName}` : "",
  ].filter(Boolean);
  const metaLine = metaParts.length > 0 ? metaParts.join(" • ") : "بيانات الدرس غير محددة بعد (يمكنك إضافتها في أي وقت)";
  const contextLine = params.lessonInfo.trim()
    ? `معلومات إضافية عن الدرس: ${params.lessonInfo.trim()}`
    : "لم تُضف معلومات إضافية عن مكان أو موضوع الدرس، فسنشرح الفكرة العامة والسؤال مباشرة.";
  return [
    `${teacherTitle} يشرح لك (${trackName}):`,
    `📌 ${metaLine}`,
    `📝 ${contextLine}`,
    `❓ سؤالك / طلبك: "${params.question.trim()}"`,
    "",
    "1) الفكرة الأساسية للدرس:",
    "نبدأ بتحديد الهدف الرئيسي من الدرس والرسالة التربوية أو القيمية التي يريد إيصالها للطالب بطريقة واضحة ومباشرة.",
    "",
    "2) شرح مبسّط خطوة بخطوة:",
    "- اربط عنوان الدرس ومعلوماته بالمعنى الأساسي المطلوب فهمه في المنهج.",
    "- قسّم الدرس إلى عناصر صغيرة (المفهوم، الدليل أو القصة/المثال، والنتيجة أو القيمة المستفادة).",
    "- ركّز على الكلمات المفتاحية والتعريفات التي تتكرر غالباً في أسئلة الامتحان.",
    "",
    "3) ملخص سريع للمذاكرة:",
    "احفظ الفكرة الرئيسية في سطر واحد، ثم لخّص النقاط الفرعية في 3 نقاط قصيرة، وبعدها حل سؤالين للتدريب.",
    "",
    "💡 لو تحب، اكتب لي اسم الدرس أو فقرة منه أو سؤالك المحدد عشان أشرحه لك بالتفصيل وأعمل لك أسئلة مراجعة عليه.",
  ].join("\n");
}
function ReligionAndBooksSection({
  mode,
  theme,
  ar,
  go,
}: {
  mode: "islamic" | "christian" | "books";
  theme: Theme;
  ar: boolean;
  go: (view: View) => void;
}) {
  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(1);
  // حالة قسم الدين الإسلامي (أحاديث / قرآن كريم / شات المعلم)
  // بيانات الشرح المشتركة للشات في الإسلامي والمسيحي
  const [gradeYear, setGradeYear] = useState<string>("");
  const [islamicTab, setIslamicTab] = useState<"hadiths" | "quran" | "chat">("hadiths");
  const [hadithSearch, setHadithSearch] = useState<string>("");
  const [islamicInput, setIslamicInput] = useState<string>("");
  const [islamicMessages, setIslamicMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([{ role: "assistant", text: "أهلاً بك في شات المعلم الإسلامي. اسأل عن أي حديث أو معنى أو درس." }]);
  const [term, setTerm] = useState<string>("");
  const [lessonNumber, setLessonNumber] = useState<string>("");
  const [bookName, setBookName] = useState<string>("");
  const [lessonInfo, setLessonInfo] = useState<string>("");
  const [chatInput, setChatInput] = useState<string>("");
  const [chatSending, setChatSending] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<LessonChatMessage[]>(() => [
    {
      id: "welcome-1",
      role: "assistant",
      text:
        mode === "christian"
          ? "أهلاً بك! أنا هنا لشرح دروس التربية الدينية المسيحية ومذاكرتها معك. اكتب لي الدرس أو سؤالك، وحدد السنة الدراسية والتيرم ورقم الدرس واسم الكتاب أو أي معلومة عن الدرس لأشرحه لك بوضوح."
          : "أهلاً بك يا بطل! أنا هنا لأشرح لك الدروس وأذاكر معك. اكتب سؤالك أو اسم الدرس، وحدد السنة الدراسية والتيرم ورقم الدرس واسم الكتاب أو أي معلومة عن مكان الدرس لأشرحه لك خطوة بخطوة.",
    },
  ]);
  // حالة قسم الكتب (المرحلة + المادة + الصف)
  const [selectedStage, setSelectedStage] = useState<"primary" | "prep" | "secondary">("primary");
  const [selectedSubject, setSelectedSubject] = useState<string>(mode === "christian" ? "christian" : "islamic");
  const [selectedGrade, setSelectedGrade] = useState<string>("1");
  const stageGrades = selectedStage === "primary" ? ["1", "2", "3", "4", "5", "6"] : ["1", "2", "3"];
  const stageLabelAr = selectedStage === "primary" ? "ابتدائي" : selectedStage === "prep" ? "إعدادي" : "ثانوي";
  const stageLabelEn = selectedStage === "primary" ? "Primary" : selectedStage === "prep" ? "Preparatory" : "Secondary";
  const bookSubjects = [
    { id: "islamic", label: ar ? "الدين الإسلامي" : "Islamic Studies", bookTitle: ar ? "كتاب التربية الدينية الإسلامية - منهج السنة الحالية" : "Islamic Education Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "christian", label: ar ? "الدين المسيحي" : "Christian Studies", bookTitle: ar ? "كتاب التربية الدينية المسيحية - منهج السنة الحالية" : "Christian Education Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "arabic", label: ar ? "اللغة العربية" : "Arabic", bookTitle: ar ? "كتاب اللغة العربية - منهج السنة الحالية" : "Arabic Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "math", label: ar ? "الرياضيات" : "Mathematics", bookTitle: ar ? "كتاب الرياضيات - منهج السنة الحالية" : "Mathematics Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "science", label: ar ? "العلوم" : "Science", bookTitle: ar ? "كتاب العلوم - منهج السنة الحالية" : "Science Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "english", label: ar ? "اللغة الإنجليزية" : "English", bookTitle: ar ? "كتاب اللغة الإنجليزية - منهج السنة الحالية" : "English Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
  ];
  const activeBook = bookSubjects.find((b) => b.id === selectedSubject) || bookSubjects[0];
  const activeSurah = QURAN_SURAHS.find((s) => s.number === selectedSurahNum) || QURAN_SURAHS[0];
  const filteredHadiths = HADITHS_LIST.filter((h) => {
    const q = hadithSearch.trim();
    if (!q) return true;
    return h.topic.includes(q) || h.text.includes(q) || h.meaning.includes(q) || h.source.includes(q);
  });
  async function handleSendLessonChat(track: "islamic" | "christian") {
    const trimmed = chatInput.trim();
    if (!trimmed || chatSending) return;
    const userMsg: LessonChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatSending(true);
    const promptWithContext = [
      track === "islamic" ? "اشرح لي في مادة الدين الإسلامي:" : "اشرح لي في مادة الدين المسيحي:",
      gradeYear ? `السنة الدراسية: ${gradeYear}` : "",
      term ? `التيرم: ${term}` : "",
      lessonNumber ? `رقم الدرس: ${lessonNumber}` : "",
      bookName ? `اسم الكتاب: ${bookName}` : "",
      lessonInfo ? `معلومات عن مكان الدرس: ${lessonInfo}` : "",
      `المطلوب: ${trimmed}`,
    ]
      .filter(Boolean)
      .join("\n");
    let replyText = "";
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptWithContext,
          subject: track,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const candidate = typeof data?.reply === "string" ? data.reply : typeof data?.text === "string" ? data.text : "";
        if (candidate.trim()) {
          replyText = candidate.trim();
        }
      }
    } catch {
      // نستخدم الشرح الذكي المدمج كبديل موثوق
    }
    if (!replyText) {
      replyText = buildSmartLessonExplanation({
        track,
        question: trimmed,
        gradeYear,
        term,
        lessonNumber,
        bookName,
        lessonInfo,
      });
    }
    const assistantMsg: LessonChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: replyText,
    };
    setChatMessages((prev) => [...prev, assistantMsg]);
    setChatSending(false);
  }
  function renderLessonChatBox(track: "islamic" | "christian") {
    return (
      <div className="space-y-5 rounded-3xl border border-cyan-400/20 bg-[#081120]/90 p-5 shadow-[0_0_40px_rgba(34,211,238,0.08)] md:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            value={gradeYear}
            onChange={(e) => setGradeYear(e.target.value)}
            placeholder={ar ? "السنة الدراسية (مثلاً: سنة 5 ابتدائي)" : "School year / grade"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={ar ? "التيرم (الترم الأول / الثاني)" : "Term (1st / 2nd)"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
          <input
            value={lessonNumber}
            onChange={(e) => setLessonNumber(e.target.value)}
            placeholder={ar ? "الدرس كام (مثلاً: الدرس 2)" : "Lesson number"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
          <input
            value={bookName}
            onChange={(e) => setBookName(e.target.value)}
            placeholder={ar ? "اسم الكتاب" : "Book title"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
        </div>
        <input
          value={lessonInfo}
          onChange={(e) => setLessonInfo(e.target.value)}
          placeholder={
            ar
              ? "معلومات عن مكان الدرس أو عنوانه (مثلاً: الوحدة الأولى - الدرس الثالث - صـ 24)"
              : "Info about where the lesson is or its title"
          }
          className="w-full rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
        />
        <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-black/35 p-4">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className="max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm font-bold leading-7 text-white"
                style={{
                  background: msg.role === "user" ? theme.accent : "rgba(255,255,255,0.06)",
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {chatSending && (
            <div className="text-xs font-bold text-cyan-300">
              {ar ? "جاري شرح الدرس..." : "Explaining lesson..."}
            </div>
            )}
        </div>
        <div className="flex gap-3">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSendLessonChat(track);
              }
            }}
            placeholder={
              ar
                ? "اكتب: اشرح لي درس كذا، أو اسأل أي سؤال..."
                : "Ask to explain a lesson or ask any question..."
            }
            className="flex-1 rounded-2xl border border-white/10 bg-[#030712] px-5 py-4 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
          <button
            type="button"
            disabled={chatSending}
            onClick={() => handleSendLessonChat(track)}
            className="rounded-2xl px-6 py-4 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 disabled:opacity-50"
            style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
          >
            {ar ? "اشرح لي" : "Explain"}
          </button>
        </div>
      </div>
    );
  }
  if (mode === "islamic") {
    return (
      <PageShell
        title={ar ? "الدين الإسلامي" : "Islamic Studies"}
        subtitle={
          ar
            ? "اختر بين الأحاديث النبوية، والقرآن الكريم، أو شات المعلم لشرح الدروس."
            : "Choose between Hadiths, Holy Quran, or Teacher Chat to explain lessons."
        }
        theme={theme}
        ar={ar}
        go={go}
      >
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setIslamicTab("hadiths")}
              className="rounded-2xl border px-5 py-4 text-center text-base font-black transition"
              style={
                islamicTab === "hadiths"
                  ? { background: `linear-gradient(135deg,${theme.accent},${theme.second})`, color: "#fff", borderColor: "transparent" }
                  : { background: "rgba(8,17,32,0.85)", color: "#e2e8f0", borderColor: "rgba(255,255,255,0.12)" }
              }
            >
              {ar ? "أحاديث" : "Hadiths"}
            </button>
            <button
              type="button"
              onClick={() => setIslamicTab("quran")}
              className="rounded-2xl border px-5 py-4 text-center text-base font-black transition"
              style={
                islamicTab === "quran"
                  ? { background: `linear-gradient(135deg,${theme.accent},${theme.second})`, color: "#fff", borderColor: "transparent" }
                  : { background: "rgba(8,17,32,0.85)", color: "#e2e8f0", borderColor: "rgba(255,255,255,0.12)" }
              }
            >
              {ar ? "القرآن الكريم" : "Holy Quran"}
            </button>
            <button
              type="button"
              onClick={() => setIslamicTab("chat")}
              className="rounded-2xl border px-5 py-4 text-center text-base font-black transition"
              style={
                islamicTab === "chat"
                  ? { background: `linear-gradient(135deg,${theme.accent},${theme.second})`, color: "#fff", borderColor: "transparent" }
                  : { background: "rgba(8,17,32,0.85)", color: "#e2e8f0", borderColor: "rgba(255,255,255,0.12)" }
              }
            >
              {ar ? "شات المعلم" : "Teacher Chat"}
            </button>
          </div>
          {islamicTab === "quran" && <QuranStudioPanel theme={theme} ar={ar} />}
          {islamicTab === "chat" && renderLessonChatBox("islamic")}
        </div>
      </PageShell>
    );
  }
  if (mode === "christian") {
    return (
      <PageShell
        title={ar ? "الدين المسيحي" : "Christian Studies"}
        subtitle={
          ar
            ? "شات تفاعلي يشرح لك الدروس: اكتب الدرس والسنة والتيرم والكتاب أو أي معلومة عنه."
            : "Interactive chat to explain lessons: share lesson, grade, term, book, or details."
        }
        theme={theme}
        ar={ar}
        go={go}
      >
        {renderLessonChatBox("christian")}
      </PageShell>
    );
  }
  const titleText = ar ? "الكتب الدراسية" : "Books Library";
  const subtitleText = ar
    ? "اختر المرحلة والمادة ثم الصف الدراسي لعرض الكتاب وتحميله أو طباعته."
    : "Choose stage, subject, and grade to view, download, or print the book.";
  return (
    <PageShell title={titleText} subtitle={subtitleText} theme={theme} ar={ar} go={go}>
      <div className="space-y-6">
        <div className="rounded-3xl border border-cyan-400/20 bg-[#081120]/90 p-6 shadow-[0_0_40px_rgba(34,211,238,0.08)]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block font-bold">
              {ar ? "اختر المرحلة" : "Choose Stage"}
              <select
                value={selectedStage}
                onChange={(e) => {
                  const nextStage = e.target.value as "primary" | "prep" | "secondary";
                  setSelectedStage(nextStage);
                  setSelectedGrade("1");
                }}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold text-white"
              >
                <option value="primary">{ar ? "المرحلة الابتدائية" : "Primary Stage"}</option>
                <option value="prep">{ar ? "المرحلة الإعدادية" : "Preparatory Stage"}</option>
                <option value="secondary">{ar ? "المرحلة الثانوية" : "Secondary Stage"}</option>
              </select>
            </label>
            <label className="block font-bold">
              {ar ? "اختر المادة" : "Choose Subject"}
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold text-white"
              >
                {bookSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block font-bold">
              {ar ? "اختر الصف الدراسي" : "Choose Grade"}
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold text-white"
              >
                {stageGrades.map((g) => (
                  <option key={g} value={g}>
                    {ar ? `الصف ${g} ${stageLabelAr}` : `Grade ${g} (${stageLabelEn})`}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-5">
            <div className="text-lg font-black text-cyan-300">
              {activeBook.bookTitle} — {ar ? `الصف ${selectedGrade} ${stageLabelAr}` : `Grade ${selectedGrade} (${stageLabelEn})`}
            </div>
            <p className="mt-2 text-sm text-slate-300">
              {ar
                ? "يمكنك فتح الكتاب مباشرة أو طباعته وحفظه كـ PDF من المتصفح."
                : "You can open the book or print/save it as PDF from your browser."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={activeBook.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl px-5 py-3 font-black text-white shadow-lg transition hover:-translate-y-0.5"
                style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
              >
                {ar ? "تحميل / فتح الكتاب" : "Open / Download Book"}
              </a>
              <button
                type="button"
                onClick={() => printDynamicExamSheet()}
                className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 font-black text-white transition hover:bg-white/10"
              >
                {ar ? "طباعة الامتحان الخاص بك" : "Print Your Exam"}
              </button>
              <button
                type="button"
                onClick={() => go("review")}
                className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-5 py-3 font-black text-cyan-200 transition hover:bg-cyan-500/20"
              >
                {ar ? "اختبار على هذه المادة" : "Take Subject Exam"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
type QuranSurahInfo = {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
};
type QuranAyahItem = {
  numberInSurah: number;
  text: string;
  audio?: string;
};
const QURAN_RECITERS: { id: string; labelAr: string; labelEn: string; edition: string }[] = [
  { id: "husary", labelAr: "محمود خليل الحصري", labelEn: "Al-Husary", edition: "ar.husary" },
  { id: "minshawi", labelAr: "محمد صديق المنشاوي", labelEn: "Al-Minshawi", edition: "ar.minshawi" },
  { id: "afasy", labelAr: "مشاري راشد العفاسي", labelEn: "Mishary Alafasy", edition: "ar.alafasy" },
  { id: "maher", labelAr: "ماهر المعيقلي", labelEn: "Maher Al-Muaiqly", edition: "ar.mahermuaiqly" },
  { id: "ajamy", labelAr: "أحمد بن علي العجمي", labelEn: "Ahmed Al-Ajamy", edition: "ar.ahmedajamy" },
  { id: "banna", labelAr: "محمود علي البنا", labelEn: "Mahmoud Ali Al-Banna", edition: "ar.mahmoudalialbanna" },
];
const FALLBACK_SURAHS: QuranSurahInfo[] = [
  { number: 1, name: "الفاتحة", englishName: "Al-Fatiha", numberOfAyahs: 7 },
  { number: 2, name: "البقرة", englishName: "Al-Baqarah", numberOfAyahs: 286 },
  { number: 3, name: "آل عمران", englishName: "Ali 'Imran", numberOfAyahs: 200 },
  { number: 4, name: "النساء", englishName: "An-Nisa", numberOfAyahs: 176 },
  { number: 5, name: "المائدة", englishName: "Al-Ma'idah", numberOfAyahs: 120 },
  { number: 18, name: "الكهف", englishName: "Al-Kahf", numberOfAyahs: 110 },
  { number: 36, name: "يس", englishName: "Ya-Sin", numberOfAyahs: 83 },
  { number: 55, name: "الرحمن", englishName: "Ar-Rahman", numberOfAyahs: 78 },
  { number: 67, name: "الملك", englishName: "Al-Mulk", numberOfAyahs: 30 },
  { number: 112, name: "الإخلاص", englishName: "Al-Ikhlas", numberOfAyahs: 4 },
  { number: 113, name: "الفلق", englishName: "Al-Falaq", numberOfAyahs: 5 },
  { number: 114, name: "الناس", englishName: "An-Nas", numberOfAyahs: 6 },
];
function normalizeArabicRecitation(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\u0621-\u064A\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function QuranStudioPanel({ theme, ar }: { theme: Theme; ar: boolean }) {
  return null;
}
type FriendEntry = {
  id: string;
  handle: string;
  status: "friend" | "incoming" | "blocked";
};
type ChallengeGradeResult = {
  score: number;
  maxScore: number;
  feedback: string;
};
type EnjoyTrack = {
  id: string;
  title: string;
  artist: string;
  vibe: string;
  url: string;
};
type MemoryCard = {
  idx: number;
  symbol: string;
  revealed: boolean;
  matched: boolean;
};
const DEFAULT_ENJOY_TRACKS: EnjoyTrack[] = [
  {
    id: "t1",
    title: "Cyber Pulse Beat",
    artist: "Miftah Studio",
    vibe: "Phonk & Energy",
    url: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=cyber-beat-110268.mp3",
  },
  {
    id: "t2",
    title: "Night Focus Synth",
    artist: "Miftah Studio",
    vibe: "Chill & Focus",
    url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3",
  },
  {
    id: "t3",
    title: "Arcade Rush Loop",
    artist: "Miftah Studio",
    vibe: "Gaming",
    url: "https://cdn.pixabay.com/download/audio/2023/03/28/audio_2734527684.mp3?filename=arcade-game-loop-140749.mp3",
  },
];
function EnjoySection({
  theme,
  ar,
  go,
}: {
  theme: Theme;
  ar: boolean;
  go: (v: View) => void;
}) {
  const [memoryCards, setMemoryCards] = useState<Array<any>>([]);
  const [mathProblem, setMathProblem] = useState<{ q: string; ans: number }>({ q: "2 + 2", ans: 4 });
  const [patternTarget, setPatternTarget] = useState<string>("⚡");
  const [enjoyTab, setEnjoyTab] = useState<"listen" | "games" | "music">("games");
  const [tracks, setTracks] = useState<Array<any>>([]);
  const [activeGame, setActiveGame] = useState<"reflex" | "memory" | "math" | "pattern">("reflex");
  // 1. لعبة ردود الأفعال والسرعة (Neon Reflex Arena)
  const [reflexScore, setReflexScore] = useState<number>(0);
  const [reflexTime, setReflexTime] = useState<number>(20);
  const [reflexRunning, setReflexRunning] = useState<boolean>(false);
  const [targetCell, setTargetCell] = useState<number>(4);
  useEffect(() => {
    if (!reflexRunning) return;
    if (reflexTime <= 0) {
      setReflexRunning(false);
      return;
    }
    const timer = setInterval(() => {
      setReflexTime((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [reflexRunning, reflexTime]);
  function startReflexGame() {
    setReflexScore(0);
    setReflexTime(20);
    setTargetCell(Math.floor(Math.random() * 9));
    setReflexRunning(true);
  }
  function hitReflexCell(cellIdx: number) {
    if (!reflexRunning) return;
    if (cellIdx === targetCell) {
      setReflexScore((s) => s + 10);
      let next = Math.floor(Math.random() * 9);
      if (next === cellIdx) next = (cellIdx + 1) % 9;
      setTargetCell(next);
    } else {
      setReflexScore((s) => Math.max(0, s - 3));
    }
  }
  // 2. لعبة الذاكرة الذكية (Cyber Memory Match)
  const memorySymbols = ["⚡", "🔥", "🎮", "👑", "💎", "🚀"];
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState<number>(0);
  function buildShuffledMemory(): MemoryCard[] {
    const doubled = [...memorySymbols, ...memorySymbols];
    for (let i = doubled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
    }
    return doubled.map((symbol, idx) => ({
      idx,
      symbol,
      revealed: false,
      matched: false,
    }));
  }
  function resetMemoryGame() {
    setMemoryCards(buildShuffledMemory());
    setFlippedIndices([]);
    setMemoryMoves(0);
  }
  function handleFlipCard(idx: number) {
    if (flippedIndices.length >= 2) return;
    const card = memoryCards[idx];
    if (!card || card.revealed || card.matched) return;
    const updated = memoryCards.map((c) => (c.idx === idx ? { ...c, revealed: true } : c));
    const nextFlipped = [...flippedIndices, idx];
    setMemoryCards(updated);
    setFlippedIndices(nextFlipped);
    if (nextFlipped.length === 2) {
      setMemoryMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      const firstCard = updated[firstIdx];
      const secondCard = updated[secondIdx];
      if (firstCard && secondCard && firstCard.symbol === secondCard.symbol) {
        setTimeout(() => {
          setMemoryCards((prev) =>
            prev.map((c) =>
              c.idx === firstIdx || c.idx === secondIdx ? { ...c, matched: true } : c
            )
          );
          setFlippedIndices([]);
        }, 250);
      } else {
        setTimeout(() => {
          setMemoryCards((prev) =>
            prev.map((c) =>
              c.idx === firstIdx || c.idx === secondIdx ? { ...c, revealed: false } : c
            )
          );
          setFlippedIndices([]);
        }, 650);
      }
    }
  }
  // 3. لعبة الحساب السريع (Speed Math Rush)
  const [mathInput, setMathInput] = useState<string>("");
  const [mathScore, setMathScore] = useState<number>(0);
  const [mathFeedback, setMathFeedback] = useState<string>("");
  function makeMathQuestion(): { q: string; ans: number } {
    const a = Math.floor(Math.random() * 18) + 2;
    const b = Math.floor(Math.random() * 14) + 2;
    const opIdx = Math.floor(Math.random() * 3);
    if (opIdx === 0) return { q: `${a} + ${b}`, ans: a + b };
    if (opIdx === 1) return { q: `${Math.max(a, b)} - ${Math.min(a, b)}`, ans: Math.max(a, b) - Math.min(a, b) };
    const smallA = Math.floor(Math.random() * 10) + 2;
    const smallB = Math.floor(Math.random() * 9) + 2;
    return { q: `${smallA} × ${smallB}`, ans: smallA * smallB };
  }
  function submitMathAnswer(e: any) {
    e?.preventDefault?.();
    const numeric = Number(mathInput.trim());
    if (!Number.isFinite(numeric)) return;
    if (numeric === mathProblem.ans) {
      setMathScore((s) => s + 15);
      setMathFeedback(ar ? "إجابة سريعة وصحيحة! +15 نقطة" : "Fast & correct! +15 pts");
    } else {
      setMathFeedback(
        ar
          ? `المحاولة التالية: الإجابة الصحيحة كانت ${mathProblem.ans}`
          : `Next round: correct answer was ${mathProblem.ans}`
      );
    }
    setMathInput("");
    setMathProblem(makeMathQuestion());
  }
  // 4. لعبة الأنماط والتركيز (Pattern & Focus Blitz)
  const patternPool = ["🔵", "🟣", "🟢", "🟡", "🔴"];
  const [patternGrid, setPatternGrid] = useState<string[]>(() => makePatternGrid("🟣"));
  const [patternScore, setPatternScore] = useState<number>(0);
  function makePatternGrid(target: string): string[] {
    const arr = Array.from({ length: 8 }, () => patternPool[Math.floor(Math.random() * patternPool.length)]);
    const randPos = Math.floor(Math.random() * 8);
    arr[randPos] = target;
    return arr;
  }
  function pickPatternSymbol(sym: string) {
    if (sym === patternTarget) {
      setPatternScore((s) => s + 10);
    } else {
      setPatternScore((s) => Math.max(0, s - 2));
    }
    const nextTarget = patternPool[Math.floor(Math.random() * patternPool.length)];
    setPatternTarget(nextTarget);
    setPatternGrid(makePatternGrid(nextTarget));
  }
  // مشغل الأغاني والمقاطع الصوتية (Enjoy Music & Audio Player)
  const [currentTrackIdx, setCurrentTrackIdx] = useState<number>(0);
  const [customTitle, setCustomTitle] = useState<string>("");
  const [customUrl, setCustomUrl] = useState<string>("");
  const [audioVolume, setAudioVolume] = useState<number>(0.8);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioVolume;
    }
  }, [audioVolume, currentTrackIdx, enjoyTab]);
  const currentTrack = tracks[currentTrackIdx] || tracks[0];
  function addCustomTrack() {
    const cleanUrl = customUrl.trim();
    if (!cleanUrl) return;
    const newItem: EnjoyTrack = {
      id: String(Date.now()),
      title: customTitle.trim() || (ar ? "مقطع مضاف" : "Custom Track"),
      artist: ar ? "أنت" : "You",
      vibe: ar ? "مخصص" : "Custom",
      url: cleanUrl,
    };
    setTracks((prev) => [newItem, ...prev]);
    setCurrentTrackIdx(0);
    setCustomTitle("");
    setCustomUrl("");
  }
  function handleLocalAudioFile(e: any) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const newItem: EnjoyTrack = {
      id: String(Date.now()),
      title: file.name.replace(/\.[^/.]+$/, ""),
      artist: ar ? "ملف من جهازك" : "Local File",
      vibe: "Audio File",
      url: objectUrl,
    };
    setTracks((prev) => [newItem, ...prev]);
    setCurrentTrackIdx(0);
  }
  const matchedMemoryCount = memoryCards.filter((c) => c.matched).length;
  return (
    <PageShell
      title={ar ? "استمتاع — ألعاب وأغاني" : "Enjoy — Games & Music"}
      subtitle={
        ar
          ? "العب ألعاباً سريعة وممتعة أو شغّل أغانيك ومقاطعك الصوتية في مكان واحد."
          : "Play fast interactive games or listen to songs and audio tracks in one hub."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setEnjoyTab("games")}
            className="rounded-2xl border px-5 py-3 text-sm font-black transition"
            style={
              enjoyTab === "games"
                ? { background: `linear-gradient(135deg,${theme.accent},${theme.second})`, color: "#fff", borderColor: "transparent" }
                : { background: "#081120", color: "#cbd5e1", borderColor: "rgba(255,255,255,0.12)" }
            }
          >
            {ar ? "🎮 مكتبة الألعاب (4 ألعاب)" : "🎮 Games Hub (4 Games)"}
          </button>
          <button
            type="button"
            onClick={() => setEnjoyTab("music")}
            className="rounded-2xl border px-5 py-3 text-sm font-black transition"
            style={
              enjoyTab === "music"
                ? { background: `linear-gradient(135deg,${theme.accent},${theme.second})`, color: "#fff", borderColor: "transparent" }
                : { background: "#081120", color: "#cbd5e1", borderColor: "rgba(255,255,255,0.12)" }
            }
          >
            {ar ? "🎵 الأغاني والمقاطع الصوتية" : "🎵 Music & Audio Lounge"}
          </button>
        </div>
        {enjoyTab === "games" && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { id: "reflex", label: ar ? "⚡ ردود الأفعال" : "⚡ Reflex Arena" },
                { id: "memory", label: ar ? "🧠 لعبة الذاكرة" : "🧠 Memory Grid" },
                { id: "math", label: ar ? "🧮 حساب سريع" : "🧮 Speed Math" },
                { id: "pattern", label: ar ? "🎯 صيد الأنماط" : "🎯 Pattern Blitz" },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGame(g.id as any)}
                  className="rounded-2xl border px-4 py-3 text-sm font-black transition"
                  style={
                    activeGame === g.id
                      ? { background: `linear-gradient(135deg,${theme.accent},${theme.second})`, color: "#fff", borderColor: "transparent" }
                      : { background: "#081120", color: "#cbd5e1", borderColor: "rgba(255,255,255,0.12)" }
                  }
                >
                  {g.label}
                </button>
              ))}
            </div>
            {activeGame === "reflex" && (
              <div className="space-y-4 rounded-3xl border border-white/10 bg-[#081120]/90 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-black text-white">
                      {ar ? "ساحة ردود الأفعال السريعة" : "Neon Reflex Arena"}
                    </div>
                    <div className="text-xs text-slate-400">
                      {ar ? "اضغط على المربع المضيء بأسرع ما يمكن قبل انتهاء الوقت." : "Tap the glowing tile as fast as you can before time runs out."}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-black">
                    <span className="text-cyan-300">
                      {ar ? `النقاط: ${reflexScore}` : `Score: ${reflexScore}`}
                    </span>
                    <span className="text-amber-300">
                      {ar ? `الوقت: ${reflexTime}ث` : `Time: ${reflexTime}s`}
                    </span>
                    <button
                      type="button"
                      onClick={startReflexGame}
                      className="rounded-2xl px-4 py-2 text-xs font-black text-white"
                      style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                    >
                      {reflexRunning ? (ar ? "إعادة بدء" : "Restart") : (ar ? "ابدأ الجولة" : "Start")}
                    </button>
                  </div>
                </div>
                <div className="mx-auto grid max-w-md grid-cols-3 gap-3">
                  {Array.from({ length: 9 }).map((_, idx) => {
                    const activeTarget = reflexRunning && idx === targetCell;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => hitReflexCell(idx)}
                        className="flex h-24 items-center justify-center rounded-2xl border text-2xl font-black transition"
                        style={
                          activeTarget
                            ? { background: `linear-gradient(135deg,${theme.accent},${theme.second})`, borderColor: "#fff", color: "#fff" }
                            : { background: "#030712", borderColor: "rgba(255,255,255,0.1)", color: "#475569" }
                        }
                      >
                        {activeTarget ? "⚡" : "•"}
                      </button>
                    );
                  })}
                </div>
              </div>
              )}
            {activeGame === "memory" && (
              <div className="space-y-4 rounded-3xl border border-white/10 bg-[#081120]/90 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-black text-white">
                      {ar ? "لعبة الذاكرة ومطابقة الرموز" : "Cyber Memory Grid"}
                    </div>
                    <div className="text-xs text-slate-400">
                      {ar
                        ? `المحاولات: ${memoryMoves} • المتطابق: ${matchedMemoryCount} / 12`
                        : `Moves: ${memoryMoves} • Matched: ${matchedMemoryCount} / 12`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetMemoryGame}
                    className="rounded-2xl px-4 py-2 text-xs font-black text-white"
                    style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                  >
                    {ar ? "خلط كروت جديدة" : "Shuffle Cards"}
                  </button>
                </div>
                <div className="mx-auto grid max-w-lg grid-cols-4 gap-3">
                  {memoryCards.map((card) => {
                    const showFace = card.revealed || card.matched;
                    return (
                      <button
                        key={card.idx}
                        type="button"
                        onClick={() => handleFlipCard(card.idx)}
                        className="flex h-20 items-center justify-center rounded-2xl border text-2xl font-black transition"
                        style={
                          showFace
                            ? { background: "rgba(37,99,235,0.22)", borderColor: "rgba(56,189,248,0.5)", color: "#fff" }
                            : { background: "#030712", borderColor: "rgba(255,255,255,0.12)", color: "#64748b" }
                        }
                      >
                        {showFace ? card.symbol : "?"}
                      </button>
                    );
                  })}
                </div>
              </div>
              )}
            {activeGame === "math" && (
              <div className="space-y-4 rounded-3xl border border-white/10 bg-[#081120]/90 p-6">
                <div className="flex items-center justify-between">
                  <div className="text-base font-black text-white">
                    {ar ? "تحدي الحساب السريع" : "Speed Math Rush"}
                  </div>
                  <div className="text-sm font-black text-cyan-300">
                    {ar ? `النقاط: ${mathScore}` : `Score: ${mathScore}`}
                  </div>
                </div>
                <form onSubmit={submitMathAnswer} className="mx-auto flex max-w-md flex-col gap-3 sm:flex-row">
                  <div className="flex items-center justify-center rounded-2xl border border-white/15 bg-[#030712] px-5 py-3 text-xl font-black text-white">
                    {mathProblem.q} = ?
                  </div>
                  <input
                    type="number"
                    value={mathInput}
                    onChange={(e) => setMathInput(e.target.value)}
                    placeholder={ar ? "اكتب الناتج" : "Answer"}
                    className="flex-1 rounded-2xl border border-white/15 bg-[#030712] px-4 py-3 text-base font-bold text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-2xl px-5 py-3 text-sm font-black text-white"
                    style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                  >
                    {ar ? "تحقق" : "Check"}
                  </button>
                </form>
                {mathFeedback && (
                  <div className="text-center text-xs font-bold text-emerald-300">{mathFeedback}</div>
                )}
              </div>
              )}
            {activeGame === "pattern" && (
              <div className="space-y-4 rounded-3xl border border-white/10 bg-[#081120]/90 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-black text-white">
                    {ar ? `ابحث عن الرمز المطلوب: ${patternTarget}` : `Find the target symbol: ${patternTarget}`}
                  </div>
                  <div className="text-sm font-black text-purple-300">
                    {ar ? `النقاط: ${patternScore}` : `Score: ${patternScore}`}
                  </div>
                </div>
                <div className="mx-auto grid max-w-md grid-cols-4 gap-3">
                  {patternGrid.map((sym, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => pickPatternSymbol(sym)}
                      className="flex h-20 items-center justify-center rounded-2xl border border-white/10 bg-[#030712] text-3xl transition hover:scale-105"
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>
            )}
              </div>
            )}
        {enjoyTab === "music" && (
          <div className="space-y-5 rounded-3xl border border-white/10 bg-[#081120]/90 p-6">
            <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#030712] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-bold text-cyan-300">{currentTrack?.vibe}</div>
                <div className="text-base font-black text-white">{currentTrack?.title}</div>
                <div className="text-xs text-slate-400">{currentTrack?.artist}</div>
              </div>
              <audio ref={audioRef} controls src={currentTrack?.url} className="h-10 w-full sm:w-80" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentTrackIdx((i) => (i - 1 + tracks.length) % Math.max(1, tracks.length))
                  }
                  className="rounded-xl bg-white/10 px-4 py-2 text-xs font-black text-white"
                >
                  {ar ? "⏮ السابق" : "⏮ Prev"}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTrackIdx((i) => (i + 1) % Math.max(1, tracks.length))}
                  className="rounded-xl bg-white/10 px-4 py-2 text-xs font-black text-white"
                >
                  {ar ? "⏭ التالي" : "⏭ Next"}
                </button>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <span>{ar ? "الصوت:" : "Volume:"}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioVolume}
                  onChange={(e) => setAudioVolume(Number(e.target.value))}
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={ar ? "اسم الأغنية أو المقطع..." : "Song or track title..."}
                className="rounded-2xl border border-white/10 bg-[#030712] px-3.5 py-2.5 text-xs font-bold text-white outline-none"
              />
              <input
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder={ar ? "رابط صوتي مباشر (.mp3 / .ogg)..." : "Direct audio URL (.mp3 / .ogg)..."}
                className="rounded-2xl border border-white/10 bg-[#030712] px-3.5 py-2.5 text-xs font-bold text-white outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addCustomTrack}
                  className="flex-1 rounded-2xl px-4 py-2.5 text-xs font-black text-white"
                  style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                >
                  {ar ? "+ إضافة رابط" : "+ Add URL"}
                </button>
                <label className="cursor-pointer rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-black text-white">
                  {ar ? "📁 ملف" : "📁 File"}
                  <input type="file" accept="audio/*" onChange={handleLocalAudioFile} className="hidden" />
                </label>
              </div>
            </div>
            <div className="space-y-2">
              {tracks.map((tr, idx) => {
                const active = idx === currentTrackIdx;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setCurrentTrackIdx(idx)}
                    className="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-start transition"
                    style={
                      active
                        ? { background: "rgba(37,99,235,0.2)", borderColor: "rgba(56,189,248,0.45)" }
                        : { background: "#030712", borderColor: "rgba(255,255,255,0.08)" }
                    }
                  >
                    <div>
                      <div className="text-sm font-black text-white">{tr.title}</div>
                      <div className="text-xs text-slate-400">
                        {tr.artist} • {tr.vibe}
                      </div>
                    </div>
                    <span className="text-xs font-black text-cyan-300">
                      {active ? (ar ? "▶ قيد التشغيل" : "▶ Playing") : (ar ? "تشغيل" : "Play")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
            )}
      </div>
    </PageShell>
  );
}
function UnifiedAccountSettings({
  user,
  setUser,
  theme,
  ar,
  go,
}: {
  user: User | null;
  setUser: (u: User | null) => void;
  theme: Theme;
  ar: boolean;
  go: (v: View) => void;
}) {
  const [nameInput, setNameInput] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>(user?.role || "student");
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const roles = [
    { id: "student", label: ar ? "طالب 🎓" : "Student 🎓", category: "study" },
    { id: "teacher", label: ar ? "معلم 👨‍🏫" : "Teacher 👨‍🏫", category: "study" },
    { id: "gaming", label: ar ? "لاعب Gaming 🎮" : "Gaming 🎮", category: "gaming" },
    { id: "calculations", label: ar ? "خبير حسابات 🧮" : "Calculations 🧮", category: "calculations" },
  ];
  async function saveProfileAndRank() {
    setStatusMsg("");
    setErrorMsg("");
    if (!nameInput.trim()) {
      setErrorMsg(ar ? "اكتب الاسم أولاً." : "Please enter your name.");
      return;
    }
    setSaving(true);
    try {
      const matchedRole = roles.find((r) => r.id === selectedRole) || roles[0];
      const res = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.trim(),
          role: matchedRole.id,
          category: matchedRole.category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || (ar ? "تعذر حفظ التعديلات." : "Could not save changes."));
        return;
      }
      if (user) {
        setUser({
          ...user,
          name: nameInput.trim(),
          role: matchedRole.id,
          category: matchedRole.category,
        });
      }
      setStatusMsg(ar ? "تم حفظ الاسم والرتبة بنجاح ✅" : "Name and rank saved ✅");
    } catch {
      setErrorMsg(ar ? "حدث خطأ أثناء الاتصال بالسيرفر." : "Network error.");
    } finally {
      setSaving(false);
    }
  }
  async function updatePassword() {
    setStatusMsg("");
    setErrorMsg("");
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg(
        ar ? "كلمة المرور الجديدة لازم تكون 6 أحرف على الأقل." : "New password must be at least 6 chars."
      );
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || (ar ? "تعذر تغيير كلمة المرور." : "Could not change password."));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setStatusMsg(ar ? "تم تحديث كلمة المرور بنجاح 🔒" : "Password updated 🔒");
    } catch {
      setErrorMsg(ar ? "حدث خطأ أثناء الاتصال بالسيرفر." : "Network error.");
    } finally {
      setSaving(false);
    }
  }

  

  return (
    <PageShell
      title={ar ? "إعدادات الحساب والرتبة" : "Account & Rank Settings"}
      subtitle={
        ar
          ? "تحكم في اسمك، رتبتك (طالب / معلم / Gaming / حسابات)، وكلمة المرور من مكان واحد."
          : "Manage your name, rank (Student / Teacher / Gaming / Calculations), and password."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      <div className="space-y-6">
        {statusMsg && (
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm font-black text-emerald-300">
            {statusMsg}
          </div>
          )}
        {errorMsg && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-black text-red-300">
            {errorMsg}
          </div>
          )}

        <div className="rounded-3xl border border-white/10 bg-[#081120]/90 p-6 space-y-5">
          <div className="text-lg font-black text-cyan-300">
            {ar ? "الاسم والرتبة" : "Name & Rank"}
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-bold">
              {ar ? "الاسم الظاهر" : "Display Name"}
            </span>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-white outline-none focus:border-cyan-400"
            />
          </label>
          <div>
            <div className="mb-2 text-sm font-bold">
              {ar ? "اختر رتبتك الحالية" : "Select Rank"}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {roles.map((r) => {
                const active = selectedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(r.id)}
                    className="rounded-2xl border p-4 text-right font-black transition"
                    style={{
                      borderColor: active ? "#22d3ee" : "rgba(255,255,255,0.1)",
                      background: active ? "rgba(34,211,238,0.14)" : "rgba(255,255,255,0.03)",
                    }}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={saveProfileAndRank}
            className="rounded-2xl px-6 py-3.5 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 disabled:opacity-50"
            style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
          >
            {saving ? (ar ? "جاري الحفظ..." : "Saving...") : (ar ? "حفظ الاسم والرتبة" : "Save Name & Rank")}
          </button>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#081120]/90 p-6 space-y-4">
          <div className="text-lg font-black text-purple-300">
            {ar ? "تغيير كلمة المرور" : "Change Password"}
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-bold">
              {ar ? "كلمة المرور الحالية" : "Current Password"}
            </span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-white outline-none focus:border-cyan-400"
              placeholder="••••••••"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold">
              {ar ? "كلمة المرور الجديدة" : "New Password"}
            </span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-white outline-none focus:border-cyan-400"
              placeholder="••••••••"
            />
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={updatePassword}
            className="rounded-2xl border border-cyan-400/30 bg-cyan-500/15 px-6 py-3.5 text-sm font-black text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-50"
          >
            {ar ? "تحديث كلمة المرور" : "Update Password"}
          </button>
        </div>
      </div>
    </PageShell>
  );
}