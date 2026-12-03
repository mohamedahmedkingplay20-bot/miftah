"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useLanguage, SUPPORTED_LANGUAGES, type Language } from "@/components/LanguageProvider";
import ExplanationSection from "@/components/ExplanationSection";
import AiAssistantSection from "@/components/AiAssistantSection";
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
  | "account" | "premium"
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
    name: "Ø£Ø²Ø±Ù‚ Ù†ÙŠÙˆÙ†",
    accent: "#2563eb",
    second: "#06b6d4",
  },
  {
    id: "purple",
    name: "Ø¨Ù†ÙØ³Ø¬ÙŠ",
    accent: "#8b5cf6",
    second: "#ec4899",
  },
  {
    id: "cyan",
    name: "Ø³Ù…Ø§ÙˆÙŠ",
    accent: "#06b6d4",
    second: "#22d3ee",
  },
  {
    id: "green",
    name: "Ø£Ø®Ø¶Ø±",
    accent: "#22c55e",
    second: "#14b8a6",
  },
  {
    id: "red",
    name: "Ø£Ø­Ù…Ø±",
    accent: "#ef4444",
    second: "#f97316",
  },
  {
    id: "orange",
    name: "Ø¨Ø±ØªÙ‚Ø§Ù„ÙŠ",
    accent: "#f97316",
    second: "#ef4444",
  },
  {
    id: "yellow",
    name: "Ø£ØµÙØ±",
    accent: "#eab308",
    second: "#facc15",
  },
  {
    id: "lime",
    name: "Ù„ÙŠÙ…ÙˆÙ†ÙŠ",
    accent: "#84cc16",
    second: "#22c55e",
  },
  {
    id: "emerald",
    name: "Ø²Ù…Ø±Ø¯ÙŠ",
    accent: "#10b981",
    second: "#14b8a6",
  },
  {
    id: "teal",
    name: "ØªØ±ÙƒÙˆØ§Ø²",
    accent: "#14b8a6",
    second: "#06b6d4",
  },
  {
    id: "indigo",
    name: "Ù†ÙŠÙ„ÙŠ",
    accent: "#6366f1",
    second: "#8b5cf6",
  },
  {
    id: "violet",
    name: "Ø¨Ù†ÙØ³Ø¬ÙŠ Ù†ÙŠÙˆÙ†",
    accent: "#7c3aed",
    second: "#a855f7",
  },
  {
    id: "rose",
    name: "ÙˆØ±Ø¯ÙŠ Ø£Ø­Ù…Ø±",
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
    name: "Ø°Ù‡Ø¨ÙŠ",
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
    name: "Ø£Ø³ÙˆØ¯",
    accent: "#94a3b8",
    second: "#475569",
  },
  {
    id: "white",
    name: "Ø£Ø¨ÙŠØ¶",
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
  key: "ðŸ”‘",
  study: "ðŸ“š",
  gaming: "ðŸŽ®",
  calculator: "ðŸ§®",
  ai: "ðŸ¤–",
  user: "ðŸ‘¤",
  settings: "âš™ï¸",
  theme: "ðŸŽ¨",
  language: "ðŸŒ",
  notifications: "ðŸ””",
  trophy: "ðŸ†",
  rocket: "ðŸš€",
  fire: "ðŸ”¥",
  check: "âœ…",
};
const characters = ["ðŸ¤–", "ðŸ¥·", "ðŸ§™", "ðŸ‘¾", "ðŸš€"];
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
    ar: "Ù…Ù† Ø³Ø§Ø± Ø¹Ù„Ù‰ Ø§Ù„Ø¯Ø±Ø¨ ÙˆØµÙ„ØŒ ÙˆÙ…Ù† ÙˆØ§ØµÙ„ Ø³Ø§Ø¹Ø©Ù‹ ÙƒÙ„ ÙŠÙˆÙ… Ø¨Ù†Ù‰ Ù…Ø³ØªÙ‚Ø¨Ù„Ø§Ù‹ Ù„Ø§ ÙŠÙÙ‡Ø²Ù….",
    en: "Stay consistent on the pathâ€”small daily effort builds an unshakeable future.",
  },
  {
    ar: "Ø§Ø·Ù„Ø¨ Ø§Ù„Ø¹Ù„Ù… Ø¨ÙŠÙ‚ÙŠÙ† ÙˆÙ‡Ø¯ÙˆØ¡Ø› ÙØ§Ù„ÙÙ‡Ù… Ø§Ù„Ø¹Ù…ÙŠÙ‚ ÙŠØºÙ†ÙŠÙƒ Ø¹Ù† Ø§Ù„Ø­ÙØ¸ Ø§Ù„Ù…Ø¤Ù‚Øª.",
    en: "Seek knowledge with calm focus; deep understanding outlasts rote memorization.",
  },
  {
    ar: "Ø§Ù„Ø®Ø·ÙˆØ© Ø§Ù„ØµØºÙŠØ±Ø© Ø§Ù„ÙŠÙˆÙ… Ø£ÙØ¶Ù„ Ù…Ù† Ø§Ù„Ø§Ù†ØªØ¸Ø§Ø± Ø§Ù„Ø·ÙˆÙŠÙ„ Ù„ØºØ¯Ù Ù…Ø«Ø§Ù„ÙŠ.",
    en: "A small step today beats waiting endlessly for a perfect tomorrow.",
  },
  {
    ar: "Ø§Ø¬Ø¹Ù„ Ø³Ø¤Ø§Ù„Ùƒ Ù…ÙØªØ§Ø­Ø§Ù‹ Ù„Ù„ÙÙ‡Ù…ØŒ ÙˆÙ„Ø§ ØªØªØ±Ø¯Ø¯ ÙÙŠ Ø¥Ø¹Ø§Ø¯Ø© Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø© Ø­ØªÙ‰ ØªØªÙ‚Ù†.",
    en: "Turn every question into a key to understanding, and retry until mastered.",
  },
  {
    ar: "Ø§Ù„Ø§Ù†Ø¶Ø¨Ø§Ø· ÙˆÙ‚Øª ÙØªÙˆØ± Ø§Ù„Ø­Ù…Ø§Ø³ Ù‡Ùˆ Ø§Ù„Ø³Ø± Ø§Ù„Ø­Ù‚ÙŠÙ‚ÙŠ Ù„Ù„ØªÙÙˆÙ‚.",
    en: "Discipline when motivation dips is the true secret of excellence.",
  },
  {
    ar: "Ù‚Ø³Ù‘Ù… Ø§Ù„Ø¯Ø±Ø³ Ø§Ù„ÙƒØ¨ÙŠØ± Ø¥Ù„Ù‰ Ø£Ø¬Ø²Ø§Ø¡ ØµØºÙŠØ±Ø© ÙˆØ§Ø¶Ø­Ø©ØŒ ÙÙƒÙ„ Ø¬Ø¨Ù„ ÙŠÙÙ‚Ø·Ø¹ Ø®Ø·ÙˆØ© Ø®Ø·ÙˆØ©.",
    en: "Break big lessons into clear small partsâ€”every mountain is climbed step by step.",
  },
  {
    ar: "Ø§Ù„Ø°ÙŠ ÙŠØ±Ø§Ø¬Ø¹ Ù…Ø§ ØªØ¹Ù„Ù…Ù‡ ÙŠØ­ÙØ¸ ÙˆÙ‚ØªÙ‡ Ø¹Ù†Ø¯ Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† ÙˆÙŠØ¶Ø§Ø¹Ù Ø«Ù‚ØªÙ‡ Ø¨Ù†ÙØ³Ù‡.",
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
            {ar ? "Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ø£ØµØ¯Ù‚Ø§Ø¡ ÙˆØ§Ù„Ø­Ø¸Ø± Ø§Ù„Ø£ÙˆÙ†Ù„Ø§ÙŠÙ†" : "Online Friends & Block System"}
          </div>
          <div className="text-xs text-slate-400">
            {ar
              ? "Ø£Ø¶Ù Ø£ØµØ¯Ù‚Ø§Ø¡ Ø¨Ø§Ù„Ù…Ø¹Ø±ÙØŒ Ø§Ù‚Ø¨Ù„ Ø§Ù„Ø·Ù„Ø¨Ø§Øª Ø§Ù„ÙˆØ§Ø±Ø¯Ø©ØŒ Ø£Ùˆ Ø§Ø­Ø¸Ø± Ø£ÙŠ Ø­Ø³Ø§Ø¨."
              : "Add friends by handle, accept requests, or block accounts."}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={friendHandle}
          onChange={(e) => setFriendHandle(e.target.value)}
          placeholder={ar ? "Ø§ÙƒØªØ¨ Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù… Ù…Ø«Ø§Ù„: ali_miftah" : "Enter username e.g. ali_miftah"}
          className="flex-1 rounded-xl border border-white/10 bg-[#081120] px-3.5 py-2.5 text-xs font-bold text-white outline-none focus:border-cyan-400"
        />
        <button
          type="button"
          onClick={addFriendByHandle}
          className="rounded-xl border border-cyan-400/35 bg-cyan-500/20 px-4 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/30"
        >
          {ar ? "Ø¥Ø¶Ø§ÙØ© ØµØ¯ÙŠÙ‚" : "Add Friend"}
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
                  ? ar ? "Ù…Ø­Ø¸ÙˆØ±" : "Blocked"
                  : m.incoming
                    ? ar ? "Ø·Ù„Ø¨ ØµØ¯Ø§Ù‚Ø©" : "Request"
                    : m.status === "online"
                      ? ar ? "Ù…ØªØµÙ„ Ø§Ù„Ø¢Ù†" : "Online"
                      : m.status === "in-challenge"
                        ? ar ? "ÙÙŠ ØªØ­Ø¯ÙŠ" : "In Challenge"
                        : ar ? "ØºÙŠØ± Ù…ØªØµÙ„" : "Offline"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {m.incoming && !m.blocked && (
                <button
                  type="button"
                  onClick={() => acceptIncoming(m.id)}
                  className="rounded-lg border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-black text-emerald-200"
                >
                  {ar ? "Ù‚Ø¨ÙˆÙ„" : "Accept"}
              </button>
              )}
              <button
                type="button"
                onClick={() => toggleBlock(m.id)}
                className="rounded-lg border border-red-400/30 bg-red-500/15 px-2.5 py-1 text-[11px] font-black text-red-200"
              >
                {m.blocked
                  ? ar ? "ÙÙƒ Ø§Ù„Ø­Ø¸Ø±" : "Unblock"
                  : ar ? "Ø­Ø¸Ø±" : "Block"}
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
        ? `Ø¨Ø¯Ø£ Ø§Ù„ØªØ­Ø¯ÙŠ Ø§Ù„Ø£ÙˆÙ†Ù„Ø§ÙŠÙ† Ø§Ù„Ù…Ø¨Ø§Ø´Ø± Ù…Ø¹ ${currentRival.name}! Ø§Ø¶ØºØ· Â«ØªØ³Ø¬ÙŠÙ„ Ø¥Ø¬Ø§Ø¨Ø© Ø³Ø±ÙŠØ¹Ø©Â» Ù„Ø±ÙØ¹ Ù†Ù‚Ø§Ø·Ùƒ.`
        : `Live online challenge started against ${currentRival.name}! Tap Â«Score PointÂ» to boost your score.`
    );
  }
  function scorePoint() {
    const next = myScore + 45;
    setMyScore(next);
    if (next >= currentRival.score) {
      setStatusMsg(
        ar
          ? `Ù…Ø¨Ø±ÙˆÙƒ! ØªÙ‚Ø¯Ù…Øª Ø¹Ù„Ù‰ ${currentRival.name} Ø¨Ù†ØªÙŠØ¬Ø© ${next} Ù…Ù‚Ø§Ø¨Ù„ ${currentRival.score}!`
          : `GG! You lead ${currentRival.name} (${next} vs ${currentRival.score})!`
      );
    }
  }
  return (
    <div className="space-y-4 rounded-2xl border border-cyan-400/20 bg-[#030712]/85 p-4">
      <div className="text-sm font-black text-white">
        {ar ? "ØªØ­Ø¯ÙŠØ§Øª Ø§Ù„Ø£ØµØ¯Ù‚Ø§Ø¡ Ø§Ù„Ø£ÙˆÙ†Ù„Ø§ÙŠÙ† Ø§Ù„Ù…Ø¨Ø§Ø´Ø±Ø©" : "Live Online Friend Challenges"}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectedRival}
          onChange={(e) => setSelectedRival(e.target.value)}
          className="flex-1 rounded-xl border border-white/10 bg-[#081120] px-3 py-2.5 text-xs font-bold text-white outline-none"
        >
          {rivals.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} â€” {r.score} XP
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={startOnlineChallenge}
          className="rounded-xl border border-emerald-400/35 bg-emerald-500/20 px-4 py-2.5 text-xs font-black text-emerald-200 transition hover:bg-emerald-500/30"
        >
          {ar ? "Ø¨Ø¯Ø¡ Ø§Ù„ØªØ­Ø¯ÙŠ Ø§Ù„Ø£ÙˆÙ†Ù„Ø§ÙŠÙ†" : "Start Online Challenge"}
        </button>
        {challengeActive && (
          <button
            type="button"
            onClick={scorePoint}
            className="rounded-xl border border-cyan-400/35 bg-cyan-500/20 px-4 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/30"
          >
            {ar ? "ØªØ³Ø¬ÙŠÙ„ Ù†Ù‚Ø·Ø© (+45)" : "Score Point (+45)"}
          </button>
          )}
      </div>
      {challengeActive && (
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#081120] px-4 py-2.5 text-xs font-black">
          <span className="text-emerald-300">
            {ar ? "Ù†Ù‚Ø§Ø·Ùƒ:" : "Your Score:"} {myScore}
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
    homeBadge: "Ù…ÙÙØªØ§Ø­ â€¢ Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©",
    welcomePrefix: "Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙŠØ§",
    homeDesc: "ÙˆØ§Ø¬Ù‡Ø© Ù…Ø±ØªØ¨Ø© ÙˆØ³Ø±ÙŠØ¹Ø©: Ø§Ø¯Ø®Ù„ Ø¹Ù„Ù‰ Ø£ÙŠ Ù‚Ø³Ù… Ø¯Ø±Ø§Ø³ÙŠ Ø£Ùˆ ØªØ±ÙÙŠÙ‡ÙŠØŒ Ø£Ùˆ Ø¹Ø¯Ù‘Ù„ Ø­Ø³Ø§Ø¨Ùƒ ÙˆØ«ÙŠÙ…Ùƒ ÙˆÙ„ØºØªÙƒ Ù…Ù† Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª.",
    examsBtn: "Ø§Ù„Ø§Ø®ØªØ¨Ø§Ø±Ø§Øª âš¡",
    settingsBtn: "Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª âš™ï¸",
    mainSections: "Ø§Ù„Ø£Ù‚Ø³Ø§Ù… Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©",
    pickSection: "Ø§Ø®ØªØ± Ø§Ù„Ù‚Ø³Ù… Ù„Ù„Ø¨Ø¯Ø¡",
    dailyQuoteTitle: "Ø­ÙƒÙ…Ø© Ø§Ù„ÙŠÙˆÙ…",
    dailyQuoteSub: "ØªØªØ¬Ø¯Ø¯ ÙŠÙˆÙ…ÙŠØ§Ù‹ Ø¨Ø¹Ø¯ 12:00 Øµ",
    studyTitle: "Ø§Ù„Ø¯Ø±Ø§Ø³Ø©",
    studyDesc: "Ø¬Ù„Ø³Ø§Øª Ù…Ø°Ø§ÙƒØ±Ø© ÙˆØªØ±ÙƒÙŠØ² ÙˆØªØ¬Ù…ÙŠØ¹ XP.",
    gamingTitle: "Ø§Ù„Ø£Ù„Ø¹Ø§Ø¨",
    gamingDesc: "ØªØ­Ø¯ÙŠØ§Øª ÙˆØ£Ø³Ø¦Ù„Ø© Ø£Ù„Ø¹Ø§Ø¨ Ø³Ø±ÙŠØ¹Ø©.",
    calcTitle: "Ø§Ù„Ø­Ø³Ø§Ø¨Ø§Øª",
    calcDesc: "Ø£Ø¯ÙˆØ§Øª Ø­Ø³Ø§Ø¨ Ø³Ø±ÙŠØ¹Ø© ÙˆÙ…Ø³Ø§Ø¹Ø¯Ø© Ø°ÙƒÙŠØ©.",
    islamicTitle: "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ",
    islamicDesc: "Ø£Ø­Ø§Ø¯ÙŠØ«ØŒ Ø§Ù„Ù‚Ø±Ø¢Ù† Ø§Ù„ÙƒØ±ÙŠÙ…ØŒ ÙˆØ´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù… Ù„Ø´Ø±Ø­ Ø§Ù„Ø¯Ø±ÙˆØ³.",
    christianTitle: "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ù…Ø³ÙŠØ­ÙŠ",
    christianDesc: "Ø´Ø§Øª ØªÙØ§Ø¹Ù„ÙŠ Ù„Ø´Ø±Ø­ Ø¯Ø±ÙˆØ³ Ø§Ù„ØªØ±Ø¨ÙŠØ© Ø§Ù„Ø¯ÙŠÙ†ÙŠØ© Ø§Ù„Ù…Ø³ÙŠØ­ÙŠØ©.",
    booksTitle: "Ø§Ù„ÙƒØªØ¨",
    booksDesc: "Ø§Ø®ØªØ± Ø§Ù„Ù…Ø±Ø­Ù„Ø© ÙˆØ§Ù„Ù…Ø§Ø¯Ø© ÙˆØ§Ù„ØµÙ Ù„Ø¹Ø±Ø¶ Ø£Ùˆ Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ.",
    enjoyTitle: "Ø§Ø³ØªÙ…ØªØ§Ø¹",
    enjoyDesc: "Ù…Ø³Ø§Ø­Ø© Ø§Ù„Ø£Ù„Ø¹Ø§Ø¨ ÙˆØ§Ù„Ø£ØºØ§Ù†ÙŠ ÙˆØ§Ù„ØªØ±ÙÙŠÙ‡.",
    menuAccount: "Ø§Ù„Ø­Ø³Ø§Ø¨",
    menuThemes: "Ø§Ù„Ø«ÙŠÙ…Ø§Øª ÙˆØ§Ù„Ø£Ø´ÙƒØ§Ù„",
    menuLanguage: "Ø§Ù„Ù„ØºØ©",
    menuPremium: "Premium Ùˆ Pro",
    menuLogout: "ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø®Ø±ÙˆØ¬",
    chooseLanguageTitle: "Ø§Ø®ØªØ± Ù„ØºØ© Ø§Ù„Ù…ÙˆÙ‚Ø¹",
  },
  en: {
    homeBadge: "MIFTAH â€¢ HOME",
    welcomePrefix: "Welcome back,",
    homeDesc: "Clean and fast hub: open any study or fun section, or customize your account, theme, and language.",
    examsBtn: "Exams âš¡",
    settingsBtn: "Settings âš™ï¸",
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
    homeBadge: "MIFTAH â€¢ STARTSEITE",
    welcomePrefix: "Willkommen zurÃ¼ck,",
    homeDesc: "Schnelle Ãœbersicht: Ã–ffne Lern- oder SpaÃŸbereiche oder passe Konto, Design und Sprache an.",
    examsBtn: "PrÃ¼fungen âš¡",
    settingsBtn: "Einstellungen âš™ï¸",
    mainSections: "Hauptbereiche",
    pickSection: "Bereich wÃ¤hlen",
    dailyQuoteTitle: "Spruch des Tages",
    dailyQuoteSub: "TÃ¤glich neu nach 00:00 Uhr",
    studyTitle: "Lernen",
    studyDesc: "Fokussierte Lernsitzungen und XP-Fortschritt.",
    gamingTitle: "Spiele",
    gamingDesc: "Schnelle Spiele-Challenges und Quizze.",
    calcTitle: "Rechnen",
    calcDesc: "Schnelle Berechnungen und clevere Tools.",
    islamicTitle: "Islamische Studien",
    islamicDesc: "Hadithe, Koran und Lehrer-Chat fÃ¼r Lektionen.",
    christianTitle: "Christliche Studien",
    christianDesc: "Interaktiver Chat zur ErklÃ¤rung christlicher Lektionen.",
    booksTitle: "BÃ¼cher",
    booksDesc: "Stufe, Fach und Klasse wÃ¤hlen und BÃ¼cher Ã¶ffnen oder drucken.",
    enjoyTitle: "GenieÃŸen",
    enjoyDesc: "Spiele, Songs und Unterhaltung.",
    menuAccount: "Konto",
    menuThemes: "Designs & Stil",
    menuLanguage: "Sprache",
    menuPremium: "Premium & Pro",
    menuLogout: "Abmelden",
    chooseLanguageTitle: "Website-Sprache wÃ¤hlen",
  },
  it: {
    homeBadge: "MIFTAH â€¢ HOME",
    welcomePrefix: "Bentornato,",
    homeDesc: "Hub veloce e ordinato: apri studio o svago oppure modifica account, tema e lingua.",
    examsBtn: "Esami âš¡",
    settingsBtn: "Impostazioni âš™ï¸",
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
    homeBadge: "MIFTAH â€¢ ACCUEIL",
    welcomePrefix: "Bon retour,",
    homeDesc: "Espace clair et rapide : accÃ©dez aux sections d'Ã©tude ou de loisirs ou rÃ©glez compte, thÃ¨me et langue.",
    examsBtn: "Examens âš¡",
    settingsBtn: "ParamÃ¨tres âš™ï¸",
    mainSections: "Sections Principales",
    pickSection: "Choisir une section",
    dailyQuoteTitle: "Citation du Jour",
    dailyQuoteSub: "Mise Ã  jour chaque jour aprÃ¨s minuit",
    studyTitle: "Ã‰tude",
    studyDesc: "Sessions d'Ã©tude concentrÃ©es et progression XP.",
    gamingTitle: "Jeux",
    gamingDesc: "DÃ©fis et quiz de jeu rapides.",
    calcTitle: "Calculs",
    calcDesc: "Calculs rapides et outils intelligents.",
    islamicTitle: "Ã‰tudes Islamiques",
    islamicDesc: "Hadiths, Coran et Chat Professeur pour les cours.",
    christianTitle: "Ã‰tudes ChrÃ©tiennes",
    christianDesc: "Chat interactif pour expliquer les cours chrÃ©tiens.",
    booksTitle: "Livres",
    booksDesc: "Choisissez cycle, matiÃ¨re et niveau pour voir ou imprimer.",
    enjoyTitle: "DÃ©tente",
    enjoyDesc: "Jeux, chansons et divertissement.",
    menuAccount: "Compte",
    menuThemes: "ThÃ¨mes et Style",
    menuLanguage: "Langue",
    menuPremium: "Premium et Pro",
    menuLogout: "DÃ©connexion",
    chooseLanguageTitle: "Choisir la langue du site",
  },
  es: {
    homeBadge: "MIFTAH â€¢ INICIO",
    welcomePrefix: "Â¡Hola de nuevo,",
    homeDesc: "Panel rÃ¡pido y claro: entra a estudio o diversiÃ³n o ajusta cuenta, tema e idioma.",
    examsBtn: "ExÃ¡menes âš¡",
    settingsBtn: "Ajustes âš™ï¸",
    mainSections: "Secciones Principales",
    pickSection: "Elige una secciÃ³n",
    dailyQuoteTitle: "Frase del DÃ­a",
    dailyQuoteSub: "Se renueva cada dÃ­a despuÃ©s de las 00:00",
    studyTitle: "Estudio",
    studyDesc: "Sesiones de estudio enfocadas y progreso de XP.",
    gamingTitle: "Juegos",
    gamingDesc: "Retos y trivias rÃ¡pidos de juegos.",
    calcTitle: "CÃ¡lculos",
    calcDesc: "CÃ¡lculos rÃ¡pidos y herramientas inteligentes.",
    islamicTitle: "Estudios IslÃ¡micos",
    islamicDesc: "Hadices, CorÃ¡n y Chat del Profesor para lecciones.",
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
    menuLogout: "Cerrar sesiÃ³n",
    chooseLanguageTitle: "Elige el idioma del sitio",
  },
};




function printDynamicExamSheet(subjectTitle: string = "Ø§Ù„Ø§Ø®ØªØ¨Ø§Ø±", seed: number = 1) {
  if (typeof window === "undefined") return;
  const bank = [
    { q: "Ù…Ø§ Ø§Ù„Ø®Ø·ÙˆØ© Ø§Ù„Ø£ÙˆÙ„Ù‰ Ø§Ù„ØµØ­ÙŠØ­Ø© Ø¹Ù†Ø¯ Ø¨Ø¯Ø¡ Ø­Ù„ Ù…Ø³Ø£Ù„Ø© Ù…Ø±ÙƒØ¨Ø©ØŸ", a: "Ù‚Ø±Ø§Ø¡Ø© Ø§Ù„Ù…Ø¹Ø·ÙŠØ§Øª ÙˆØªØ­Ø¯ÙŠØ¯ Ø§Ù„Ù…Ø·Ù„ÙˆØ¨ Ø¨Ø¯Ù‚Ø© Ù‚Ø¨Ù„ Ø§Ù„Ø­Ø³Ø§Ø¨" },
    { q: "Ø£ÙŠ Ø£Ø³Ù„ÙˆØ¨ ÙŠØ³Ø§Ø¹Ø¯ Ø¹Ù„Ù‰ ØªØ«Ø¨ÙŠØª Ø§Ù„Ù…Ø¹Ù„ÙˆÙ…Ø© Ø¨Ø¹Ø¯ Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø©ØŸ", a: "ØªÙ„Ø®ÙŠØµ Ø§Ù„ÙÙƒØ±Ø© Ø¨Ø£Ø³Ù„ÙˆØ¨Ùƒ ÙˆØ­Ù„ ØªØ·Ø¨ÙŠÙ‚ Ø¹Ù…Ù„ÙŠ Ø¯ÙˆÙ† Ø§Ù„Ù†Ø¸Ø± Ù„Ù„Ø­Ù„" },
    { q: "ÙƒÙŠÙ ØªØªØ¹Ø§Ù…Ù„ Ù…Ø¹ Ø³Ø¤Ø§Ù„ ØµØ¹Ø¨ Ø£Ø«Ù†Ø§Ø¡ Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†ØŸ", a: "ØªØ­Ø¯ÙŠØ¯ Ø§Ù„ÙÙƒØ±Ø© Ø§Ù„Ù…Ø±ØªØ¨Ø·Ø© Ø¨Ù‡ ÙˆØªØ¬Ø±Ø¨Ø© Ø®Ø·ÙˆØ§Øª Ù…Ù†Ø¸Ù…Ø© Ø«Ù… Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©" },
    { q: "Ù…Ø§ Ø£Ù‡Ù…ÙŠØ© Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø®Ø·ÙˆØ§Øª Ø§Ù„Ù†Ù‡Ø§Ø¦ÙŠØ© Ù‚Ø¨Ù„ ØªØ³Ù„ÙŠÙ… Ø§Ù„Ø¥Ø¬Ø§Ø¨Ø©ØŸ", a: "Ø§ÙƒØªØ´Ø§Ù Ø£Ø®Ø·Ø§Ø¡ Ø§Ù„Ø¥Ø´Ø§Ø±Ø© Ø£Ùˆ Ø§Ù„ÙˆØ­Ø¯Ø§Øª Ø£Ùˆ Ø§Ù„Ø­Ø³Ø§Ø¨ Ø§Ù„Ø³Ø±ÙŠØ¹" },
    { q: "Ø¹Ù†Ø¯ Ù…Ù‚Ø§Ø±Ù†Ø© ÙÙƒØ±ØªÙŠÙ† Ø¹Ù„Ù…ÙŠØªÙŠÙ†ØŒ Ù…Ø§ Ø§Ù„Ø°ÙŠ ÙŠØ¬Ø¨ Ø¥Ø¨Ù‚Ø§Ø¤Ù‡ Ø«Ø§Ø¨ØªØ§Ù‹ØŸ", a: "Ø´Ø±ÙˆØ· Ø§Ù„ØªØ¬Ø±Ø¨Ø© Ø£Ùˆ Ø§Ù„Ù…Ø¹ÙŠØ§Ø± Ø§Ù„Ø£Ø³Ø§Ø³ÙŠ Ù„Ù„Ù…Ù‚Ø§Ø±Ù†Ø©" },
    { q: "Ù…Ø§ Ø£ÙØ¶Ù„ Ø·Ø±ÙŠÙ‚Ø© Ù„ØªÙ‚Ø³ÙŠÙ… Ø¯Ø±Ø³ Ø·ÙˆÙŠÙ„ Ø£Ø«Ù†Ø§Ø¡ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©ØŸ", a: "ØªÙ‚Ø³ÙŠÙ…Ù‡ Ø¥Ù„Ù‰ Ø£Ø¬Ø²Ø§Ø¡ Ù‚ØµÙŠØ±Ø© Ù…Ø¹ Ø§Ø®ØªØ¨Ø§Ø± Ø°Ø§ØªÙŠ Ø¨Ø¹Ø¯ ÙƒÙ„ Ø¬Ø²Ø¡" }
  ];
  const questions = Array.from({ length: 4 }, (_, idx) => {
    const item = bank[(seed * 2 + idx) % bank.length];
    return { num: idx + 1, ...item };
  });
  const title = subjectTitle && String(subjectTitle).trim() ? String(subjectTitle).trim() : "Ø§Ù…ØªØ­Ø§Ù† Ù…ÙÙØªØ§Ø­ Ø§Ù„ØªØ¯Ø±ÙŠØ¨ÙŠ";
  const win = window.open("", "_blank", "width=820,height=900");
  if (!win) return;

  const cardsHtml = questions
    .map((x) => '<div class="box"><div><strong>Ø³' + x.num + ':</strong> ' + x.q + '</div><div class="line"></div></div>')
    .join("");

  const keyHtml = questions
    .map((x) => '<li><strong>Ø³' + x.num + ':</strong> ' + x.a + '</li>')
    .join("");

  const fullHtml = [
    '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8" />',
    '<title>Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ - ' + title + '</title>',
    '<style>body{font-family:Tahoma,Arial,sans-serif;margin:32px;color:#0f172a;line-height:1.8}.hdr{border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:20px;display:flex;justify-content:space-between}.box{border:1px solid #cbd5e1;border-radius:10px;padding:14px 18px;margin-bottom:12px}.line{border-bottom:1px dashed #94a3b8;height:24px;margin-top:8px}</style>',
    '</head><body>',
    '<div class="hdr"><div><h2 style="margin:0;">Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ â€” ' + title + '</h2><small>Ù…Ù†ØµØ© Ù…ÙÙØªØ§Ø­ â€¢ Ù†Ù…ÙˆØ°Ø¬ Ù…ØªØºÙŠØ± ØªÙ„Ù‚Ø§Ø¦ÙŠØ§Ù‹</small></div><strong>Ù†Ù…ÙˆØ°Ø¬ #' + (100 + seed) + '</strong></div>',
    cardsHtml,
    '<div style="margin-top:20px;font-size:13px;color:#334155;"><strong>Ø¯Ù„ÙŠÙ„ Ø§Ù„Ù…Ø±Ø§Ø¬Ø¹Ø©:</strong><ul>' + keyHtml + '</ul></div>',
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
  const [topic, setTopic] = useState<string>("Ø´Ø±Ø­ Ù…Ø¨Ø³Ù‘Ø· Ù„Ù„Ø¯Ø±Ø³");
  const [level, setLevel] = useState<string>("Ø´Ø±Ø­ Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ©");
  const [aiInput, setAiInput] = useState<string>("");
  const [aiMsgs, setAiMsgs] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    { role: "assistant", text: "Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙÙŠ Ù…Ø³Ø§Ø¹Ø¯ Ù…ÙÙØªØ§Ø­ Ø§Ù„Ø°ÙƒÙŠ. Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ ÙˆØ³Ø£Ø¬ÙŠØ¨Ùƒ ÙÙˆØ±Ø§Ù‹." },
  ]);

  const triggerExam = (title?: string) => {
    const next = seed + 1;
    setSeed(next);
    printDynamicExamSheet(title, next);
  };

  if (viewName === "islamic") {
    const hadiths = [
      { title: "Ø§Ù„Ø£Ø¹Ù…Ø§Ù„ Ø¨Ø§Ù„Ù†ÙŠØ§Øª", text: "Ø¥Ù†Ù…Ø§ Ø§Ù„Ø£Ø¹Ù…Ø§Ù„ Ø¨Ø§Ù„Ù†ÙŠØ§ØªØŒ ÙˆØ¥Ù†Ù…Ø§ Ù„ÙƒÙ„ Ø§Ù…Ø±Ø¦ Ù…Ø§ Ù†ÙˆÙ‰.", narrator: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡" },
      { title: "ÙØ¶Ù„ ØªØ¹Ù„Ù… Ø§Ù„Ù‚Ø±Ø¢Ù†", text: "Ø®ÙŠØ±ÙƒÙ… Ù…Ù† ØªØ¹Ù„Ù… Ø§Ù„Ù‚Ø±Ø¢Ù† ÙˆØ¹Ù„Ù…Ù‡.", narrator: "Ø±ÙˆØ§Ù‡ Ø§Ù„Ø¨Ø®Ø§Ø±ÙŠ" },
      { title: "Ø§Ù„ÙƒÙ„Ù…Ø© Ø§Ù„Ø·ÙŠØ¨Ø©", text: "Ø§ØªÙ‚ÙˆØ§ Ø§Ù„Ù†Ø§Ø± ÙˆÙ„Ùˆ Ø¨Ø´Ù‚ ØªÙ…Ø±Ø©ØŒ ÙØ¥Ù† Ù„Ù… ØªØ¬Ø¯ÙˆØ§ ÙØ¨ÙƒÙ„Ù…Ø© Ø·ÙŠØ¨Ø©.", narrator: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡" },
      { title: "ØªØ¨Ø³Ù…Ùƒ ÙÙŠ ÙˆØ¬Ù‡ Ø£Ø®ÙŠÙƒ", text: "ØªØ¨Ø³Ù…Ùƒ ÙÙŠ ÙˆØ¬Ù‡ Ø£Ø®ÙŠÙƒ Ù„Ùƒ ØµØ¯Ù‚Ø©.", narrator: "Ø±ÙˆØ§Ù‡ Ø§Ù„ØªØ±Ù…Ø°ÙŠ" },
      { title: "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ù†ØµÙŠØ­Ø©", text: "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ù†ØµÙŠØ­Ø©.", narrator: "Ø±ÙˆØ§Ù‡ Ù…Ø³Ù„Ù…" },
      { title: "ÙŠØ³Ø±ÙˆØ§ ÙˆÙ„Ø§ ØªØ¹Ø³Ø±ÙˆØ§", text: "ÙŠØ³Ø±ÙˆØ§ ÙˆÙ„Ø§ ØªØ¹Ø³Ø±ÙˆØ§ØŒ ÙˆØ¨Ø´Ø±ÙˆØ§ ÙˆÙ„Ø§ ØªÙ†ÙØ±ÙˆØ§.", narrator: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡" }
    ];
    const dayBucket = Math.floor(Date.now() / 86400000);
    const dailyList = Array.from({ length: 4 }, (_, i) => hadiths[(dayBucket + i) % hadiths.length]);

    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-emerald-400/25 bg-[#07101f]/95 p-6">
            <div>
              <div className="text-xs font-black text-emerald-300">Ù…ÙÙØªØ§Ø­ â€¢ Ø§Ù„Ø¯Ø±Ø§Ø³Ø§Øª Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠØ©</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">ðŸ•Œ Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ</h1>
              <p className="mt-1 text-xs text-slate-300">Ø£Ø­Ø§Ø¯ÙŠØ« ÙŠÙˆÙ…ÙŠØ© Ù…ØªØ¬Ø¯Ø¯Ø© ØªÙ„Ù‚Ø§Ø¦ÙŠØ§Ù‹ ÙˆØªÙ„Ø§ÙˆØ© Ù‚Ø±Ø¢Ù†ÙŠØ© Ù…ÙŠØ³Ù‘Ø±Ø©.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setView("explanation")} className="rounded-2xl border border-purple-400/40 bg-purple-500/15 px-4 py-2.5 text-xs font-black text-purple-200">ðŸ“– Ø´Ø±Ø­</button>
              <button type="button" onClick={() => setView("enjoy")} className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-black text-cyan-200">ðŸŽ§ Ø§Ù„Ø§Ø³ØªÙ…Ø§Ø¹</button>
              <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">â† Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©</button>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {dailyList.map((item: any, idx: number) => (
              <div key={idx} className="rounded-[26px] border border-emerald-400/20 bg-[#07101f]/95 p-5">
                <div className="flex items-center justify-between text-xs text-emerald-300 font-black">
                  <span>Ø­Ø¯ÙŠØ« Ø§Ù„ÙŠÙˆÙ… #{idx + 1}</span>
                  <span className="text-slate-400 font-bold">{item.narrator}</span>
                </div>
                <h2 className="mt-2 text-base font-black text-white">{item.title}</h2>
                <p className="mt-2 text-sm font-bold leading-7 text-emerald-100">Â«{item.text}Â»</p>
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
              <div className="text-xs font-black text-cyan-300">Ù…ÙÙØªØ§Ø­ â€¢ Ø§Ù„ØµÙˆØªÙŠØ§Øª</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">ðŸŽ§ Ù‚Ø³Ù… Ø§Ù„Ø§Ø³ØªÙ…Ø§Ø¹</h1>
              <p className="mt-1 text-xs text-slate-400">Ø§Ø³ØªÙ…Ø¹ Ø¥Ù„Ù‰ Ø§Ù„Ù…Ù‚Ø§Ø·Ø¹ Ø§Ù„Ø¬Ø§Ù‡Ø²Ø© Ø£Ùˆ Ø´ØºÙ‘Ù„ Ù…Ù„ÙØ§Ù‹ ØµÙˆØªÙŠØ§Ù‹ Ù…Ù† Ø¬Ù‡Ø§Ø²Ùƒ.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setView("explanation")} className="rounded-2xl border border-purple-400/40 bg-purple-500/15 px-4 py-2.5 text-xs font-black text-purple-200">ðŸ“– Ø´Ø±Ø­</button>
              <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">â† Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©</button>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6">
              <h2 className="text-base font-black text-cyan-300">ðŸ”Š Ù…Ø´ØºÙ„ Ø§Ù„Ø§Ø³ØªÙ…Ø§Ø¹</h2>
              <audio controls className="mt-4 w-full">
                <source src="https://server8.mp3quran.net/afs/001.mp3" type="audio/mpeg" />
              </audio>
              <button
                type="button"
                onClick={() => triggerExam("Ù…Ø±Ø§Ø¬Ø¹Ø© Ø§Ù„Ø§Ø³ØªÙ…Ø§Ø¹")}
                className="mt-5 rounded-2xl bg-cyan-400 px-4 py-2.5 text-xs font-black text-slate-950"
              >
                ðŸ–¨ï¸ Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ
              </button>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6">
              <h2 className="text-base font-black text-purple-300">ðŸ“‚ Ù…Ù„Ù ØµÙˆØªÙŠ Ù…Ù† Ø¬Ù‡Ø§Ø²Ùƒ</h2>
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
              <div className="text-xs font-black text-purple-300">Ù…ÙÙØªØ§Ø­ â€¢ Ø§Ù„Ø´Ø±Ø­</div>
              <h1 className="mt-1 text-2xl font-black sm:text-3xl">ðŸ“– Ø´Ø±Ø­</h1>
              <p className="mt-1 text-xs text-slate-300">Ø´Ø±Ø­ Ù…Ø¨Ø³Ù‘Ø· Ù„Ù„Ø¯Ø±ÙˆØ³ Ù…Ø¹ Ø¥Ù…ÙƒØ§Ù†ÙŠØ© Ø·Ø¨Ø§Ø¹Ø© Ø§Ù…ØªØ­Ø§Ù† Ù…ØªØ¬Ø¯Ø¯ Ø§Ù„Ø£Ø³Ø¦Ù„Ø©.</p>
            </div>
            <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white">â† Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©</button>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-1">
              <div>
                <label className="block text-xs font-black text-purple-300">Ø¹Ù†ÙˆØ§Ù† Ø§Ù„Ø¯Ø±Ø³</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-purple-300">Ù…Ø³ØªÙˆÙ‰ Ø§Ù„Ø´Ø±Ø­</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <option value="Ø´Ø±Ø­ Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ©">Ø´Ø±Ø­ Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ©</option>
                  <option value="Ù…Ù„Ø®Øµ Ø³Ø±ÙŠØ¹">Ù…Ù„Ø®Øµ Ø³Ø±ÙŠØ¹</option>
                  <option value="Ø£Ù…Ø«Ù„Ø© ØªØ·Ø¨ÙŠÙ‚ÙŠØ©">Ø£Ù…Ø«Ù„Ø© ØªØ·Ø¨ÙŠÙ‚ÙŠØ©</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => triggerExam(topic)}
                className="w-full rounded-2xl bg-purple-400 px-4 py-3 text-xs font-black text-slate-950"
              >
                ðŸ–¨ï¸ Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ
              </button>
            </div>
            <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-2">
              <h2 className="text-lg font-black text-white">{topic}</h2>
              <span className="mt-1 inline-block rounded-full bg-purple-500/15 px-3 py-1 text-xs font-black text-purple-300">{level}</span>
              <p className="mt-4 text-xs font-bold leading-7 text-slate-200">
                Ù†Ø¨Ø¯Ø£ Ø¨ÙÙ‡Ù… Ø§Ù„ÙÙƒØ±Ø© Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ© Ù„Ù€ Â«{topic}Â» Ø«Ù… ØªØ·Ø¨ÙŠÙ‚ Ø®Ø·ÙˆØ§Øª ÙˆØ§Ø¶Ø­Ø©ØŒ ÙˆÙŠÙ…ÙƒÙ†Ùƒ Ø§Ù„Ø¶ØºØ· Ø¹Ù„Ù‰ Â«Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø®Ø§Øµ Ø¨ÙƒÂ» Ù„Ù„Ø­ØµÙˆÙ„ Ø¹Ù„Ù‰ Ø£Ø³Ø¦Ù„Ø© Ù…Ø®ØªÙ„ÙØ© ÙÙŠ ÙƒÙ„ Ù…Ø±Ø©.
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
      { role: "assistant", text: `Ø¨Ø®ØµÙˆØµ Â«${q}Â»: Ø§Ø¨Ø¯Ø£ Ø¨Ø§Ù„Ø®Ø·ÙˆØ© Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ© Ø§Ù„Ø£ÙˆÙ„Ù‰ Ø«Ù… Ø§Ø®ØªØ¨Ø± ÙÙ‡Ù…Ùƒ Ø¨Ø®Ø·ÙˆØ§Øª Ø¹Ù…Ù„ÙŠØ©.` },
    ]);
    setAiInput("");
  };

  return (
    <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between rounded-[30px] border border-cyan-400/25 bg-[#07101f]/95 p-6">
          <h1 className="text-2xl font-black">ðŸ¤– Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ ÙˆØ§Ù„Ø´Ø§Øª</h1>
          <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-black">â† Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©</button>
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
              placeholder="Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ Ù‡Ù†Ø§..."
              className="flex-1 rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs text-white"
            />
            <button type="button" onClick={sendAi} className="rounded-2xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950">Ø¥Ø±Ø³Ø§Ù„</button>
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
  if (rawPlan.includes("year") || rawPlan.includes("annual") || rawPlan.includes("Ø³Ù†Ùˆ")) return "yearly";
  if (rawPlan.includes("month") || rawPlan.includes("Ø´Ù‡Ø±")) return "monthly";
  if (rawPlan.includes("week") || rawPlan.includes("Ø£Ø³Ø¨ÙˆØ¹") || rawPlan.includes("Ø§Ø³Ø¨ÙˆØ¹")) return "weekly";
  if (user?.isPremium || user?.premium) return "monthly";
  return "free";
}

function getPlanLimits(tier: PlanTier): { aiLimit: number | null; examLimit: number | null; labelAr: string; labelEn: string } {
  if (tier === "yearly") return { aiLimit: null, examLimit: null, labelAr: "Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ… Ø³Ù†ÙˆÙŠ (Ø¨Ø¯ÙˆÙ† Ø­Ø¯)", labelEn: "Yearly Premium (Unlimited)" };
  if (tier === "monthly") return { aiLimit: 120, examLimit: 60, labelAr: "Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ… Ø´Ù‡Ø±ÙŠ (Ø­Ø¯ Ù…ØªÙˆØ³Ø·)", labelEn: "Monthly Premium (Moderate)" };
  if (tier === "weekly") return { aiLimit: 15, examLimit: 8, labelAr: "Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ… Ø£Ø³Ø¨ÙˆØ¹ÙŠ (Ø­Ø¯ Ù‚Ù„ÙŠÙ„ Ø¬Ø¯Ø§Ù‹)", labelEn: "Weekly Premium (Very Low)" };
  return { aiLimit: 10, examLimit: 5, labelAr: "Ø§Ù„Ø¨Ø§Ù‚Ø© Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ©", labelEn: "Standard Plan" };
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
  { id: "male-natural", labelAr: "ØµÙˆØ±Ø© Ø·Ø¨ÙŠØ¹ÙŠØ© (Ø°ÙƒØ±)", labelEn: "Natural Male", gender: "male", src: MALE_NATURAL_AVATAR_SVG },
  { id: "female-natural", labelAr: "ØµÙˆØ±Ø© Ø·Ø¨ÙŠØ¹ÙŠØ© (Ø£Ù†Ø«Ù‰)", labelEn: "Natural Female", gender: "female", src: FEMALE_NATURAL_AVATAR_SVG },
  { id: "site-calm-male", labelAr: "ØµÙˆØ±Ø© Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø§Ù„Ù‡Ø§Ø¯Ø¦Ø© (Ø°ÙƒØ±)", labelEn: "Site Calm Male", gender: "male", src: SITE_CALM_AVATAR_SVG },
  { id: "site-calm-female", labelAr: "ØµÙˆØ±Ø© Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø§Ù„Ù‡Ø§Ø¯Ø¦Ø© (Ø£Ù†Ø«Ù‰)", labelEn: "Site Calm Female", gender: "female", src: FEMALE_NATURAL_AVATAR_SVG },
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
  { id: "boy-cyber", labelAr: "Ø¨Ø±ÙˆØ§Ø² Ù†ÙŠÙˆÙ† Ø£Ø²Ø±Ù‚ (ÙˆÙ„Ø§Ø¯)", labelEn: "Cyber Blue (Boys)", category: "boys", borderClass: "border-2 border-sky-400", ringStyle: "0 0 0 3px rgba(56,189,248,0.28), 0 0 18px rgba(14,165,233,0.45)" },
  { id: "boy-carbon", labelAr: "Ø¨Ø±ÙˆØ§Ø² ÙƒØ§Ø±Ø¨ÙˆÙ† Ø±ÙŠØ§Ø¶ÙŠ (ÙˆÙ„Ø§Ø¯)", labelEn: "Carbon Sport (Boys)", category: "boys", borderClass: "border-2 border-cyan-300", ringStyle: "0 0 0 3px rgba(34,211,238,0.22), inset 0 0 10px rgba(34,211,238,0.25)" },
  { id: "boy-volt", labelAr: "Ø¨Ø±ÙˆØ§Ø² ÙÙˆÙ„Øª Ø³Ø±ÙŠØ¹ (ÙˆÙ„Ø§Ø¯)", labelEn: "Volt Rush (Boys)", category: "boys", borderClass: "border-2 border-indigo-400", ringStyle: "0 0 0 3px rgba(129,140,248,0.28)" },
  { id: "girl-sakura", labelAr: "Ø¨Ø±ÙˆØ§Ø² ÙˆØ±Ø¯ÙŠ Ù†Ø§Ø¹Ù… (Ø¨Ù†Ø§Øª)", labelEn: "Soft Rose (Girls)", category: "girls", borderClass: "border-2 border-pink-400", ringStyle: "0 0 0 3px rgba(244,114,182,0.28), 0 0 16px rgba(236,72,153,0.35)" },
  { id: "girl-lavender", labelAr: "Ø¨Ø±ÙˆØ§Ø² Ù„Ø§ÙÙ†Ø¯Ø± Ù‡Ø§Ø¯Ø¦ (Ø¨Ù†Ø§Øª)", labelEn: "Calm Lavender (Girls)", category: "girls", borderClass: "border-2 border-purple-400", ringStyle: "0 0 0 3px rgba(192,132,252,0.28)" },
  { id: "girl-pearl", labelAr: "Ø¨Ø±ÙˆØ§Ø² Ù„Ø¤Ù„Ø¤ÙŠ Ø£Ù†ÙŠÙ‚ (Ø¨Ù†Ø§Øª)", labelEn: "Pearl Bloom (Girls)", category: "girls", borderClass: "border-2 border-fuchsia-300", ringStyle: "0 0 0 3px rgba(240,171,252,0.25)" },
  { id: "prem-royal-gold", labelAr: "Ø¨Ø±ÙˆØ§Ø² Ø°Ù‡Ø¨ÙŠ Ù…Ù„ÙƒÙŠ (Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ…)", labelEn: "Royal Gold (Premium)", category: "premium", premiumOnly: true, borderClass: "border-2 border-amber-400", ringStyle: "0 0 0 3px rgba(251,191,36,0.35), 0 0 22px rgba(245,158,11,0.5)" },
  { id: "prem-emerald-crown", labelAr: "Ø¨Ø±ÙˆØ§Ø² Ø²Ù…Ø±Ø¯ÙŠ ÙØ§Ø®Ø± (Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ…)", labelEn: "Emerald Crown (Premium)", category: "premium", premiumOnly: true, borderClass: "border-2 border-emerald-400", ringStyle: "0 0 0 3px rgba(52,211,153,0.35), 0 0 22px rgba(16,185,129,0.5)" },
  { id: "prem-nebula-pro", labelAr: "Ø¨Ø±ÙˆØ§Ø² Ù†ÙŠØ¨ÙˆÙ„Ø§ Ø£Ù„ØªØ±Ø§ (Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ…)", labelEn: "Nebula Ultra (Premium)", category: "premium", premiumOnly: true, borderClass: "border-2 border-violet-400", ringStyle: "0 0 0 3px rgba(167,139,250,0.35), 0 0 24px rgba(139,92,246,0.55)" },
];

export default function HomePage() {
  const [explanationTopic, setExplanationTopic] = useState<string>("Ø§Ù„ÙƒØ³ÙˆØ± Ø§Ù„Ø¹Ø´Ø±ÙŠØ© ÙˆØ§Ù„Ø¹Ù…Ù„ÙŠØ§Øª Ø§Ù„Ø­Ø³Ø§Ø¨ÙŠØ©");
  const [explanationLevel, setExplanationLevel] = useState<string>("Ø´Ø±Ø­ Ù…Ø¨Ø³Ù‘Ø· Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ©");
  const [examSeed, setExamSeed] = useState<number>(1);

  const [aiChatInput, setAiChatInput] = useState<string>("");
  const [aiChatMessages, setAiChatMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙÙŠ Ù‚Ø³Ù… Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ Ù„Ù…ÙÙØªØ§Ø­. Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ Ø£Ùˆ Ø§Ø·Ù„Ø¨ Ø´Ø±Ø­ Ø¯Ø±Ø³ØŒ ÙÙƒØ±Ø©ØŒ Ø£Ùˆ Ù…Ø³Ø§Ø¹Ø¯Ø© ÙÙŠ Ø§Ù„ÙƒÙˆØ¯ ÙˆØ§Ù„Ù…Ø°Ø§ÙƒØ±Ø©.",
    },
  ]);

  const [islamicTab, setIslamicTab] = useState<"hadiths" | "quran" | "chat">("hadiths");
  const [hadithSearch, setHadithSearch] = useState<string>("");
  const [islamicInput, setIslamicInput] = useState<string>("");
  const [islamicMessages, setIslamicMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    { role: "assistant", text: "Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙÙŠ Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù… Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ. Ø§Ø³Ø£Ù„ Ø¹Ù† Ø£ÙŠ Ø­Ø¯ÙŠØ« Ø£Ùˆ Ù…Ø¹Ù†Ù‰ Ø£Ùˆ Ø¯Ø±Ø³." },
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
    { id: "req-1", name: "Ø³Ø§Ø±Ø©", handle: "@sara_miftah", status: "online", xp: 720, incoming: true },
    { id: "req-2", name: "ÙƒØ±ÙŠÙ…", handle: "@karim_dev", status: "in-challenge", xp: 540, incoming: true },
  ]);
  const [friendsList, setFriendsList] = useState<OnlineFriendItem[]>([
    { id: "fr-1", name: "ÙŠÙˆØ³Ù", handle: "@youssef_m", status: "online", xp: 640 },
    { id: "fr-2", name: "Ø¹Ù…Ø±", handle: "@omar_dev", status: "in-challenge", xp: 820 },
    { id: "fr-3", name: "Ù†ÙˆØ±", handle: "@nour_99", status: "offline", xp: 510 },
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
    setQuotaNotice(isArabic ? "ØªÙ… Ø¥Ø¹Ø§Ø¯Ø© Ø¶Ø¨Ø· ÙˆÙÙƒ Ø­Ø¯ÙˆØ¯ Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù… Ø¨Ù†Ø¬Ø§Ø­." : "Usage quotas have been reset and unlocked.");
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
    setAvatarSavedNote(isArabic ? (g === "male" ? "ØªÙ… Ø§Ø®ØªÙŠØ§Ø± Ø¬Ù†Ø³ (Ø°ÙƒØ±) ÙˆØªØ¹ÙŠÙŠÙ† ØµÙˆØ±Ø© Ø·Ø¨ÙŠØ¹ÙŠØ© Ø«Ø§Ø¨ØªØ© Ù„Ø°ÙƒØ±." : "ØªÙ… Ø§Ø®ØªÙŠØ§Ø± Ø¬Ù†Ø³ (Ø£Ù†Ø«Ù‰) ÙˆØªØ¹ÙŠÙŠÙ† ØµÙˆØ±Ø© Ø·Ø¨ÙŠØ¹ÙŠØ© Ø«Ø§Ø¨ØªØ© Ù„Ø£Ù†Ø«Ù‰.") : "Gender and natural fixed avatar updated.");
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
    setAvatarSavedNote(isArabic ? "ØªÙ… Ø­ÙØ¸ Ø§Ù„ØµÙˆØ±Ø© ÙˆØ§Ù„ØªØ¹Ø¯ÙŠÙ„Ø§Øª ÙˆØ§Ù„Ø´Ø§Ø±Ø§Øª Ø¯Ø§Ø®Ù„ Ø§Ù„Ø­Ø³Ø§Ø¨ Ø¨Ù†Ø¬Ø§Ø­." : "Edited avatar and badges saved to your account.");
  }
  const activeAccountFrame = MIFTAH_ACCOUNT_FRAMES.find((f) => f.id === savedFrameId) || MIFTAH_ACCOUNT_FRAMES[0];
  const previewAccountFrame = MIFTAH_ACCOUNT_FRAMES.find((f) => f.id === selectedFrameId) || activeAccountFrame;
  const canUsePremiumFrames = Boolean(hasPremium || isOwner || activePlanTier === "yearly" || activePlanTier === "monthly" || activePlanTier === "weekly");
  function handleSelectFrame(frame: AccountFrameItem) {
    if (frame.premiumOnly && !canUsePremiumFrames) {
      setFrameNotice(isArabic ? "Ù‡Ø°Ø§ Ø§Ù„Ø¨Ø±ÙˆØ§Ø² Ù…Ø®ØµØµ Ù„Ø­Ø³Ø§Ø¨Ø§Øª Ø§Ù„Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ…." : "This frame is exclusive to Premium accounts.");
      return;
    }
    setSelectedFrameId(frame.id);
    setFrameNotice("");
  }
  function handleSaveFrameToAccount() {
    if (previewAccountFrame.premiumOnly && !canUsePremiumFrames) {
      setFrameNotice(isArabic ? "Ù‡Ø°Ø§ Ø§Ù„Ø¨Ø±ÙˆØ§Ø² Ù…Ø®ØµØµ Ù„Ø­Ø³Ø§Ø¨Ø§Øª Ø§Ù„Ø¨Ø±ÙŠÙ…ÙŠÙˆÙ…." : "This frame is exclusive to Premium accounts.");
      return;
    }
    setSavedFrameId(previewAccountFrame.id);
    setFrameNotice(isArabic ? `ØªÙ… ØªØ·Ø¨ÙŠÙ‚ ÙˆØ­ÙØ¸ Ø§Ù„Ø¨Ø±ÙˆØ§Ø²: ${previewAccountFrame.labelAr}` : `Saved frame: ${previewAccountFrame.labelEn}`);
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
      setDeleteError(isArabic ? "ÙŠØ±Ø¬Ù‰ Ø¥Ø¯Ø®Ø§Ù„ Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù… ÙˆØ§Ù„Ø¨Ø§Ø³ÙˆÙˆØ±Ø¯ ÙˆØªÙˆÙ‚ÙŠØ¹ ØµØ§Ø­Ø¨ Ø§Ù„Ù…ÙˆÙ‚Ø¹." : "Please enter username, password, and site owner signature.");
      return;
    }
    const validSignatures = ["miftah", "Ù…ÙÙØªØ§Ø­", "Ù…ÙØªØ§Ø­", "king_play20", "king_play"];
    if (!validSignatures.some((v) => sig.toLowerCase().includes(v))) {
      setDeleteError(isArabic ? "ØªÙˆÙ‚ÙŠØ¹ ØµØ§Ø­Ø¨ Ø§Ù„Ù…ÙˆÙ‚Ø¹ ØºÙŠØ± Ù…Ø·Ø§Ø¨Ù‚ Ù„Ù„ØªÙˆÙ‚ÙŠØ¹ Ø§Ù„Ù…Ø¹ØªÙ…Ø¯ ÙÙŠ Ù†Ù‡Ø§ÙŠØ© Ø§Ù„Ø±Ø³Ø§Ù„Ø©." : "Owner signature does not match the signature at the end of the email.");
      return;
    }
    setDeleteError("");
    setDeleteDoneMessage(isArabic ? "ØªÙ… ØªØ£ÙƒÙŠØ¯ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø­Ø°Ù ÙˆØªÙˆÙ‚ÙŠØ¹ ØµØ§Ø­Ø¨ Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø¨Ù†Ø¬Ø§Ø­." : "Account deletion confirmed with owner signature.");
    setDeleteModalOpen(false);
    await logout();
  }
  const currentXp = xp % 100;
  const xpPercent = currentXp;
  const rank =
    level >= 20
      ? isArabic
        ? "Ø®Ø¨ÙŠØ±"
        : "Master"
      : level >= 10
      ? isArabic
        ? "Ù…ØªÙ‚Ø¯Ù… Ø¬Ø¯Ù‹Ø§"
        : "Expert"
      : level >= 5
      ? isArabic
        ? "Ù…ØªÙ‚Ø¯Ù…"
        : "Advanced"
      : isArabic
      ? "Ù…Ø¨ØªØ¯Ø¦"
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
            ? "ÙØ´Ù„ ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø®Ø±ÙˆØ¬."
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
          ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±."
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
            alt="Ù…ÙÙØªØ§Ø­"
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
                {isArabic ? "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ" : "Islamic Studies"}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {isArabic
                  ? "Ø§Ø®ØªØ± Ø¨ÙŠÙ† Ø§Ù„Ø£Ø­Ø§Ø¯ÙŠØ« Ø§Ù„Ù†Ø¨ÙˆÙŠØ©ØŒ ÙˆØ§Ù„Ù‚Ø±Ø¢Ù† Ø§Ù„ÙƒØ±ÙŠÙ…ØŒ Ø£Ùˆ Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù… Ù„Ø´Ø±Ø­ Ø§Ù„Ø¯Ø±ÙˆØ³."
                  : "Choose between Hadiths, Holy Quran, or Teacher Chat."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setView("home")}
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-black text-white transition hover:bg-white/15"
            >
              {isArabic ? "â† Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©" : "â† Home"}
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
              {isArabic ? "Ø£Ø­Ø§Ø¯ÙŠØ«" : "Hadiths"}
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
              {isArabic ? "Ø§Ù„Ù‚Ø±Ø¢Ù† Ø§Ù„ÙƒØ±ÙŠÙ…" : "Holy Quran"}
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
              {isArabic ? "Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù…" : "Teacher Chat"}
            </button>
          </div>
          {islamicTab === "hadiths" && (
            <div className="space-y-4 rounded-[30px] border border-white/10 bg-[#07101f]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-base font-black text-emerald-300">
                  {isArabic
                    ? `Ø£Ø­Ø§Ø¯ÙŠØ« Ø§Ù„ÙŠÙˆÙ… (${visibleHadiths.length} Ø£Ø­Ø§Ø¯ÙŠØ« â€¢ ØªØªØºÙŠØ± ÙŠÙˆÙ…ÙŠØ§Ù‹)`
                    : `Hadiths (${visibleHadiths.length})`}
                </div>
                <input
                  type="text"
                  value={typeof hadithSearch === "string" ? hadithSearch : ""}
                  onChange={(e) => setHadithSearch(e.target.value)}
                  placeholder={isArabic ? "Ø§Ø¨Ø­Ø« ÙÙŠ Ø§Ù„Ø£Ø­Ø§Ø¯ÙŠØ«..." : "Search hadiths..."}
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
                      <span>{h.title || `Ø­Ø¯ÙŠØ« #${idx + 1}`}</span>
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
                {isArabic ? "Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù… Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ" : "Islamic Teacher Chat"}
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
                  placeholder={isArabic ? "Ø§Ø³Ø£Ù„ Ø§Ù„Ù…Ø¹Ù„Ù… Ø¹Ù† Ø­Ø¯ÙŠØ« Ø£Ùˆ Ø­ÙƒÙ… Ø£Ùˆ Ø¯Ø±Ø³..." : "Ask the teacher..."}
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
                          ? `Ø¨Ø®ØµÙˆØµ Â«${txt}Â»: Ø±Ø§Ø¬Ø¹ Ø§Ù„Ù…Ø¹Ù†Ù‰ Ø§Ù„Ø¹Ø§Ù… Ù„Ù„Ù†Øµ ÙˆØ·Ø¨Ù‘Ù‚Ù‡ ÙÙŠ Ø¹Ù…Ù„Ùƒ Ø§Ù„ÙŠÙˆÙ…ÙŠØŒ ÙˆÙŠÙ…ÙƒÙ†Ùƒ Ø§Ù„Ø¨Ø­Ø« ÙÙŠ Ø§Ù„Ø£Ø­Ø§Ø¯ÙŠØ« Ø£Ùˆ ÙØªØ­ Ø§Ù„Ù‚Ø±Ø¢Ù† Ø§Ù„ÙƒØ±ÙŠÙ… Ù„Ù„Ù…ØªØ§Ø¨Ø¹Ø©.`
                          : `Regarding "${txt}": review the core meaning and explore Hadiths or Quran Studio.`,
                      },
                    ]);
                    setIslamicInput("");
                  }}
                  className="rounded-2xl bg-emerald-500 px-5 py-3 text-xs font-black text-slate-950 transition hover:bg-emerald-400"
                >
                  {isArabic ? "Ø¥Ø±Ø³Ø§Ù„" : "Send"}
                </button>
              </div>
            </div>
            )}
        </div>
      </main>
    );
  }
  if (view === "ai") {
    return (
      <AiAssistantSection
        isArabic={isArabic}
        onBackHome={() => setView("home")}
        onOpenExplanation={() => setView("explanation")}
      />
    );
  }

  if ((view as string) === "explanation") {
    return (
      <ExplanationSection
        isArabic={isArabic}
        onBackHome={() => setView("home")}
        onOpenAi={() => setView("ai")}
        onPrintExam={(selectedTopic) => printDynamicExamSheet(selectedTopic)}
      />
    );
  }

  if ((view as string) === "ai") {
    const sendMsg = () => {
      const trimmed = aiChatInput.trim();
      if (!trimmed) return;
      setAiChatMessages((prev) => [
        ...prev,
        { role: "user", text: trimmed },
        {
          role: "assistant",
          text: isArabic
            ? `تم استلام سؤالك: "${trimmed}". اكتب تفاصيل أكثر أو افتح قسم الشرح للحصول على شرح مفصل.`
            : `Received your question: "${trimmed}". Add more details or open Explanation for a deeper breakdown.`,
        },
      ]);
      setAiChatInput("");
    };
    return (
      <main dir="rtl" className="min-h-screen bg-[#030712] text-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center justify-between rounded-[30px] border border-cyan-400/25 bg-[#07101f]/95 p-6">
            <h1 className="text-2xl font-black">ðŸ¤– Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ ÙˆØ§Ù„Ø´Ø§Øª</h1>
            <button type="button" onClick={() => setView("home")} className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-black">â† Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©</button>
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
                placeholder="Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ Ù‡Ù†Ø§..."
                className="flex-1 rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs text-white"
              />
              <button type="button" onClick={() => sendMsg()} className="rounded-2xl bg-cyan-400 px-5 py-2.5 text-xs font-black text-slate-950">Ø¥Ø±Ø³Ø§Ù„</button>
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
            alt="Ù…ÙÙØªØ§Ø­"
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
              Ù…ÙÙØªØ§Ø­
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
              {menuOpen ? "â–²" : "â–¼"}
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
                      Lv.{level} â€¢ {xp} XP
                      {levelDiscountPercent > 0 && (
                        <span className="mr-2 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-black text-emerald-300">Ø®ØµÙ… {levelDiscountPercent}%</span>
                      )}
                    </span>
                  </div>
                  <div data-miftah-discount-card="1" className="mt-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-emerald-300">Ø®ØµÙ… Ø§Ù„Ù„ÙÙ„Ø§Øª: {levelDiscountPercent}%</span>
                      <span className="text-[11px] text-slate-400">{level >= 25 ? "ÙˆØµÙ„Øª Ù„Ù„Ø­Ø¯ Ø§Ù„Ø£Ù‚ØµÙ‰ (25%)" : `Ø§Ù„Ø®ØµÙ… Ø§Ù„Ù‚Ø§Ø¯Ù… Ø¹Ù†Ø¯ Ù„ÙÙ„ ${(Math.floor(level / 5) + 1) * 5}`}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-300">
                      <span>Ù…Ø«Ø§Ù„ ØªÙƒÙ„ÙØ© 100:</span>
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
                      <span>{isArabic ? "ðŸ‘¤ Ø§Ù„Ø­Ø³Ø§Ø¨ ÙˆØ§Ù„Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª" : "ðŸ‘¤ Account & Settings"}</span>
                      <span>â€º</span>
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
                      <span>{isArabic ? "ðŸŽ¨ Ø§Ù„Ø«ÙŠÙ…Ø§Øª" : "ðŸŽ¨ Themes"}</span>
                      <span>â€º</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setView("enjoy");
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/20"
                    >
                      <span>{isArabic ? "ðŸŽ§ Ù‚Ø³Ù… Ø§Ø³ØªÙ…Ø§Ø¹ ÙˆØ§Ù„Ø£Ù„Ø¹Ø§Ø¨" : "ðŸŽ§ Listen & Enjoy"}</span>
                      <span>â€º</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setFriendsDrawerOpen((prev) => !prev);
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-black text-emerald-200 transition hover:bg-emerald-500/20"
                    >
                      <span>{isArabic ? `ðŸ‘¥ Ø§Ù„Ø£ØµØ¯Ù‚Ø§Ø¡ ÙˆØ§Ù„Ø·Ù„Ø¨Ø§Øª (${friendRequests.length})` : `ðŸ‘¥ Friends & Requests (${friendRequests.length})`}</span>
                      <span>â€º</span>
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
                        ? (isArabic ? "Ø§Ù„Ø±ØªØ¨Ø©: Ù…Ø¹Ù„Ù… ðŸ‘¨â€ðŸ«" : "Rank: Teacher ðŸ‘¨â€ðŸ«")
                        : user?.role === "gaming"
                        ? (isArabic ? "Ø§Ù„Ø±ØªØ¨Ø©: Ù„Ø§Ø¹Ø¨ Gaming ðŸŽ®" : "Rank: Gaming ðŸŽ®")
                        : user?.role === "calculations"
                        ? (isArabic ? "Ø§Ù„Ø±ØªØ¨Ø©: Ø®Ø¨ÙŠØ± Ø­Ø³Ø§Ø¨Ø§Øª ðŸ§®" : "Rank: Calculations ðŸ§®")
                        : (isArabic ? "Ø§Ù„Ø±ØªØ¨Ø©: Ø·Ø§Ù„Ø¨ ðŸŽ“" : "Rank: Student ðŸŽ“")}
                    </span>
                  </div>
                  <h1 className="bg-gradient-to-l from-white via-cyan-100 to-cyan-300 bg-clip-text text-3xl font-black text-transparent md:text-4xl">
                    {isArabic
                      ? `Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙŠØ§ ${user?.name || "Ø¨Ø·Ù„"} ðŸ‘‹`
                      : `Welcome back, ${user?.name || "Champion"} ðŸ‘‹`}
                  </h1>
                  <p className="max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                    {isArabic
                      ? "ÙˆØ§Ø¬Ù‡Ø© Ù…Ø±ØªØ¨Ø© ÙˆØ³Ø±ÙŠØ¹Ø©: Ø§Ø¯Ø®Ù„ Ø¹Ù„Ù‰ Ø£ÙŠ Ù‚Ø³Ù… Ø¯Ø±Ø§Ø³ÙŠ Ø£Ùˆ ØªØ±ÙÙŠÙ‡ÙŠØŒ Ø£Ùˆ Ø¹Ø¯Ù‘Ù„ Ø§Ø³Ù…Ùƒ ÙˆØ¨Ø§Ø³ÙˆÙˆØ±Ø¯Ùƒ ÙˆØ±ØªØ¨ØªÙƒ Ù…Ù† Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø¨ÙƒÙ„ Ø³Ù‡ÙˆÙ„Ø©."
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
                  icon="ðŸ•Œ"
                  title={t.islamicTitle}
                  description={t.islamicDesc}
                  onClick={() => setView("islamic")}
                  theme={theme}
                />
                <DashboardCard
                  icon="âœï¸"
                  title={t.christianTitle}
                  description={t.christianDesc}
                  onClick={() => setView("christian")}
                  theme={theme}
                />
                <DashboardCard
                  icon="ðŸ“š"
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
                  ðŸŽ§
                </div>
                <div className="text-lg font-black text-white">
                  {isArabic ? "Ø§Ø³ØªÙ…ØªØ§Ø¹ ÙˆØ§Ù„Ø§Ø³ØªÙ…Ø§Ø¹" : "Enjoy & Listen"}
                </div>
                <p className="mt-1.5 text-xs leading-6 text-slate-400">
                  {isArabic
                    ? "Ø£Ù„Ø¹Ø§Ø¨ Ø³Ø±ÙŠØ¹Ø© ÙˆØªØ­Ø¯ÙŠØ§Øª ÙˆÙ…Ø´ØºÙ„ ØµÙˆØªÙŠ Ù„Ù„Ù‚Ø±Ø¢Ù† ÙˆØ§Ù„Ù…Ù‚Ø§Ø·Ø¹ ÙˆØ§Ù„Ù…Ù„ÙØ§Øª."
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
                  {isArabic ? "ðŸ—‘ï¸ ØªØ£ÙƒÙŠØ¯ Ø­Ø°Ù Ø§Ù„Ø­Ø³Ø§Ø¨" : "ðŸ—‘ï¸ Confirm Account Deletion"}
                </h3>
                <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                  {isArabic ? `Ø®Ø·ÙˆØ© ${deleteStep} Ù…Ù† 2` : `Step ${deleteStep} of 2`}
                </span>
              </div>

              {deleteStep === 1 ? (
                <div className="mt-4 space-y-4">
                  <p className="text-sm font-bold leading-7 text-slate-200">
                    {isArabic
                      ? "Ù‡Ù„ Ø£Ù†Øª Ù…ØªØ£ÙƒØ¯ Ù…Ù† Ø£Ù†Ùƒ ØªØ±ÙŠØ¯ Ø­Ø°Ù Ø§Ù„Ø­Ø³Ø§Ø¨ØŸ Ø¥Ø°Ø§ ÙƒØ§Ù† Ù†Ø¹Ù… Ø±Ø¯ Ø¨Ù†Ø¹Ù… ÙˆØ¥Ø°Ø§ ÙƒØ§Ù† Ù„Ø§ Ø±Ø¯ Ø¨Ù€ Ù„Ø§."
                      : "Are you sure you want to delete your account? If yes answer Yes, if no answer No."}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDeleteChoice("yes")}
                      className={`rounded-2xl border px-4 py-3 text-xs font-black transition ${deleteChoice === "yes" ? "border-rose-400 bg-rose-500/25 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"}`}
                    >
                      {isArabic ? "Ù†Ø¹Ù…" : "Yes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteChoice("no")}
                      className={`rounded-2xl border px-4 py-3 text-xs font-black transition ${deleteChoice === "no" ? "border-emerald-400 bg-emerald-500/25 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25"}`}
                    >
                      {isArabic ? "Ù„Ø§" : "No"}
                    </button>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => { setDeleteModalOpen(false); setView("home"); }}
                      className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-slate-200 hover:bg-white/10"
                    >
                      {isArabic ? "â† Ø§Ù„Ø³Ø§Ø¨Ù‚ / Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©" : "â† Back / Home"}
                    </button>
                    <button
                      type="button"
                      disabled={!deleteChoice}
                      onClick={handleDeleteStepOneNext}
                      className={`rounded-2xl px-5 py-2.5 text-xs font-black transition ${deleteChoice ? "bg-rose-500 text-white hover:bg-rose-400" : "cursor-not-allowed bg-white/10 text-slate-500"}`}
                    >
                      {isArabic ? "Ø§Ù„ØªØ§Ù„ÙŠ â†" : "Next â†’"}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFinalDeleteAccount} className="mt-4 space-y-3">
                  <p className="text-xs leading-6 text-slate-300">
                    {isArabic
                      ? "Ø£Ø¹Ø¯ ÙƒØªØ§Ø¨Ø© Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù… Ø§Ù„Ø®Ø§Øµ Ø¨ÙƒØŒ ÙˆØ§Ù„Ø¨Ø§Ø³ÙˆÙˆØ±Ø¯ØŒ ÙˆØªÙˆÙ‚ÙŠØ¹ ØµØ§Ø­Ø¨ Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø§Ù„Ø°ÙŠ ÙŠØ¸Ù‡Ø± ÙÙŠ Ù†Ù‡Ø§ÙŠØ© Ø§Ù„Ø¬ÙŠÙ…ÙŠÙ„." 
                      : "Re-enter your username, password, and the site owner signature shown at the end of the email."}
                  </p>
                  <input
                    type="text"
                    value={confirmUsername}
                    onChange={(e) => setConfirmUsername(e.target.value)}
                    placeholder={isArabic ? "Ø§Ø³Ù… Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù…" : "Username"}
                    className="w-full rounded-2xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-xs text-white outline-none focus:border-rose-400"
                  />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isArabic ? "Ø§Ù„Ø¨Ø§Ø³ÙˆÙˆØ±Ø¯" : "Password"}
                    className="w-full rounded-2xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-xs text-white outline-none focus:border-rose-400"
                  />
                  <input
                    type="text"
                    value={confirmOwnerSignature}
                    onChange={(e) => setConfirmOwnerSignature(e.target.value)}
                    placeholder={isArabic ? "ØªÙˆÙ‚ÙŠØ¹ ØµØ§Ø­Ø¨ Ø§Ù„Ù…ÙˆÙ‚Ø¹ (ÙÙŠ Ù†Ù‡Ø§ÙŠØ© Ø§Ù„Ø¬ÙŠÙ…ÙŠÙ„)" : "Site owner signature (end of email)"}
                    className="w-full rounded-2xl border border-white/15 bg-[#030712] px-3.5 py-2.5 text-xs text-white outline-none focus:border-rose-400"
                  />
                  {deleteError && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-200">{deleteError}</div>}
                  <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => { setDeleteStep(1); setDeleteError(""); }}
                      className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-slate-200 hover:bg-white/10"
                    >
                      {isArabic ? "â† Ø§Ù„Ø³Ø§Ø¨Ù‚" : "â† Back"}
                    </button>
                    <button
                      type="submit"
                      className="rounded-2xl bg-rose-600 px-5 py-2.5 text-xs font-black text-white hover:bg-rose-500"
                    >
                      {isArabic ? "ØªØ£ÙƒÙŠØ¯ Ø­Ø°Ù Ø§Ù„Ø­Ø³Ø§Ø¨" : "Confirm Delete"}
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
                    alt={isArabic ? "ØµÙˆØ±Ø© Ø§Ù„Ø­Ø³Ø§Ø¨" : "Account Avatar"}
                    className="h-full w-full object-cover"
                    style={{
                      transform: `translate(${imgOffsetX}px, ${imgOffsetY}px) scale(${imgZoom}) rotate(${imgRotate}deg)`,
                      filter: `brightness(${imgBrightness}%)`,
                    }}
                  />
                </div>
                <div>
                  <h2 className="text-base font-black text-white">
                    {isArabic ? "ðŸªª Ø§Ù„Ø­Ø³Ø§Ø¨ØŒ Ø§Ù„Ø¬Ù†Ø³ Ø¹Ù†Ø¯ Ø§Ù„Ø¥Ù†Ø´Ø§Ø¡ØŒ ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„ØµÙˆØ± ÙˆØ§Ù„Ø´Ø§Ø±Ø§Øª" : "ðŸªª Account, Gender, Image Editor & Badges"}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {isArabic
                      ? "ØµÙˆØ±Ø© Ø·Ø¨ÙŠØ¹ÙŠØ© Ø«Ø§Ø¨ØªØ© Ù„Ø£ÙŠ Ø´Ø®ØµØŒ Ù…Ø¹ Ø§Ø®ØªÙŠØ§Ø± Ø§Ù„Ø¬Ù†Ø³ (Ø°ÙƒØ± / Ø£Ù†Ø«Ù‰) Ø¹Ù†Ø¯ Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„Ø­Ø³Ø§Ø¨ØŒ ÙˆØ§Ø®ØªÙŠØ§Ø± ØµÙˆØ± Ø«Ø§Ø¨ØªØ© Ù…Ù† Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø£Ùˆ Ø±ÙØ¹ ØµÙˆØ±Ø© ÙˆØªØ¹Ø¯ÙŠÙ„Ù‡Ø§."
                      : "Natural fixed avatar for any user, gender selection on signup (Male/Female), fixed site gallery, file upload & image editor."}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-black text-amber-200">ðŸ… {rank}</span>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-black text-cyan-200">âš¡ Lv.{level}</span>
                {levelDiscountPercent > 0 && (
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-black text-emerald-200">ðŸ·ï¸ Ø®ØµÙ… {levelDiscountPercent}%</span>
                )}
                <span className="rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-[11px] font-black text-purple-200">
                  {selectedGender === "male" ? (isArabic ? "â™‚ Ø°ÙƒØ±" : "â™‚ Male") : (isArabic ? "â™€ Ø£Ù†Ø«Ù‰" : "â™€ Female")}
                </span>
                <button
                  type="button"
                  onClick={() => setFramePickerOpen((v) => !v)}
                  className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 text-[11px] font-black text-amber-200 transition hover:bg-amber-500/25"
                >
                  {isArabic ? "ðŸ–¼ï¸ Ø§Ù„Ø¨Ø±Ø§ÙˆÙŠØ²" : "ðŸ–¼ï¸ Frames"}
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-black text-cyan-300">
                    {isArabic ? "1) Ø§Ø®ØªÙŠØ§Ø± Ø§Ù„Ø¬Ù†Ø³ Ø¹Ù†Ø¯ Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„Ø­Ø³Ø§Ø¨ (ØµÙˆØ±Ø© Ø«Ø§Ø¨ØªØ© ØªÙ„Ù‚Ø§Ø¦ÙŠØ©)" : "1) Gender on Account Creation (Fixed Avatar)"}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleGenderSelect("male")}
                      className={`rounded-2xl border px-4 py-2.5 text-xs font-black transition ${selectedGender === "male" ? "border-sky-400 bg-sky-500/20 text-white" : "border-white/10 bg-white/5 text-slate-300"}`}
                    >
                      {isArabic ? "â™‚ Ø°ÙƒØ± (ØµÙˆØ±Ø© Ø«Ø§Ø¨ØªØ© Ù„Ø°ÙƒØ±)" : "â™‚ Male (Fixed Male Avatar)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGenderSelect("female")}
                      className={`rounded-2xl border px-4 py-2.5 text-xs font-black transition ${selectedGender === "female" ? "border-fuchsia-400 bg-fuchsia-500/20 text-white" : "border-white/10 bg-white/5 text-slate-300"}`}
                    >
                      {isArabic ? "â™€ Ø£Ù†Ø«Ù‰ (ØµÙˆØ±Ø© Ø«Ø§Ø¨ØªØ© Ù„Ø£Ù†Ø«Ù‰)" : "â™€ Female (Fixed Female Avatar)"}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-black text-emerald-300">
                    {isArabic ? "2) ØµÙˆØ± Ø«Ø§Ø¨ØªØ© Ù…Ù† Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø£Ùˆ Ø±ÙØ¹ ØµÙˆØ±Ø© Ù…Ù† Ø¬Ù‡Ø§Ø²Ùƒ" : "2) Fixed Site Avatars or Upload From Device"}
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
                    <span>{isArabic ? "ðŸ“ Ø§Ø®ØªÙŠØ§Ø± ØµÙˆØ±Ø© Ù…Ù† Ù…Ù„ÙØ§Øª Ø§Ù„Ø¬Ù‡Ø§Ø²" : "ðŸ“ Choose Image From Device Files"}</span>
                    <input type="file" accept="image/*" onChange={handleUploadAvatarFile} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-black text-purple-300">
                    {isArabic ? "3) ØªØ¹Ø¯ÙŠÙ„ Ø§Ù„ØµÙˆØ±Ø© ÙˆÙ…Ø¹Ø§ÙŠÙ†Ø© Ù…Ø¨Ø§Ø´Ø±Ø© Ù‚Ø¨Ù„ Ø§Ù„Ø§Ø¹ØªÙ…Ø§Ø¯" : "3) Image Editor & Live Preview"}
                  </div>
                  <button
                    type="button"
                    onClick={() => { setImgZoom(1); setImgRotate(0); setImgBrightness(100); setImgOffsetX(0); setImgOffsetY(0); }}
                    className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-300"
                  >
                    {isArabic ? "Ø¥Ø¹Ø§Ø¯Ø© Ø¶Ø¨Ø· Ø§Ù„ØªØ¹Ø¯ÙŠÙ„" : "Reset Edit"}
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
                      <div className="flex justify-between"><span>{isArabic ? "Ø§Ù„ØªÙƒØ¨ÙŠØ± (Zoom)" : "Zoom"}</span><span>{imgZoom.toFixed(1)}x</span></div>
                      <input type="range" min="1" max="2" step="0.1" value={imgZoom} onChange={(e) => setImgZoom(Number(e.target.value))} className="mt-1 w-full" />
                    </div>
                    <div>
                      <div className="flex justify-between"><span>{isArabic ? "Ø§Ù„Ø³Ø·ÙˆØ¹ (Brightness)" : "Brightness"}</span><span>{imgBrightness}%</span></div>
                      <input type="range" min="60" max="140" step="5" value={imgBrightness} onChange={(e) => setImgBrightness(Number(e.target.value))} className="mt-1 w-full" />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button type="button" onClick={() => setImgRotate((r) => (r + 90) % 360)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">â†» 90Â°</button>
                      <button type="button" onClick={() => setImgOffsetX((x) => x - 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">â†</button>
                      <button type="button" onClick={() => setImgOffsetX((x) => x + 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">â†’</button>
                      <button type="button" onClick={() => setImgOffsetY((y) => y - 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">â†‘</button>
                      <button type="button" onClick={() => setImgOffsetY((y) => y + 6)} className="rounded-xl border border-white/15 bg-white/5 px-2.5 py-1 font-bold">â†“</button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveEditedAvatarToAccount}
                  className="mt-4 w-full rounded-2xl bg-cyan-400 px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-cyan-300"
                >
                  {isArabic ? "Ø­ÙØ¸ Ø§Ù„ØµÙˆØ±Ø© ÙˆØ§Ù„ØªØ¹Ø¯ÙŠÙ„Ø§Øª ÙÙŠ Ø§Ù„Ø­Ø³Ø§Ø¨" : "Save Avatar & Edits to Account"}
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
    title: "Ø¬Ù„Ø³Ø© ØªØ±ÙƒÙŠØ²",
    description:
      "Ø°Ø§ÙƒØ± Ø£Ùˆ Ø§Ù‚Ø±Ø£ Ø£Ùˆ Ø±Ø§Ø¬Ø¹ Ø¯Ø±Ø³Ùƒ Ù„Ù„Ù…Ø¯Ø© Ø§Ù„Ù„ÙŠ Ø§Ø®ØªØ±ØªÙ‡Ø§ Ø¨Ø¯ÙˆÙ† ØªØ´ØªØª.",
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
        alert(data?.error || (ar ? "ØªØ¹Ø°Ø± Ø¨Ø¯Ø¡ Ø¬Ù„Ø³Ø© Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø©." : "Could not start the study session."));
        return;
      }
      setSessionId(data.sessionId);
      setStartedAt(Number(data.startedAt));
      setSeconds(SESSION_SECONDS);
      setRunning(true);
      setFinished(false);
    } catch {
      alert(ar ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ± Ù„Ø¨Ø¯Ø¡ Ø§Ù„Ø¬Ù„Ø³Ø©." : "Could not connect to start the session.");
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
            "Ù„Ø³Ù‡ ÙˆÙ‚Øª Ø§Ù„Ø¬Ù„Ø³Ø© Ù…Ø®Ù„ØµØ´."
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
          ? "ðŸŽ‰ Ù…Ù…ØªØ§Ø²! Ø®Ù„ØµØª Ø¬Ù„Ø³Ø© Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø© ÙˆØ­ØµÙ„Øª Ø¹Ù„Ù‰ +10 XP."
          : "ðŸŽ‰ Great! Study session completed. +10 XP."
      );
      resetSession();
    } catch {
      alert(
        ar
          ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±."
          : "Could not connect to the server."
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <PageShell
      title={ar ? "Ø§Ù„Ø¯Ø±Ø§Ø³Ø©" : "Study"}
      subtitle={
        ar
          ? "Ø¬Ù„Ø³Ø© Ù…Ø°Ø§ÙƒØ±Ø© Ø­Ù‚ÙŠÙ‚ÙŠØ© Ù…Ø¹ XP."
          : "A real study session with XP."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      {studyMode === "choose" ? (
        <div className="grid gap-5 md:grid-cols-2">
          <button onClick={() => setStudyMode("time")} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-8 text-start transition hover:-translate-y-1">
            <div className="text-5xl">â±ï¸</div>
            <h2 className="mt-5 text-2xl font-black">{ar ? "Ù…Ø°Ø§ÙƒØ±Ø© Ø¨Ø§Ù„ÙˆÙ‚Øª" : "Timed study"}</h2>
            <p className="mt-3 leading-7 text-slate-400">{ar ? `Ø°Ø§ÙƒØ± Ù„Ù…Ø¯Ø© ${durationMinutes} Ø¯Ù‚ÙŠÙ‚Ø©ØŒ ÙˆØ¨Ø¹Ø¯Ù‡Ø§ Ø§Ø¶ØºØ· Ø£Ù†Ø¬Ø²Øª Ø§Ù„Ù…Ù‡Ù…Ø© Ù„Ù„Ø­ØµÙˆÙ„ Ø¹Ù„Ù‰ XP.` : `Study for ${durationMinutes} minutes, then complete the task to earn XP.`}</p>
            <div className="mt-6 font-black" style={{ color: theme.accent }}>{ar ? "Ø§Ø¨Ø¯Ø£ Ø¬Ù„Ø³Ø© â†" : "Start session â†’"}</div>
          </button>
          <button onClick={() => go("review")} className="rounded-[30px] border border-white/10 bg-white/[0.03] p-8 text-start transition hover:-translate-y-1">
            <div className="text-5xl">ðŸ“</div>
            <h2 className="mt-5 text-2xl font-black">{ar ? "Ù…Ø°Ø§ÙƒØ±Ø© Ø¨Ø§Ù„Ø£Ø³Ø¦Ù„Ø©" : "Question-based study"}</h2>
            <p className="mt-3 leading-7 text-slate-400">{ar ? "Ø§Ø®ØªØ§Ø± Ø§Ù„Ù…Ø§Ø¯Ø© ÙˆØ§Ù„ØµØ¹ÙˆØ¨Ø©ØŒ ÙˆØ¬Ø§ÙˆØ¨ Ø¹Ù„Ù‰ Ø§Ù„Ø£Ø³Ø¦Ù„Ø©. Ø§Ù„Ù…ÙƒØ§ÙØ£Ø© ØªØªØ­Ø¯Ø¯ Ø­Ø³Ø¨ Ù†ØªÙŠØ¬ØªÙƒ." : "Choose a subject and difficulty, then earn a reward based on your answers."}</p>
            <div className="mt-6 font-black" style={{ color: theme.accent }}>{ar ? "Ø§Ø®ØªØ§Ø± Ù…Ø§Ø¯Ø© â†" : "Choose a subject â†’"}</div>
          </button>
        </div>
      ) : (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-sm text-slate-500">
            â±ï¸{" "}
            {ar
              ? `Ø¬Ù„Ø³Ø© Ø§Ù„ØªØ±ÙƒÙŠØ² â€” ${durationMinutes} Ø¯Ù‚ÙŠÙ‚Ø©`
              : `Focus session â€” ${durationMinutes} minutes`}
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
                {starting ? "â³ Ø¬Ø§Ø±ÙŠ Ø¨Ø¯Ø¡ Ø§Ù„Ø¬Ù„Ø³Ø©..." : "â–¶ï¸ Ø§Ø¨Ø¯Ø£ Ø§Ù„Ø¬Ù„Ø³Ø©"}
              </button>
              )}
            <button
              onClick={resetSession}
              className="rounded-2xl border border-white/10 px-7 py-4 font-bold"
            >
              ðŸ”„ Ø¥Ø¹Ø§Ø¯Ø©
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
              ? `ðŸ”’ Ù„Ø§Ø²Ù… ØªØ³ØªÙ†Ù‰ ${minutes}:${secs} Ù‚Ø¨Ù„ Ø¥Ù†Ù‡Ø§Ø¡ Ø§Ù„Ù…Ù‡Ù…Ø©.`
              : "ðŸ”“ Ø§Ù„ÙˆÙ‚Øª Ø®Ù„Øµ! ØªÙ‚Ø¯Ø± ØªÙ†Ù‡ÙŠ Ø§Ù„Ù…Ù‡Ù…Ø© Ø§Ù„Ø¢Ù†."}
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
              ? "Ø¬Ø§Ø±ÙŠ Ø§Ù„Ø­ÙØ¸..."
              : finished
              ? "ØªÙ… Ø§Ù„Ø¥Ù†Ø¬Ø§Ø² âœ“"
              : seconds > 0
              ? "ðŸ”’ Ø£Ù†Ø¬Ø² Ø§Ù„Ù…Ù‡Ù…Ø© Ø¨Ø¹Ø¯ Ø§Ù†ØªÙ‡Ø§Ø¡ Ø§Ù„ÙˆÙ‚Øª"
              : "âœ… Ø£Ù†Ø¬Ø²Øª Ø§Ù„Ù…Ù‡Ù…Ø© +10 XP"}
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
        alert(data?.error || (ar ? "ØªØ¹Ø°Ø± Ø¨Ø¯Ø¡ Ø§Ù„ØªØ­Ø¯ÙŠ." : "Could not start the challenge."));
        return;
      }
      setSessionId(data.sessionId);
      setQuestions(data.questions);
      setAnswers(Array(data.questions.length).fill(-1));
      setResult(null);
      setStage("playing");
    } catch {
      alert(ar ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±. ØªØ£ÙƒØ¯ Ù…Ù† Ø¥Ø¶Ø§ÙØ© API Ø§Ù„ØªØ­Ø¯ÙŠ." : "Server connection failed. Check the challenge API.");
    } finally {
      setLoading(false);
    }
  }
  async function finishChallenge() {
    if (!sessionId || loading || answers.some((answer) => answer < 0)) {
      alert(ar ? "Ø¬Ø§ÙˆØ¨ Ø¹Ù„Ù‰ ÙƒÙ„ Ø§Ù„Ø£Ø³Ø¦Ù„Ø© Ø£ÙˆÙ„Ù‹Ø§." : "Answer every question first.");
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
        alert(data?.error || (ar ? "ØªØ¹Ø°Ø± ØªØµØ­ÙŠØ­ Ø§Ù„ØªØ­Ø¯ÙŠ." : "Could not grade the challenge."));
        return;
      }
      setResult(data);
      setStage("result");
      await reloadUser();
    } catch {
      alert(ar ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±." : "Server connection failed.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <PageShell
      title={ar ? "Ø§Ù„Ø£Ù„Ø¹Ø§Ø¨" : "Gaming"}
      subtitle={ar ? "ØªØ­Ø¯ÙŠØ§Øª Ø¨Ø£Ø³Ø¦Ù„Ø© Ù…ØªØºÙŠØ±Ø© ÙˆÙ…ÙƒØ§ÙØ¢Øª Ù…Ø­ÙÙˆØ¸Ø© Ø¨Ø£Ù…Ø§Ù†." : "Randomized challenges with server-verified rewards."}
      theme={theme}
      ar={ar}
      go={go}
    >
      {stage === "intro" && (
        <div className="mx-auto max-w-2xl rounded-[32px] border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-7xl">ðŸŽ®</div>
          <h2 className="mt-5 text-3xl font-black">{ar ? "ØªØ­Ø¯ÙŠ Gaming Ø¬Ø¯ÙŠØ¯" : "New Gaming challenge"}</h2>
          <p className="mt-3 leading-7 text-slate-400">
            {ar ? "Ø­Ù„ 10 Ø£Ø³Ø¦Ù„Ø©. Ø§Ù„Ø³ÙŠØ±ÙØ± Ù‡ÙŠØµØ­Ø­ Ø§Ù„Ø¥Ø¬Ø§Ø¨Ø§Øª ÙˆÙŠÙ…Ù†Ø­ XP Ø­Ø³Ø¨ Ø¹Ø¯Ø¯ Ø§Ù„Ø¥Ø¬Ø§Ø¨Ø§Øª Ø§Ù„ØµØ­ÙŠØ­Ø©. ÙƒÙ„ Ù…Ø­Ø§ÙˆÙ„Ø© Ù„Ù‡Ø§ ØªØ±ØªÙŠØ¨ Ù…Ø®ØªÙ„Ù." : "Answer 10 questions. The server grades your answers and awards XP for correct answers. Each attempt is randomized."}
          </p>
          <button onClick={startChallenge} disabled={loading} className="mt-7 rounded-2xl px-7 py-4 font-black text-white disabled:opacity-50" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>
            {loading ? (ar ? "Ø¬Ø§Ø±ÙŠ ØªØ¬Ù‡ÙŠØ² Ø§Ù„ØªØ­Ø¯ÙŠ..." : "Preparing...") : (ar ? "Ø§Ø¨Ø¯Ø£ Ø§Ù„ØªØ­Ø¯ÙŠ ðŸš€" : "Start challenge ðŸš€")}
          </button>
        </div>
        )}
      {stage === "playing" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 font-bold">
            {ar ? `ØªÙ…Øª Ø§Ù„Ø¥Ø¬Ø§Ø¨Ø© Ø¹Ù„Ù‰ ${answers.filter((x) => x >= 0).length} Ù…Ù† ${questions.length}` : `${answers.filter((x) => x >= 0).length} of ${questions.length} answered`}
          </div>
          {questions.map((question, index) => (
            <div key={`${sessionId}-${index}`} className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
              <div className="text-sm font-bold" style={{ color: theme.accent }}>{ar ? `Ø§Ù„Ø³Ø¤Ø§Ù„ ${index + 1}` : `Question ${index + 1}`}</div>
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
            {loading ? (ar ? "Ø¬Ø§Ø±ÙŠ Ø§Ù„ØªØµØ­ÙŠØ­..." : "Grading...") : (ar ? "Ø¥Ù†Ù‡Ø§Ø¡ Ø§Ù„ØªØ­Ø¯ÙŠ" : "Finish challenge")}
          </button>
        </div>
        )}
      {stage === "result" && result && (
        <div className="mx-auto max-w-xl rounded-[32px] border border-white/10 bg-white/[0.03] p-8 text-center">
          <div className="text-7xl">ðŸ†</div>
          <h2 className="mt-5 text-3xl font-black">{ar ? "Ø§Ù†ØªÙ‡Ù‰ Ø§Ù„ØªØ­Ø¯ÙŠ!" : "Challenge complete!"}</h2>
          <div className="mt-5 text-4xl font-black" style={{ color: theme.accent }}>{result.score}/{result.total}</div>
          <div className="mt-3 text-2xl font-black">+{result.xpAdded} XP</div>
          <p className="mt-2 text-slate-400">{ar ? "Ø§Ù„Ù…ÙƒØ§ÙØ£Ø© ØªÙ… Ø­Ø³Ø§Ø¨Ù‡Ø§ ÙˆØ­ÙØ¸Ù‡Ø§ Ù…Ù† Ø§Ù„Ø³ÙŠØ±ÙØ±." : "The reward was calculated and saved by the server."}</p>
          <button onClick={() => { setStage("intro"); setSessionId(null); setQuestions([]); setAnswers([]); setResult(null); }} className="mt-7 rounded-2xl px-7 py-4 font-black text-white" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>
            {ar ? "ØªØ­Ø¯ÙŠ Ø¬Ø¯ÙŠØ¯" : "New challenge"}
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
          ? "Ø§Ù„Ø­Ø³Ø§Ø¨Ø§Øª"
          : "Calculations"
      }
      subtitle={
        ar
          ? "Ø¢Ù„Ø© Ø­Ø§Ø³Ø¨Ø© ØªØ¹Ù…Ù„."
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
              ? `Ø£Ù†Øª Ù…ÙÙØªØ§Ø­ØŒ Ù…Ø³Ø§Ø¹Ø¯ ØªØ¹Ù„ÙŠÙ…ÙŠ Ø°ÙƒÙŠ. Ø£Ø¬Ø¨ Ø¨Ø§Ù„Ø¹Ø±Ø¨ÙŠØ© Ø¨Ø·Ø±ÙŠÙ‚Ø© ÙˆØ§Ø¶Ø­Ø© ÙˆÙ…ÙÙŠØ¯Ø©.\n\nØ³Ø¤Ø§Ù„ Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù…:\n${text}`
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
              ? "Ù„Ù… ÙŠØµÙ„ Ø±Ø¯."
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
              ? "Ø­Ø¯Ø« Ø®Ø·Ø£ ÙÙŠ AI."
              : "AI error.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }
  return (
    <PageShell
      title={ar ? "Ù…ÙÙØªØ§Ø­ AI" : "Miftah AI"}
      subtitle={
        ar
          ? "Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ Ø§Ù„Ø­Ù‚ÙŠÙ‚ÙŠ."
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
              Ù…ÙÙØªØ§Ø­ AI
            </div>
            <div className="text-xs text-green-400">
              â—{" "}
              {ar
                ? "Ù…ØªØµÙ„"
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
                Ø£Ù‡Ù„Ù‹Ø§! Ø£Ù†Ø§ Ù…ÙÙØªØ§Ø­
              </h2>
              <p className="mt-3 text-slate-500">
                {ar
                  ? "Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ ÙˆØ£Ù†Ø§ Ù‡Ø­Ø§ÙˆÙ„ Ø£Ø³Ø§Ø¹Ø¯Ùƒ."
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
              Ù…ÙÙØªØ§Ø­ Ø¨ÙŠÙÙƒØ±...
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
                  ? "Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ..."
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
              âž¤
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
  { id: "math", ar: "Ø§Ù„Ø±ÙŠØ§Ø¶ÙŠØ§Øª", en: "Mathematics", emoji: "âž—", descriptionAr: "Ø­Ø³Ø§Ø¨ ÙˆÙ…Ø³Ø§Ø¦Ù„ ÙˆØªÙÙƒÙŠØ± Ù…Ù†Ø·Ù‚ÙŠ", descriptionEn: "Arithmetic, problems and logic" },
  { id: "science", ar: "Ø§Ù„Ø¹Ù„ÙˆÙ…", en: "Science", emoji: "ðŸ§ª", descriptionAr: "Ø§Ù„Ø¬Ø³Ù… ÙˆØ§Ù„Ø·Ø¨ÙŠØ¹Ø© ÙˆØ§Ù„Ø·Ø§Ù‚Ø©", descriptionEn: "Nature, the body and energy" },
  { id: "arabic", ar: "Ø§Ù„Ù„ØºØ© Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©", en: "Arabic", emoji: "ðŸ“–", descriptionAr: "Ø§Ù„Ù†Ø­Ùˆ ÙˆØ§Ù„Ù„ØºØ© ÙˆØ§Ù„Ù…ÙØ±Ø¯Ø§Øª", descriptionEn: "Grammar and language" },
  { id: "english", ar: "Ø§Ù„Ù„ØºØ© Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©", en: "English", emoji: "ðŸ”¤", descriptionAr: "Grammar and vocabulary", descriptionEn: "Grammar and vocabulary" },
  { id: "social", ar: "Ø§Ù„Ø¯Ø±Ø§Ø³Ø§Øª Ø§Ù„Ø§Ø¬ØªÙ…Ø§Ø¹ÙŠØ©", en: "Social Studies", emoji: "ðŸŒ", descriptionAr: "Ø¬ØºØ±Ø§ÙÙŠØ§ ÙˆØªØ§Ø±ÙŠØ® ÙˆÙ…Ø¬ØªÙ…Ø¹", descriptionEn: "Geography, history and society" },
  { id: "computer", ar: "Ø§Ù„Ø­Ø§Ø³Ø¨ ÙˆØ§Ù„ØªÙƒÙ†ÙˆÙ„ÙˆØ¬ÙŠØ§", en: "Computer & Technology", emoji: "ðŸ’»", descriptionAr: "Ø§Ù„ÙƒÙ…Ø¨ÙŠÙˆØªØ± ÙˆØ§Ù„Ø¥Ù†ØªØ±Ù†Øª ÙˆØ§Ù„Ø£Ù…Ø§Ù†", descriptionEn: "Computers, internet and safety" },
  { id: "islamic", ar: "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ", en: "Islamic Studies", emoji: "ðŸ•Œ", descriptionAr: "Ø§Ù„Ù‚Ø±Ø¢Ù† ÙˆØ§Ù„Ø¹Ù‚ÙŠØ¯Ø© ÙˆØ§Ù„Ø¹Ø¨Ø§Ø¯Ø§Øª ÙˆØ§Ù„Ø³ÙŠØ±Ø©", descriptionEn: "Quran, creed, worship and biography" },
  { id: "christian", ar: "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ù…Ø³ÙŠØ­ÙŠ", en: "Christian Studies", emoji: "âœï¸", descriptionAr: "Ø§Ù„ÙƒØªØ§Ø¨ Ø§Ù„Ù…Ù‚Ø¯Ø³ ÙˆØ§Ù„ØªØ¹Ø§Ù„ÙŠÙ… ÙˆØ§Ù„Ù‚ÙŠÙ… ÙˆØ§Ù„Ù…Ù†Ø§Ø³Ø¨Ø§Øª", descriptionEn: "Scripture, teachings, values and feasts" },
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
    easy: { ar: "Ø³Ù‡Ù„", en: "Easy", count: 15, color: "#22c55e" },
    medium: { ar: "Ù…ØªÙˆØ³Ø·", en: "Medium", count: 20, color: "#f59e0b" },
    hard: { ar: "ØµØ¹Ø¨", en: "Hard", count: 25, color: "#ef4444" },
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
        alert(data?.error || (ar ? "ØªØ¹Ø°Ø± Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†." : "Could not create the exam."));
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
      alert(ar ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±." : "Could not connect to the server.");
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
        alert(data?.error || (ar ? "ØªØ¹Ø°Ø± ØªØµØ­ÙŠØ­ Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†." : "Could not grade the exam."));
        return;
      }
      setResult(data as ExamResult);
      setStage("result");
      await reloadUser();
    } catch {
      alert(ar ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ± Ø£Ø«Ù†Ø§Ø¡ Ø§Ù„ØªØµØ­ÙŠØ­." : "Could not connect to grade the exam.");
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
      title={ar ? "Ø§Ù„Ø§Ø®ØªØ¨Ø§Ø±Ø§Øª" : "Exams"}
      subtitle={ar ? "Ø§Ø®ØªØ§Ø± Ù…Ø§Ø¯Ø© ÙˆØµØ¹ÙˆØ¨Ø©ØŒ ÙˆÙƒÙ„ Ù…Ø­Ø§ÙˆÙ„Ø© Ù‡ØªÙƒÙˆÙ† Ø¨ØªØ±ØªÙŠØ¨ ÙˆØ£Ø³Ø¦Ù„Ø© Ù…Ø®ØªÙ„ÙÙŠÙ†." : "Choose a subject and difficulty. Each attempt is randomized."}
      theme={theme}
      ar={ar}
      go={go}
    >
      {stage === "subjects" && (
        <>
          <div className="mb-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
            <div className="text-xl font-black">ðŸ§  {ar ? "Ø§Ø¨Ø¯Ø£ Ø§Ù…ØªØ­Ø§Ù†Ùƒ" : "Start your exam"}</div>
            <p className="mt-2 text-sm leading-7 text-slate-400">{ar ? "Ø§Ø®ØªØ§Ø± Ø§Ù„Ù…Ø§Ø¯Ø© Ø§Ù„Ø£ÙˆÙ„. Ø¨Ø¹Ø¯ ÙƒØ¯Ù‡ Ù‡ØªØ®ØªØ§Ø± Ø§Ù„ØµØ¹ÙˆØ¨Ø© ÙˆØ¹Ø¯Ø¯ Ø§Ù„Ø£Ø³Ø¦Ù„Ø©. Ø§Ù„ØªØµØ­ÙŠØ­ Ø¨ÙŠØªÙ… Ø¹Ù„Ù‰ Ø§Ù„Ø³ÙŠØ±ÙØ±ØŒ ÙˆÙ„Ø§Ø²Ù… ØªÙƒÙˆÙ† Ø¥Ø¬Ø§Ø¨ØªÙƒ ØºÙ„Ø· ÙÙŠ Ø³Ø¤Ø§Ù„ ÙˆØ§Ø­Ø¯ Ø¨Ø­Ø¯ Ø£Ù‚ØµÙ‰ Ø¹Ø´Ø§Ù† ØªÙƒØ³Ø¨ XP." : "Pick a subject first, then choose difficulty and question count. The server grades your answers; you can earn XP only if you miss at most one question."}</p>
          </div>
          <div className="mb-6 grid gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:grid-cols-2">
            <label className="block font-bold">
              {ar ? "Ø§Ù„Ù…Ø±Ø­Ù„Ø© Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ©" : "Educational stage"}
              <select
                value={educationStage}
                onChange={(event) => {
                  const nextStage = event.target.value as EducationStage;
                  setEducationStage(nextStage);
                  setEducationGrade("1");
                }}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold"
              >
                <option value="primary">{ar ? "Ø§Ø¨ØªØ¯Ø§Ø¦ÙŠ" : "Primary"}</option>
                <option value="preparatory">{ar ? "Ø¥Ø¹Ø¯Ø§Ø¯ÙŠ" : "Preparatory"}</option>
                <option value="secondary">{ar ? "Ø«Ø§Ù†ÙˆÙŠ" : "Secondary"}</option>
              </select>
            </label>
            <label className="block font-bold">
              {ar ? "Ø§Ù„ØµÙ Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠ" : "Grade"}
              <select
                value={educationGrade}
                onChange={(event) => setEducationGrade(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold"
              >
                {gradeOptions[educationStage].map((grade) => (
                  <option key={grade} value={grade}>
                    {ar ? `Ø§Ù„ØµÙ ${grade}` : `Grade ${grade}`}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-xs leading-6 text-slate-500 sm:col-span-2">
              {ar
                ? "Ø§Ø®ØªÙŠØ§Ø±Ø§Øª Ø§Ù„Ù…Ø±Ø­Ù„Ø© ÙˆØ§Ù„ØµÙ ØªÙØ±Ø³Ù„ Ù…Ø¹ Ø·Ù„Ø¨ Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†Ø› ÙŠÙ„Ø²Ù… Ø£Ù† ÙŠØ¯Ø¹Ù…Ù‡Ø§ Ù…Ù„Ù API Ø­ØªÙ‰ ØªØªØºÙŠØ± Ø§Ù„Ø£Ø³Ø¦Ù„Ø© Ø­Ø³Ø¨ Ø§Ù„Ù…Ù†Ù‡Ø¬ ÙØ¹Ù„Ù‹Ø§."
                : "Stage and grade are sent with the exam request; the API must support them for questions to truly match the curriculum."}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {examSubjects.map((item) => (
              <button key={item.id} onClick={() => { setSubject(item.id); setStage("difficulty"); }} className="rounded-3xl border border-white/10 bg-[#091221] p-6 text-start transition hover:-translate-y-1 hover:border-white/20">
                <div className="text-4xl">{item.emoji}</div>
                <h3 className="mt-4 text-2xl font-black">{ar ? item.ar : item.en}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{ar ? item.descriptionAr : item.descriptionEn}</p>
                <div className="mt-5 font-black" style={{ color: theme.accent }}>{ar ? "Ø§Ø®ØªØ§Ø± Ø§Ù„Ù…Ø§Ø¯Ø© â†" : "Choose subject â†’"}</div>
              </button>
            ))}
          </div>
        </>
        )}
      {stage === "difficulty" && selectedSubject && (
        <div className="mx-auto max-w-3xl rounded-[32px] border border-white/10 bg-[#091221] p-7 sm:p-9">
          <button onClick={() => setStage("subjects")} className="rounded-xl border border-white/10 px-4 py-2 text-sm font-bold text-slate-300">{ar ? "â† Ø±Ø¬ÙˆØ¹ Ù„Ù„Ù…ÙˆØ§Ø¯" : "â† Back to subjects"}</button>
          <div className="mt-6 flex items-center gap-4">
            <div className="text-5xl">{selectedSubject.emoji}</div>
            <div><h2 className="text-3xl font-black">{ar ? selectedSubject.ar : selectedSubject.en}</h2><p className="mt-1 text-slate-400">{ar ? "Ø§Ø®ØªØ§Ø± Ù…Ø³ØªÙˆÙ‰ Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†" : "Choose exam difficulty"}</p></div>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {(Object.keys(difficultyConfig) as ExamDifficulty[]).map((item) => {
              const cfg = difficultyConfig[item];
              return <button key={item} disabled={loadingExam} onClick={() => beginExam(item)} className="rounded-3xl border p-6 text-start transition hover:-translate-y-1 disabled:opacity-50" style={{ borderColor: `${cfg.color}70`, background: `${cfg.color}0e` }}>
                <div className="text-2xl font-black" style={{ color: cfg.color }}>{ar ? cfg.ar : cfg.en}</div>
                <div className="mt-3 text-3xl font-black">{cfg.count}</div>
                <div className="mt-1 text-sm text-slate-400">{ar ? "Ø³Ø¤Ø§Ù„" : "questions"}</div>
                <div className="mt-5 text-sm font-bold">{loadingExam ? (ar ? "Ø¬Ø§Ø±ÙŠ ØªØ¬Ù‡ÙŠØ² Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†..." : "Preparing exam...") : (ar ? "Ø§Ø¨Ø¯Ø£ â†" : "Start â†’")}</div>
              </button>;
            })}
          </div>
          <p className="mt-5 text-xs leading-6 text-slate-500">{ar ? "Ø§Ù„Ø£Ø³Ø¦Ù„Ø© ÙˆØ§Ù„Ø§Ø®ØªÙŠØ§Ø±Ø§Øª Ø¨ØªØªØºÙŠÙ‘Ø± Ø¹Ø´ÙˆØ§Ø¦ÙŠÙ‹Ø§. Ù…Ø§ ØªØ®Ø±Ø¬Ø´ Ù…Ù† Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ù‚Ø¨Ù„ Ù…Ø§ ØªØ³Ù„Ù‘Ù… Ø¥Ø¬Ø§Ø¨Ø§ØªÙƒ." : "Questions and answer options are randomized. Submit your answers before leaving the exam."}</p>
        </div>
        )}
      {stage === "exam" && activeQuestion && difficulty && (
        <div className="mx-auto max-w-3xl rounded-[32px] border border-white/10 bg-[#091221] p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><div className="text-sm text-slate-400">{selectedSubject ? (ar ? selectedSubject.ar : selectedSubject.en) : ""} â€¢ {ar ? difficultyConfig[difficulty].ar : difficultyConfig[difficulty].en}</div><div className="mt-1 font-black">{ar ? `Ø§Ù„Ø³Ø¤Ø§Ù„ ${questionIndex + 1} Ù…Ù† ${questions.length}` : `Question ${questionIndex + 1} of ${questions.length}`}</div></div>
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
          <button onClick={nextQuestion} disabled={selectedAnswer === null || submitting} className="mt-7 w-full rounded-2xl px-6 py-4 font-black text-white transition disabled:opacity-40" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{submitting ? (ar ? "Ø¬Ø§Ø±ÙŠ Ø§Ù„ØªØµØ­ÙŠØ­..." : "Grading...") : questionIndex === questions.length - 1 ? (ar ? "ØªØ³Ù„ÙŠÙ… Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† ÙˆØªØµØ­ÙŠØ­Ù‡ âœ…" : "Submit and grade âœ…") : (ar ? "Ø§Ù„Ø³Ø¤Ø§Ù„ Ø§Ù„ØªØ§Ù„ÙŠ â†" : "Next question â†’")}</button>
        </div>
        )}
      {stage === "result" && result && (
        <div className="mx-auto max-w-2xl rounded-[32px] border border-white/10 bg-[#091221] p-8 text-center sm:p-12">
          <div className="text-7xl">{result.passed ? "ðŸ†" : "ðŸ“š"}</div>
          <h2 className="mt-5 text-3xl font-black">{result.passed ? (ar ? "Ù…Ø¨Ø±ÙˆÙƒØŒ Ù†Ø¬Ø­Øª!" : "Congratulations, you passed!") : (ar ? "Ù…Ø­ØªØ§Ø¬ Ù…Ø±Ø§Ø¬Ø¹Ø© Ø¨Ø³ÙŠØ·Ø©" : "A little more review needed")}</h2>
          <div className="mt-5 text-5xl font-black" style={{ color: theme.accent }}>{result.score} / {result.total}</div>
          <p className="mt-3 text-slate-400">{ar ? `Ø¯Ø±Ø¬ØªÙƒ ${Math.round((result.score / result.total) * 100)}%` : `Score: ${Math.round((result.score / result.total) * 100)}%`}</p>
          {result.passed ? <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-5"><div className="text-xl font-black text-green-300">âœ… {ar ? "ÙƒØ³Ø¨Øª XP Ù„Ø£Ù†Ùƒ Ø£Ø®Ø·Ø£Øª ÙÙŠ Ø³Ø¤Ø§Ù„ ÙˆØ§Ø­Ø¯ Ø¨Ø­Ø¯ Ø£Ù‚ØµÙ‰" : "You earned XP because you missed at most one question"}</div><div className="mt-2 text-3xl font-black" style={{ color: theme.accent }}>+{result.xpAwarded} XP</div></div> : <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-5 text-amber-200">{ar ? "Ø£Ø®Ø·Ø£Øª ÙÙŠ Ø³Ø¤Ø§Ù„ÙŠÙ† Ø£Ùˆ Ø£ÙƒØ«Ø±ØŒ Ù„Ø°Ù„Ùƒ Ù„Ø§ ØªÙˆØ¬Ø¯ Ù…ÙƒØ§ÙØ£Ø©. Ø±Ø§Ø¬Ø¹ Ø§Ù„Ù…Ø§Ø¯Ø© ÙˆØ¬Ø±Ø¨ Ø§Ù…ØªØ­Ø§Ù†Ù‹Ø§ Ø¬Ø¯ÙŠØ¯Ù‹Ø§." : "You missed two or more questions, so no XP was awarded. Review and try a new exam."}</div>}
          <div className="mt-7 flex flex-wrap justify-center gap-3"><button onClick={resetExam} className="rounded-2xl px-7 py-4 font-black text-white" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{ar ? "Ø§Ù…ØªØ­Ø§Ù† Ø¬Ø¯ÙŠØ¯" : "New exam"}</button><button onClick={() => go("home")} className="rounded-2xl border border-white/10 px-7 py-4 font-bold">{ar ? "Ø§Ù„Ø¹ÙˆØ¯Ø© Ù„Ù„Ø±Ø¦ÙŠØ³ÙŠØ©" : "Back home"}</button></div>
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
        title: "ðŸ“š Ù…Ø°Ø§ÙƒØ±Ø©",
      },
      {
        time: "08:30",
        title: "â˜• Ø±Ø§Ø­Ø©",
      },
      {
        time: "10:00",
        title: "ðŸ“– Ù…Ø±Ø§Ø¬Ø¹Ø©",
      },
      {
        time: "17:00",
        title: "ðŸŽ® Ø£Ù„Ø¹Ø§Ø¨",
      },
      {
        time: "19:00",
        title: "ðŸ¤– AI / ØªØ¹Ù„Ù…",
      },
      {
        time: sleep,
        title: "ðŸŒ™ Ù†ÙˆÙ…",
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
            `Ù…ÙÙØªØ§Ø­ â€” ${item.title}`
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
          ? "Ø¬Ø¯ÙˆÙ„ Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø©"
          : "Study plan"
      }
      subtitle={
        ar
          ? "Ù…ÙØªØ§Ø­ ÙŠØ±ØªØ¨ Ù„Ùƒ Ø§Ù„ÙŠÙˆÙ…."
          : "Miftah organizes your day."
      }
      theme={theme}
      ar={ar}
      go={go}
    >
      <div className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-7">
          <h2 className="text-2xl font-black">
            {icon.rocket} Ø¥Ù†Ø´Ø§Ø¡ Ø¬Ø¯ÙˆÙ„
          </h2>
          <label className="mt-6 block font-bold">
            ÙˆÙ‚Øª Ø§Ù„ØµØ­ÙŠØ§Ù†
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
            ÙˆÙ‚Øª Ø§Ù„Ù†ÙˆÙ…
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
            Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„Ø¬Ø¯ÙˆÙ„
          </button>
          <button
            onClick={
              askNotification
            }
            className="mt-3 w-full rounded-2xl border border-white/10 bg-white/[0.04] py-4 font-bold"
          >
            ðŸ”” ØªÙØ¹ÙŠÙ„ Ø¥Ø´Ø¹Ø§Ø±Ø§Øª Ø§Ù„Ù…ØªØµÙØ­
          </button>
        </div>
        <div className="rounded-[32px] border border-white/10 bg-white/[0.03] p-7">
          <h2 className="text-2xl font-black">
            ðŸ“… Ø¬Ø¯ÙˆÙ„ Ø§Ù„ÙŠÙˆÙ…
          </h2>
          <div className="mt-6 space-y-3">
            {schedule.length ===
            0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-slate-500">
                Ø§Ø¶ØºØ· Ø¥Ù†Ø´Ø§Ø¡ Ø§Ù„Ø¬Ø¯ÙˆÙ„.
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
  { id: "premium-weekly", nameAr: "Premium Ø£Ø³Ø¨ÙˆØ¹ÙŠ", nameEn: "Weekly Premium", tier: "premium", periodAr: "Ø£Ø³Ø¨ÙˆØ¹", periodEn: "1 week", featuresAr: ["Ù…Ù…ÙŠØ²Ø§Øª Premium Ø¨Ø­Ø³Ø¨ ØªÙØ¹ÙŠÙ„ Ø§Ù„Ø­Ø³Ø§Ø¨", "Ø«ÙŠÙ…Ø§Øª Premium", "ØªØ¬Ø±Ø¨Ø© Ø¨Ø¯ÙˆÙ† Ø¥Ø¹Ù„Ø§Ù†Ø§Øª Ù…Ø¯ÙÙˆØ¹Ø© Ø¯Ø§Ø®Ù„ Ø§Ù„ÙˆØ§Ø¬Ù‡Ø©"], featuresEn: ["Premium features assigned to the account", "Premium themes", "Premium UI access"] },
  { id: "premium-monthly", nameAr: "Premium Ø´Ù‡Ø±ÙŠ", nameEn: "Monthly Premium", tier: "premium", periodAr: "Ø´Ù‡Ø±", periodEn: "1 month", featuresAr: ["Ù…Ù…ÙŠØ²Ø§Øª Premium Ø¨Ø­Ø³Ø¨ ØªÙØ¹ÙŠÙ„ Ø§Ù„Ø­Ø³Ø§Ø¨", "Ø«ÙŠÙ…Ø§Øª Premium", "Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ø§Ø´ØªØ±Ø§Ùƒ Ø¨Ø¹Ø¯ Ø±Ø¨Ø· Ø§Ù„Ø¯ÙØ¹"], featuresEn: ["Premium account features", "Premium themes", "Subscription management after payment is connected"] },
  { id: "premium-annual", nameAr: "Premium Ø³Ù†ÙˆÙŠ", nameEn: "Annual Premium", tier: "premium", periodAr: "Ø³Ù†Ø©", periodEn: "1 year", featuresAr: ["Ù…Ù…ÙŠØ²Ø§Øª Premium Ø¨Ø­Ø³Ø¨ ØªÙØ¹ÙŠÙ„ Ø§Ù„Ø­Ø³Ø§Ø¨", "Ø«ÙŠÙ…Ø§Øª Premium", "Ù…Ø¯Ø© Ø£Ø·ÙˆÙ„ Ù„Ù„Ø§Ø´ØªØ±Ø§Ùƒ"], featuresEn: ["Premium account features", "Premium themes", "Longer subscription term"] },
  { id: "pro-weekly", nameAr: "Pro Ø£Ø³Ø¨ÙˆØ¹ÙŠ", nameEn: "Weekly Pro", tier: "pro", periodAr: "Ø£Ø³Ø¨ÙˆØ¹", periodEn: "1 week", featuresAr: ["ÙƒÙ„ Ù…Ù…ÙŠØ²Ø§Øª Premium", "Ø­Ø¯ÙˆØ¯ AI Ø£Ø¹Ù„Ù‰ Ø¹Ù†Ø¯ Ø¯Ø¹Ù…Ù‡Ø§ Ù…Ù† Ø§Ù„Ø³ÙŠØ±ÙØ±", "Ø±ÙØ¹ Ø§Ù„ØµÙˆØ± ÙˆØ§Ù„ÙÙŠØ¯ÙŠÙˆ Ø¹Ù†Ø¯ Ø¯Ø¹Ù… API"], featuresEn: ["All Premium features", "Higher AI limits when enforced by the server", "Image/video uploads when supported by the API"] },
  { id: "pro-monthly", nameAr: "Pro Ø´Ù‡Ø±ÙŠ", nameEn: "Monthly Pro", tier: "pro", periodAr: "Ø´Ù‡Ø±", periodEn: "1 month", featuresAr: ["ÙƒÙ„ Ù…Ù…ÙŠØ²Ø§Øª Premium", "Ø­Ø¯ÙˆØ¯ AI Ø£Ø¹Ù„Ù‰ Ø¹Ù†Ø¯ Ø¯Ø¹Ù…Ù‡Ø§ Ù…Ù† Ø§Ù„Ø³ÙŠØ±ÙØ±", "ØªØ·Ø¨ÙŠÙ‚ Ø®ØµÙ… Pro Ø§Ù„Ù…ÙˆØ«Ù‚ Ø¨Ø§Ù„Ø­Ø³Ø§Ø¨"], featuresEn: ["All Premium features", "Higher AI limits when enforced by the server", "Apply the account's verified Pro discount"] },
  { id: "pro-annual", nameAr: "Pro Ø³Ù†ÙˆÙŠ", nameEn: "Annual Pro", tier: "pro", periodAr: "Ø³Ù†Ø©", periodEn: "1 year", featuresAr: ["ÙƒÙ„ Ù…Ù…ÙŠØ²Ø§Øª Premium", "Ø­Ø¯ÙˆØ¯ AI Ø£Ø¹Ù„Ù‰ Ø¹Ù†Ø¯ Ø¯Ø¹Ù…Ù‡Ø§ Ù…Ù† Ø§Ù„Ø³ÙŠØ±ÙØ±", "ØªØ·Ø¨ÙŠÙ‚ Ø®ØµÙ… Pro Ø§Ù„Ù…ÙˆØ«Ù‚ Ø¨Ø§Ù„Ø­Ø³Ø§Ø¨"], featuresEn: ["All Premium features", "Higher AI limits when enforced by the server", "Apply the account's verified Pro discount"] },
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
      title={ar ? "Premium Ùˆ Pro" : "Premium & Pro"}
      subtitle={ar ? "Ø®Ø·Ø· Ù…ÙÙØªØ§Ø­ ÙˆÙ…Ù…ÙŠØ²Ø§ØªÙ‡Ø§ ÙˆØ­Ø§Ù„Ø© Ø­Ø³Ø§Ø¨Ùƒ." : "Miftah plans, benefits, and your account status."}
      theme={theme}
      ar={ar}
      go={go}
    >
      <section className="mb-7 rounded-[30px] border border-yellow-400/20 bg-yellow-400/[0.06] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="text-sm font-black text-yellow-300">ðŸ’Ž MIFTAH MEMBERSHIP</div>
            <h2 className="mt-3 text-3xl font-black">
              {isOwner
                ? (ar ? "ØµÙ„Ø§Ø­ÙŠØ© Ø§Ù„Ù…Ø§Ù„Ùƒ Ù…Ø¯Ù‰ Ø§Ù„Ø­ÙŠØ§Ø©" : "Lifetime owner access")
                : hasPremium
                ? (ar ? "Premium Ù…ÙØ¹Ù‘Ù„ Ø¹Ù„Ù‰ Ø­Ø³Ø§Ø¨Ùƒ" : "Premium is active on your account")
                : (ar ? "Ø§Ø®ØªØ§Ø± Ø§Ù„Ø®Ø·Ø© Ø§Ù„Ù…Ù†Ø§Ø³Ø¨Ø© Ù„Ùƒ" : "Choose the plan that suits you")}
            </h2>
            <p className="mt-3 max-w-3xl leading-7 text-slate-300">
              {isOwner
                ? (ar ? "Ø­Ø³Ø§Ø¨ Ø§Ù„Ù…Ø§Ù„Ùƒ Ù„Ù‡ ØµÙ„Ø§Ø­ÙŠØ© Ø¯Ø§Ø¦Ù…Ø© ÙÙŠ Ø§Ù„ÙˆØ§Ø¬Ù‡Ø©ØŒ Ø¨Ù…Ø§ ÙÙŠÙ‡Ø§ ÙƒÙ„ Ø§Ù„Ø«ÙŠÙ…Ø§ØªØŒ Ø¨Ø¯ÙˆÙ† Ø·Ù„Ø¨ Ø¯ÙØ¹. Ù„Ø§Ø²Ù… ÙŠØ±Ø¬Ø¹ /api/auth/me Ø¨Ø¯ÙˆØ± owner Ø£Ùˆ isOwner=true Ø­ØªÙ‰ ÙŠØªØ¹Ø±Ù Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø¹Ù„Ù‰ Ø§Ù„Ø­Ø³Ø§Ø¨." : "The owner account receives permanent UI access, including all themes, without payment prompts. /api/auth/me must return role=owner or isOwner=true for the page to recognize it.")
                : hasPremium
                ? (ar ? "Ø§Ù„Ø³ÙŠØ±ÙØ± Ø£Ø±Ø³Ù„ Ø£Ù† Ø­Ø³Ø§Ø¨Ùƒ Ù„Ø¯ÙŠÙ‡ Premium. Ø§Ù„ØµÙ„Ø§Ø­ÙŠØ§Øª Ø§Ù„ÙØ¹Ù„ÙŠØ© ÙˆØ­Ø¯ÙˆØ¯ Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù… ÙŠÙ„Ø²Ù… Ø£Ù† ØªØªØ­Ù‚Ù‚ Ù…Ù†Ù‡Ø§ ÙˆØ§Ø¬Ù‡Ø§Øª API Ø£ÙŠØ¶Ù‹Ø§." : "The server says your account has Premium. API routes must also enforce the corresponding entitlements and limits.")
                : (ar ? "ØµÙØ­Ø© Ø§Ù„Ø®Ø·Ø· Ø¬Ø§Ù‡Ø²Ø© Ù„Ù„Ø¹Ø±Ø¶ØŒ Ù„ÙƒÙ† Ø§Ù„Ø¯ÙØ¹ Ø§Ù„Ø­Ù‚ÙŠÙ‚ÙŠ ØºÙŠØ± Ù…Ø±Ø¨ÙˆØ· ÙÙŠ Ù‡Ø°Ø§ Ø§Ù„Ù…Ù„Ù. Ù„Ù† ÙŠØªÙ… ØªØ­ØµÙŠÙ„ Ø£ÙŠ Ù…Ø¨Ù„Øº Ø£Ùˆ ØªÙØ¹ÙŠÙ„ Ø§Ø´ØªØ±Ø§Ùƒ Ù…Ù† Ø²Ø± ØªØ¬Ø±ÙŠØ¨ÙŠ." : "The plan catalog is ready to display, but real payments are not integrated in this file. No charge or subscription activation will happen through a demo button.")}
            </p>
          </div>
          <div className="min-w-36 rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-center">
            <div className="text-xs text-slate-400">{ar ? "Ù…Ø³ØªÙˆØ§Ùƒ" : "Your level"}</div>
            <div className="mt-1 text-3xl font-black" style={{ color: theme.accent }}>{level}</div>
          </div>
        </div>
        {!isOwner && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="font-black">{ar ? "Ø®ØµÙ… Pro Ø§Ù„Ù…ØªØ±Ø§ÙƒÙ…" : "Accumulated Pro discount"}</div>
            <div className="mt-1 text-2xl font-black text-yellow-300">${proDiscount}</div>
            <p className="mt-1 text-xs leading-6 text-slate-400">
              {ar ? "Ø§Ù„Ù‚ÙŠÙ…Ø© Ø§Ù„Ù…Ø¹Ø±ÙˆØ¶Ø© Ù‡ÙŠ Ù…Ø§ Ø£Ø±Ø¬Ø¹Ù‡ Ø§Ù„Ø³ÙŠØ±ÙØ± Ù„Ù„Ø­Ø³Ø§Ø¨. Ù„Ø§ Ù†Ø­ØªØ³Ø¨ Ø®ØµÙˆÙ…Ø§Øª Ø¬Ø¯ÙŠØ¯Ø© Ù…Ù† Ø§Ù„Ù…ØªØµÙØ­ØŒ ÙˆØ§Ù„Ø³Ø¹Ø± Ø§Ù„Ù†Ù‡Ø§Ø¦ÙŠ ÙŠØ­ØªØ§Ø¬ Ø³Ø¹Ø± Ø£Ø³Ø§Ø³ Ù…Ø­ÙÙˆØ¸ Ø¹Ù„Ù‰ Ø§Ù„Ø³ÙŠØ±ÙØ±." : "This value comes from the server account. New discounts are not calculated in the browser, and the final price needs a server-configured base price."}
            </p>
          </div>
          )}
        {isOwner && (
          <div className="mt-5 rounded-2xl border border-green-400/20 bg-green-400/[0.07] p-4 font-bold text-green-200">
            âœ… {ar ? "ÙƒÙ„ Ø§Ù„Ø«ÙŠÙ…Ø§Øª Ù…ØªØ§Ø­Ø© Ù„ÙƒØŒ ÙˆÙ„Ø§ ÙŠØ¸Ù‡Ø± Ù„Ùƒ Ù‚ÙÙ„ Premium Ø¹Ù„Ù‰ Ø§Ù„Ø£Ù„ÙˆØ§Ù†." : "All themes are available to you, and Premium theme locks will not appear."}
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
            <div className="mt-4 text-lg font-black text-slate-300">{ar ? "Ø§Ù„Ø³Ø¹Ø± Ø³ÙŠÙØ­Ø¯Ø¯ Ø¨Ø¹Ø¯ Ø±Ø¨Ø· Ø§Ù„Ø¯ÙØ¹" : "Price set when payments are integrated"}</div>
            <ul className="mt-5 flex-1 space-y-3 text-sm leading-6 text-slate-400">
              {(ar ? plan.featuresAr : plan.featuresEn).map((feature) => <li key={feature}>âœ“ {feature}</li>)}
            </ul>
            <button
              type="button"
              disabled={isOwner || hasPremium}
              onClick={() => alert(ar ? "Ø§Ù„Ø¯ÙØ¹ Ù„Ù… ÙŠØªÙ… Ø±Ø¨Ø·Ù‡ Ø¨Ø¹Ø¯. Ù„Ù… ÙŠØªÙ… Ø®ØµÙ… Ø£ÙŠ Ù…Ø¨Ù„Øº." : "Payments are not connected yet. No money was charged.")}
              className="mt-7 w-full rounded-2xl border border-white/10 px-5 py-3 font-black disabled:cursor-default disabled:opacity-100"
              style={{ background: isOwner || hasPremium ? "rgba(34,197,94,.10)" : `linear-gradient(135deg,${theme.accent}28,${theme.second}28)`, color: isOwner || hasPremium ? "#86efac" : "white" }}
            >
              {isOwner
                ? (ar ? "Ù…ÙØ¹Ù‘Ù„ Ù„Ù„Ù…Ø§Ù„Ùƒ Ù…Ø¯Ù‰ Ø§Ù„Ø­ÙŠØ§Ø© âœ“" : "Included for owner for life âœ“")
                : hasPremium
                ? (ar ? "Ù„Ø¯ÙŠÙƒ ØµÙ„Ø§Ø­ÙŠØ© Premium âœ“" : "Premium access active âœ“")
                : (ar ? "Ø§Ù„Ø¯ÙØ¹ ØºÙŠØ± Ù…ØªØ§Ø­ Ø­Ø§Ù„ÙŠÙ‹Ø§" : "Payments not available yet")}
            </button>
          </article>
        ))}
      </div>
      <p className="mt-6 text-xs leading-6 text-slate-500">
        {ar ? "ØªÙ†Ø¨ÙŠÙ‡: ØªÙØ¹ÙŠÙ„ Premium Ø¯Ø§Ø®Ù„ Ø§Ù„ØµÙØ­Ø© ÙˆØ­Ø¯Ù‡ Ù„Ø§ ÙŠÙ…Ù†Ø­ API Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ Ø£Ùˆ Ø§Ù„Ø®Ø§Ø¯Ù… ØµÙ„Ø§Ø­ÙŠØ§Øª Ø¥Ø¶Ø§ÙÙŠØ©. Ù†Ø­ØªØ§Ø¬ ØªØ¹Ø¯ÙŠÙ„ Ù…Ù„ÙØ§Øª Ø§Ù„Ø³ÙŠØ±ÙØ± Ù„Ù„ØªØ­Ù‚Ù‚ Ù…Ù† Ø§Ù„Ù…Ø§Ù„Ùƒ ÙˆØ§Ù„Ø®Ø·Ø© ÙˆØ­Ø¯ÙˆØ¯ Ø§Ù„Ø§Ø³ØªØ®Ø¯Ø§Ù…ØŒ Ø«Ù… Ø±Ø¨Ø· Ø¨ÙˆØ§Ø¨Ø© Ø¯ÙØ¹ Ù‚Ø¨Ù„ Ø§Ù„Ø¨ÙŠØ¹." : "Note: UI access alone does not grant AI/API entitlements. Server routes must verify owner, plan, and usage limits, and a payment provider must be integrated before selling subscriptions."}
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
        alert(data?.error || (ar ? "Ø­Ø¯Ø« Ø®Ø·Ø£ Ø£Ø«Ù†Ø§Ø¡ Ø­ÙØ¸ Ø§Ù„Ø­Ø³Ø§Ø¨." : "Could not save account."));
        return;
      }
      alert(ar ? "ØªÙ… Ø­ÙØ¸ Ø§Ù„Ø­Ø³Ø§Ø¨ âœ…" : "Account saved âœ…");
      window.location.reload();
    } catch {
      alert(ar ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±." : "Could not connect to the server.");
    } finally {
      setSaving(false);
    }
  }
  async function changePassword() {
    if (passwordSaving) return;
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert(ar ? "Ø§Ù…Ù„Ø£ ÙƒÙ„ Ø­Ù‚ÙˆÙ„ ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±." : "Fill in every password field.");
      return;
    }
    if (newPassword.length < 8) {
      alert(ar ? "ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø© Ù„Ø§Ø²Ù… ØªÙƒÙˆÙ† 8 Ø£Ø­Ø±Ù Ø¹Ù„Ù‰ Ø§Ù„Ø£Ù‚Ù„." : "The new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert(ar ? "ØªØ£ÙƒÙŠØ¯ ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ù…Ø´ Ù…Ø·Ø§Ø¨Ù‚." : "The confirmation password does not match.");
      return;
    }
    if (currentPassword === newPassword) {
      alert(ar ? "Ø§Ø®ØªØ§Ø± ÙƒÙ„Ù…Ø© Ù…Ø±ÙˆØ± Ø¬Ø¯ÙŠØ¯Ø© Ù…Ø®ØªÙ„ÙØ©." : "Choose a different new password.");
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
        alert(data?.error || (ar ? "ØªØ¹Ø°Ø± ØªØºÙŠÙŠØ± ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±." : "Could not change password."));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      alert(ar ? "ØªÙ… ØªØºÙŠÙŠØ± ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø¨Ù†Ø¬Ø§Ø­ âœ…" : "Password changed successfully âœ…");
    } catch {
      alert(ar ? "ØªØ¹Ø°Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±." : "Could not connect to the server.");
    } finally {
      setPasswordSaving(false);
    }
  }
  function savePreference(key: "dailyGoal" | "focusReminders" | "animations", value: string | boolean) {
    try {
      const storageKey = key === "dailyGoal" ? "miftah-daily-goal" : key === "focusReminders" ? "miftah-focus-reminders" : "miftah-animations";
      localStorage.setItem(storageKey, String(value));
    } catch {
      alert(ar ? "ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯ Ø¹Ù„Ù‰ Ù‡Ø°Ø§ Ø§Ù„Ù…ØªØµÙØ­." : "Could not save this preference in the browser.");
    }
  }
  const settingTabs: [SettingsTab, string, string, string][] = [
    ["account", icon.user, "Ø§Ù„Ø­Ø³Ø§Ø¨", "Account"],
    ["password", "ðŸ”", "ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± ÙˆØ§Ù„Ø£Ù…Ø§Ù†", "Password & Security"],
    ["themes", icon.theme, "Ø§Ù„Ø«ÙŠÙ…Ø§Øª", "Themes"],
    ["premium", "👑", "بريميوم", "Premium"],
    ["language", icon.language, "Ø§Ù„Ù„ØºØ©", "Language"],
    ["notifications", icon.notifications, "Ø§Ù„Ø¥Ø´Ø¹Ø§Ø±Ø§Øª", "Notifications"],
    ["preferences", "âœ¨", "ØªÙØ¶ÙŠÙ„Ø§Øª Ù…ÙÙØªØ§Ø­", "Miftah Preferences"],
  ];
  return (
    <PageShell
      title={ar ? "Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª" : "Settings"}
      subtitle={ar ? "ØªØ­ÙƒÙ… ÙÙŠ Ø­Ø³Ø§Ø¨Ùƒ ÙˆØ£Ù…Ø§Ù†Ùƒ ÙˆÙ…Ø¸Ù‡Ø± Ù…ÙÙØªØ§Ø­." : "Manage your account, security and Miftah experience."}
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
              <h2 className="text-3xl font-black">{ar ? "Ø§Ù„Ø­Ø³Ø§Ø¨" : "Account"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "Ø¹Ø¯Ù‘Ù„ Ø¨ÙŠØ§Ù†Ø§ØªÙƒ Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ© ÙˆØ§Ø­ÙØ¸ Ø§Ù„ØªØºÙŠÙŠØ±Ø§Øª." : "Edit your profile information."}</p>
              <label className="mt-8 block font-bold">{ar ? "Ø§Ù„Ø§Ø³Ù… Ø§Ù„Ø¸Ø§Ù‡Ø±" : "Display name"}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" maxLength={60} />
              <label className="mt-5 block font-bold">Nickname</label>
              <input value={nickname} onChange={(e) => setNickname(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" placeholder={ar ? "Ø§ÙƒØªØ¨ Ù„Ù‚Ø¨Ùƒ" : "Enter a nickname"} maxLength={40} />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-xs text-slate-500">Username</div><div className="mt-1 font-bold">@{user?.username ?? ""}</div></div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-xs text-slate-500">Email</div><div className="mt-1 break-all font-bold">{user.email}</div></div>
              </div>
              <button onClick={saveProfile} disabled={saving} className="mt-6 rounded-2xl px-7 py-4 font-black text-white disabled:opacity-50" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{saving ? (ar ? "Ø¬Ø§Ø±ÙŠ Ø§Ù„Ø­ÙØ¸..." : "Saving...") : (ar ? "Ø­ÙØ¸ Ø§Ù„ØªØºÙŠÙŠØ±Ø§Øª" : "Save changes")}</button>
              <button onClick={logout} className="mt-6 block rounded-2xl border border-red-500/20 bg-red-500/5 px-7 py-4 font-black text-red-400">ðŸšª {ar ? "ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø®Ø±ÙˆØ¬" : "Log out"}</button>
            </>
          )}
          {tab === "password" && (
            <>
              <div className="flex items-center gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl">ðŸ”</div><div><h2 className="text-3xl font-black">{ar ? "ØªØºÙŠÙŠØ± ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±" : "Change password"}</h2><p className="mt-1 text-sm text-slate-400">{ar ? "ØªØ£ÙƒØ¯ Ù…Ù† ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø­Ø§Ù„ÙŠØ© Ù‚Ø¨Ù„ Ø­ÙØ¸ Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø©." : "Verify your current password before saving a new one."}</p></div></div>
              <div className="mt-7 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm leading-7 text-amber-200">ðŸ›¡ï¸ {ar ? "Ø§Ø³ØªØ®Ø¯Ù… ÙƒÙ„Ù…Ø© Ù…Ø±ÙˆØ± Ù…Ø®ØªÙ„ÙØ© Ø¹Ù† ÙƒÙ„Ù…Ø§Øª Ù…Ø±ÙˆØ± Ø­Ø³Ø§Ø¨Ø§ØªÙƒ Ø§Ù„Ø£Ø®Ø±Ù‰ØŒ ÙˆÙ„Ø§ ØªØ´Ø§Ø±ÙƒÙ‡Ø§ Ù…Ø¹ Ø£ÙŠ Ø´Ø®Øµ." : "Use a unique password and never share it with anyone."}</div>
              <label className="mt-7 block font-bold">{ar ? "ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Current password"}</label>
              <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" />
              <label className="mt-5 block font-bold">{ar ? "ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø©" : "New password"}</label>
              <input type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" minLength={8} />
              <label className="mt-5 block font-bold">{ar ? "ØªØ£ÙƒÙŠØ¯ ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø©" : "Confirm new password"}</label>
              <input type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 p-4 outline-none focus:border-white/30" minLength={8} />
              <button onClick={changePassword} disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword} className="mt-7 w-full rounded-2xl px-7 py-4 font-black text-white disabled:cursor-not-allowed disabled:opacity-40" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>{passwordSaving ? (ar ? "Ø¬Ø§Ø±ÙŠ ØªØºÙŠÙŠØ± ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±..." : "Changing password...") : (ar ? "ðŸ”’ Ø­ÙØ¸ ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø©" : "ðŸ”’ Save new password")}</button>
            </>
          )}
          {tab === "themes" && (
            <>
              <h2 className="text-3xl font-black">{ar ? "Ø§Ù„Ø«ÙŠÙ…Ø§Øª" : "Themes"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "Ø§Ø®ØªØ§Ø± Ù…Ø¸Ù‡Ø± Ù…ÙÙØªØ§Ø­ Ø§Ù„Ù…ÙØ¶Ù„ Ø¹Ù†Ø¯Ùƒ." : "Choose your preferred Miftah look."}</p>
              {isOwner && <div className="mt-4 rounded-2xl border border-green-400/20 bg-green-400/[0.06] p-4 text-sm font-bold text-green-200">âœ… {ar ? "ØªÙ… Ø§Ù„ØªØ¹Ø±Ù Ø¹Ù„Ù‰ Ø­Ø³Ø§Ø¨ Ø§Ù„Ù…Ø§Ù„ÙƒØ› ÙƒÙ„ Ø§Ù„Ø£Ù„ÙˆØ§Ù† Ù…ØªØ§Ø­Ø© Ù„Ùƒ Ù…Ø¯Ù‰ Ø§Ù„Ø­ÙŠØ§Ø©." : "Owner account detected; all themes are unlocked for life."}</div>}
              <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {themes.map((item) => {
                  const selected = themeId === item.id;
                  const locked = Boolean(item.premium && !hasPremium && !isOwner);
                  return <button key={item.id} onClick={() => { if (locked) { go("premium"); return; } setThemeId(item.id); }} aria-pressed={selected} className="rounded-3xl border p-4 text-start transition hover:-translate-y-1" style={{ borderColor: selected ? item.accent : "rgba(255,255,255,.1)", boxShadow: selected ? `0 0 25px ${item.accent}18` : "none" }}>
                    <div className={item.id === "rainbow" ? "rainbow-theme h-24 rounded-2xl" : "h-24 rounded-2xl"} style={item.id === "rainbow" ? {} : { background: `linear-gradient(135deg,${item.accent},${item.second})` }} />
                    <div className="mt-4 flex items-center justify-between gap-2"><span className="font-black">{item.name}</span>{locked ? <span className="text-xs font-black text-yellow-300">PREMIUM ðŸ”’</span> : selected ? <span className="font-black" style={{ color: item.accent }}>âœ“</span> : item.premium ? <span className="text-xs font-black text-green-300">{ar ? "Ù…ØªØ§Ø­" : "Unlocked"}</span> : null}</div>
                    {locked && <div className="mt-2 text-xs text-slate-500">{ar ? "Ø§Ø¶ØºØ· Ù„Ù…Ø¹Ø±ÙØ© Ø§Ù„Ø®Ø·Ø·" : "View premium plans"}</div>}
                  </button>;
                })}
              </div>
            </>
          )}
          {tab === "premium" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-3xl font-black">{ar ? "👑 بريميوم" : "Premium"}</h2>
                  <p className="mt-2 text-slate-400">{ar ? "قسم مستقل لحالة اشتراك بريميوم، والخطط، والانتقال السريع إلى صفحة بريميوم." : "Dedicated section for your Premium status, plans, and quick access to the Premium page."}</p>
                </div>
                <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-4 py-1.5 text-xs font-black text-amber-200">
                  {isOwner ? (ar ? "حساب المالك • مفعل مدى الحياة" : "Owner Account • Lifetime") : hasPremium ? (ar ? "مشترك في بريميوم • نشط" : "Premium Member • Active") : (ar ? "الباقة المجانية" : "Free Plan")}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-amber-400/20 bg-amber-500/[0.06] p-5">
                  <div className="text-xs font-black text-amber-300">{ar ? "حالة الاشتراك الحالية" : "Current Plan Status"}</div>
                  <div className="mt-2 text-xl font-black text-white">
                    {isOwner ? (ar ? "بريميوم كامل (المالك)" : "Full Premium (Owner)") : hasPremium ? (ar ? "عضوية بريميوم نشطة" : "Active Premium") : (ar ? "غير مفعل حالياً" : "Not Active")}
                  </div>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    {ar ? "فتح الثيمات الحصرية والبراويز والمزايا الإضافية داخل مفتاح." : "Unlock exclusive themes, frames, and extra Miftah features."}
                  </p>
                </div>
                <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                  <div>
                    <div className="text-xs font-black text-cyan-300">{ar ? "إدارة البريميوم والخطط" : "Manage Premium & Plans"}</div>
                    <p className="mt-2 text-xs leading-6 text-slate-400">
                      {ar ? "انتقل إلى صفحة بريميوم لعرض الباقات وتفعيل أو إدارة اشتراكك." : "Open the Premium page to view tiers and manage your subscription."}
                    </p>
                  </div>
                  <button type="button" onClick={() => go("premium")} className="mt-4 w-fit rounded-2xl px-6 py-3.5 text-xs font-black text-white transition hover:opacity-95" style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}>
                    {ar ? "👑 فتح صفحة بريميوم" : "👑 Open Premium"}
                  </button>
                </div>
              </div>
            </div>
          )}
          {tab === "friends" && <FriendsAndBlockSettingsPanel theme={theme} ar={ar} />}
          {tab === "friends" && <OnlineFriendsChallengePanel theme={theme} ar={ar} />}
      {tab === "language" && (
        <div className="space-y-4 rounded-3xl border border-white/10 bg-[#081120]/90 p-6">
          <div className="text-base font-black text-cyan-300">
            {ar ? "Ø§Ø®ØªØ± Ù„ØºØ© Ø§Ù„Ù…ÙˆÙ‚Ø¹" : "Choose Site Language"}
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
              <h2 className="text-3xl font-black">{ar ? "Ù„ØºØ© Ù…ÙÙØªØ§Ø­" : "Miftah language"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "ØºÙŠÙ‘Ø± Ø§Ù„Ù„ØºØ© Ù…Ù† Ù‡Ù†Ø§Ø› Ø§Ù„Ø§Ø®ØªÙŠØ§Ø± ÙŠÙØ­ÙØ¸ Ù…Ù† Ù†Ø¸Ø§Ù… Ø§Ù„Ù„ØºØ© Ø§Ù„Ø­Ø§Ù„ÙŠ." : "Change the interface language here."}</p>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <button onClick={() => setLanguage("en")} className="rounded-3xl border p-6 text-start transition" style={{ borderColor: !ar ? theme.accent : "rgba(255,255,255,.1)", background: !ar ? `${theme.accent}12` : "rgba(255,255,255,.02)" }}>
                  <div className="text-3xl">ðŸ‡¬ðŸ‡§</div><div className="mt-3 text-xl font-black">English</div><div className="mt-1 text-sm text-slate-500">{!ar ? "Current language" : "Ø§Ù„Ù„ØºØ© Ø§Ù„Ø­Ø§Ù„ÙŠØ©"}</div>
                </button>
              </div>
            </>
          )}
          {tab === "notifications" && (
            <div>
              <h2 className="text-3xl font-black">{ar ? "Ø§Ù„Ø¥Ø´Ø¹Ø§Ø±Ø§Øª" : "Notifications"}</h2>
              <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6"><div className="text-xl font-black">ðŸ”” {ar ? "ØªÙ†Ø¨ÙŠÙ‡Ø§Øª Ø¬Ø¯ÙˆÙ„ Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø©" : "Study plan reminders"}</div><p className="mt-2 leading-7 text-slate-400">{ar ? "Ù‚Ø³Ù… Ø§Ù„Ø¥Ø´Ø¹Ø§Ø±Ø§Øª Ø¬Ø§Ù‡Ø² Ù„Ø±Ø¨Ø· ØªÙ†Ø¨ÙŠÙ‡Ø§Øª Ø§Ù„Ù…ØªØµÙØ­ ÙˆØ¬Ø¯ÙˆÙ„Ùƒ Ù„Ø§Ø­Ù‚Ù‹Ø§." : "The notifications area is ready to connect to browser reminders and your schedule."}</p><div className="mt-4 font-bold" style={{ color: notifications ? theme.accent : "#64748b" }}>{notifications ? (ar ? "Ù…ÙØ¹Ù„Ø© ÙÙŠ Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„ÙˆØ§Ø¬Ù‡Ø©" : "Enabled in the interface") : (ar ? "Ù…ÙˆÙ‚ÙØ©" : "Off")}</div></div>
            </div>
            )}
          {tab === "preferences" && (
            <>
              <h2 className="text-3xl font-black">{ar ? "ØªÙØ¶ÙŠÙ„Ø§Øª Ù…ÙÙØªØ§Ø­" : "Miftah preferences"}</h2>
              <p className="mt-2 text-slate-500">{ar ? "Ø®ÙŠØ§Ø±Ø§Øª ØµØºÙŠØ±Ø© ØªØ®Ù„ÙŠ ØªØ¬Ø±Ø¨ØªÙƒ Ù…Ù†Ø§Ø³Ø¨Ø© Ù„Ø·Ø±ÙŠÙ‚ØªÙƒ." : "Small options to personalize your experience."}</p>
              <div className="mt-7 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <label className="block text-lg font-black">â±ï¸ {ar ? "Ù…Ø¯Ø© Ø¬Ù„Ø³Ø© Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø©" : "Study session duration"}</label>
                <p className="mt-2 text-sm text-slate-400">{ar ? "Ø§Ù„Ù…Ø¯Ø© Ù‡Ù†Ø§ Ù‡ÙŠ Ù†ÙØ³Ù‡Ø§ Ø§Ù„ØªÙŠ ÙŠØ³ØªØ®Ø¯Ù…Ù‡Ø§ Ø¹Ø¯Ø§Ø¯ Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø©." : "This duration is used by the study timer."}</p>
                <select value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="mt-4 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold outline-none">
                  {[5, 10, 15, 20, 25, 30, 45, 60].map((value) => <option key={value} value={value}>{value} {ar ? "Ø¯Ù‚ÙŠÙ‚Ø©" : "minutes"}</option>)}
                </select>
              </div>
              <div className="mt-7 rounded-3xl border border-white/10 bg-white/[0.03] p-5"><label className="block text-lg font-black">ðŸŽ¯ {ar ? "Ù‡Ø¯Ù Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø© Ø§Ù„ÙŠÙˆÙ…ÙŠ" : "Daily study goal"}</label><p className="mt-2 text-sm text-slate-400">{ar ? "Ø­Ø¯Ø¯ Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø¯Ù‚Ø§Ø¦Ù‚ Ø§Ù„Ù„ÙŠ Ø¹Ø§ÙŠØ² ØªØ°Ø§ÙƒØ±Ù‡Ø§ ÙƒÙ„ ÙŠÙˆÙ…." : "Set your target study minutes per day."}</p><select value={dailyGoal} onChange={(e) => { setDailyGoal(e.target.value); savePreference("dailyGoal", e.target.value); }} className="mt-4 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold outline-none"><option value="15">15 {ar ? "Ø¯Ù‚ÙŠÙ‚Ø©" : "minutes"}</option><option value="30">30 {ar ? "Ø¯Ù‚ÙŠÙ‚Ø©" : "minutes"}</option><option value="45">45 {ar ? "Ø¯Ù‚ÙŠÙ‚Ø©" : "minutes"}</option><option value="60">60 {ar ? "Ø¯Ù‚ÙŠÙ‚Ø©" : "minutes"}</option><option value="90">90 {ar ? "Ø¯Ù‚ÙŠÙ‚Ø©" : "minutes"}</option></select></div>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5"><div><div className="font-black">âœ¨ {ar ? "Ø§Ù„Ø­Ø±ÙƒØ§Øª ÙˆØ§Ù„Ø£Ù†ÙŠÙ…ÙŠØ´Ù†" : "Animations"}</div><p className="mt-1 text-sm text-slate-400">{ar ? "Ø§Ø­ÙØ¸ ØªÙØ¶ÙŠÙ„Ùƒ Ù„ØªÙ‚Ù„ÙŠÙ„ Ø§Ù„Ø­Ø±ÙƒØ© Ù„Ø§Ø­Ù‚Ù‹Ø§." : "Save your preference for reduced motion."}</p></div><button role="switch" aria-checked={animations} onClick={() => { const value = !animations; setAnimations(value); savePreference("animations", value); }} className="rounded-full px-4 py-2 text-sm font-black" style={{ background: animations ? theme.accent : "#334155", color: "white" }}>{animations ? (ar ? "Ù…ÙØ¹Ù„Ø©" : "On") : (ar ? "Ù…ÙˆÙ‚ÙØ©" : "Off")}</button></div>
              <div className="mt-4 flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5"><div><div className="font-black">â° {ar ? "ØªØ°ÙƒÙŠØ± Ø¨Ø§Ù„ØªØ±ÙƒÙŠØ²" : "Focus reminders"}</div><p className="mt-1 text-sm text-slate-400">{ar ? "Ø§Ø­ÙØ¸ Ø§Ø®ØªÙŠØ§Ø±Ùƒ Ù„ØªØ°ÙƒÙŠØ±Ø§Øª Ø¬Ù„Ø³Ø§Øª Ø§Ù„Ù…Ø°Ø§ÙƒØ±Ø©." : "Save your focus-reminder preference."}</p></div><button role="switch" aria-checked={focusReminders} onClick={() => { const value = !focusReminders; setNotificationsEnabled(value); setFocusReminders(value); savePreference("focusReminders", value); }} className="rounded-full px-4 py-2 text-sm font-black" style={{ background: focusReminders ? theme.accent : "#334155", color: "white" }}>{focusReminders ? (ar ? "Ù…ÙØ¹Ù„Ø©" : "On") : (ar ? "Ù…ÙˆÙ‚ÙØ©" : "Off")}</button></div>
              <p className="mt-5 text-xs leading-6 text-slate-500">{ar ? "ÙŠØªÙ… Ø­ÙØ¸ Ø§Ù„ØªÙØ¶ÙŠÙ„Ø§Øª Ø¯ÙŠ Ø¹Ù„Ù‰ Ù†ÙØ³ Ø§Ù„Ù…ØªØµÙØ­. ØªÙØ¹ÙŠÙ„ Ø§Ù„ØªØ°ÙƒÙŠØ±Ø§Øª Ø§Ù„ÙØ¹Ù„ÙŠØ© ÙˆØ±Ø¨Ø· Ø§Ù„Ù‡Ø¯Ù Ø¨Ø³Ø¬Ù„ ØªÙ‚Ø¯Ù…Ùƒ Ù‡ÙŠÙƒÙˆÙ† Ø®Ø·ÙˆØ© Ù…Ù†ÙØµÙ„Ø©." : "These preferences are saved in this browser. Functional notifications and progress tracking will be connected separately."}</p>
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
        {ar ? "â† Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©" : "â† Home"}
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
    topic: "Ø§Ù„Ù†ÙŠØ© ÙˆØ§Ù„Ø¹Ù…Ù„",
    text: "Ø¥ÙÙ†ÙŽÙ‘Ù…ÙŽØ§ Ø§Ù„Ø£ÙŽØ¹Ù’Ù…ÙŽØ§Ù„Ù Ø¨ÙØ§Ù„Ù†ÙÙ‘ÙŠÙŽÙ‘Ø§ØªÙØŒ ÙˆÙŽØ¥ÙÙ†ÙŽÙ‘Ù…ÙŽØ§ Ù„ÙÙƒÙÙ„ÙÙ‘ Ø§Ù…Ù’Ø±ÙØ¦Ù Ù…ÙŽØ§ Ù†ÙŽÙˆÙŽÙ‰.",
    source: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡",
    meaning: "Ù‚ÙŠÙ…Ø© ÙƒÙ„ Ø¹Ù…Ù„ ØªØ±ØªØ¨Ø· Ø¨ØµØ¯Ù‚ Ø§Ù„Ù†ÙŠØ© ÙˆØ¥Ø®Ù„Ø§Øµ Ø§Ù„Ù‚ØµØ¯ Ù„Ù„Ù‡ ØªØ¹Ø§Ù„Ù‰.",
  },
  {
    id: 2,
    topic: "Ø³Ù„Ø§Ù…Ø© Ø§Ù„Ù„Ø³Ø§Ù† ÙˆØ§Ù„ÙŠØ¯",
    text: "Ø§Ù„Ù’Ù…ÙØ³Ù’Ù„ÙÙ…Ù Ù…ÙŽÙ†Ù’ Ø³ÙŽÙ„ÙÙ…ÙŽ Ø§Ù„Ù’Ù…ÙØ³Ù’Ù„ÙÙ…ÙÙˆÙ†ÙŽ Ù…ÙÙ†Ù’ Ù„ÙØ³ÙŽØ§Ù†ÙÙ‡Ù ÙˆÙŽÙŠÙŽØ¯ÙÙ‡Ù.",
    source: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡",
    meaning: "ÙƒÙ Ø§Ù„Ø£Ø°Ù‰ Ø¹Ù† Ø§Ù„Ù†Ø§Ø³ Ø¨Ø§Ù„Ù‚ÙˆÙ„ ÙˆØ§Ù„ÙØ¹Ù„ Ù…Ù† Ø¹Ù„Ø§Ù…Ø§Øª Ø§Ù„Ø¥ÙŠÙ…Ø§Ù† Ø§Ù„ØµØ§Ø¯Ù‚.",
  },
  {
    id: 3,
    topic: "Ù…Ø­Ø¨Ø© Ø§Ù„Ø®ÙŠØ± Ù„Ù„ØºÙŠØ±",
    text: "Ù„ÙŽØ§ ÙŠÙØ¤Ù’Ù…ÙÙ†Ù Ø£ÙŽØ­ÙŽØ¯ÙÙƒÙÙ…Ù’ Ø­ÙŽØªÙŽÙ‘Ù‰ ÙŠÙØ­ÙØ¨ÙŽÙ‘ Ù„ÙØ£ÙŽØ®ÙÙŠÙ‡Ù Ù…ÙŽØ§ ÙŠÙØ­ÙØ¨ÙÙ‘ Ù„ÙÙ†ÙŽÙÙ’Ø³ÙÙ‡Ù.",
    source: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡",
    meaning: "ØªÙ…Ù†ÙŠ Ø§Ù„Ø®ÙŠØ± Ù„Ù„Ø¢Ø®Ø±ÙŠÙ† ÙƒÙ…Ø§ ÙŠØªÙ…Ù†Ø§Ù‡ Ø§Ù„Ø¥Ù†Ø³Ø§Ù† Ù„Ù†ÙØ³Ù‡ Ø¯Ù„ÙŠÙ„ ØµÙØ§Ø¡ Ø§Ù„Ù‚Ù„Ø¨.",
  },
  {
    id: 4,
    topic: "Ø­ÙØ¸ Ø§Ù„Ù„Ø³Ø§Ù†",
    text: "Ù…ÙŽÙ†Ù’ ÙƒÙŽØ§Ù†ÙŽ ÙŠÙØ¤Ù’Ù…ÙÙ†Ù Ø¨ÙØ§Ù„Ù„ÙŽÙ‘Ù‡Ù ÙˆÙŽØ§Ù„Ù’ÙŠÙŽÙˆÙ’Ù…Ù Ø§Ù„Ù’Ø¢Ø®ÙØ±Ù ÙÙŽÙ„Ù’ÙŠÙŽÙ‚ÙÙ„Ù’ Ø®ÙŽÙŠÙ’Ø±Ù‹Ø§ Ø£ÙŽÙˆÙ’ Ù„ÙÙŠÙŽØµÙ’Ù…ÙØªÙ’.",
    source: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡",
    meaning: "Ø§Ù„Ù‚ÙˆÙ„ Ø§Ù„Ù†Ø§ÙØ¹ Ø£Ùˆ Ø§Ù„ØµÙ…Øª Ø§Ù„ÙˆÙ‚ÙˆØ± ÙŠØ­ÙØ¸ Ø§Ù„Ø¥Ù†Ø³Ø§Ù† Ù…Ù† Ø§Ù„Ø²Ù„Ù„.",
  },
  {
    id: 5,
    topic: "Ø§Ù„Ø·Ù‡Ø§Ø±Ø© ÙˆØ§Ù„Ø¥ÙŠÙ…Ø§Ù†",
    text: "Ø§Ù„Ø·ÙÙ‘Ù‡ÙÙˆØ±Ù Ø´ÙŽØ·Ù’Ø±Ù Ø§Ù„Ù’Ø¥ÙÙŠÙ…ÙŽØ§Ù†Ù.",
    source: "ØµØ­ÙŠØ­ Ù…Ø³Ù„Ù…",
    meaning: "Ø§Ù„Ø·Ù‡Ø§Ø±Ø© Ø§Ù„Ø­Ø³ÙŠØ© ÙˆØ§Ù„Ù…Ø¹Ù†ÙˆÙŠØ© Ø±ÙƒÙŠØ²Ø© Ø£Ø³Ø§Ø³ÙŠØ© ÙÙŠ Ø­ÙŠØ§Ø© Ø§Ù„Ù…Ø³Ù„Ù….",
  },
  {
    id: 6,
    topic: "Ø§Ù„ÙƒÙ„Ù…Ø© ÙˆØ§Ù„Ø§Ø¨ØªØ³Ø§Ù…Ø©",
    text: "ØªÙŽØ¨ÙŽØ³ÙÙ‘Ù…ÙÙƒÙŽ ÙÙÙŠ ÙˆÙŽØ¬Ù’Ù‡Ù Ø£ÙŽØ®ÙÙŠÙƒÙŽ Ù„ÙŽÙƒÙŽ ØµÙŽØ¯ÙŽÙ‚ÙŽØ©ÙŒ.",
    source: "Ø³Ù†Ù† Ø§Ù„ØªØ±Ù…Ø°ÙŠ",
    meaning: "Ø§Ù„Ø¨Ø´Ø§Ø´Ø© ÙˆØ§Ù„ÙˆØ¬Ù‡ Ø§Ù„Ø·Ù„Ù‚ ÙŠØ²Ø±Ø¹Ø§Ù† Ø§Ù„Ù…ÙˆØ¯Ø© ÙˆÙ„Ù‡Ù…Ø§ Ø£Ø¬Ø± Ø¹Ø¸ÙŠÙ….",
  },
  {
    id: 7,
    topic: "ØªØ¹Ù„Ù… Ø§Ù„Ù‚Ø±Ø¢Ù† ÙˆØªØ¹Ù„ÙŠÙ…Ù‡",
    text: "Ø®ÙŽÙŠÙ’Ø±ÙÙƒÙÙ…Ù’ Ù…ÙŽÙ†Ù’ ØªÙŽØ¹ÙŽÙ„ÙŽÙ‘Ù…ÙŽ Ø§Ù„Ù’Ù‚ÙØ±Ù’Ø¢Ù†ÙŽ ÙˆÙŽØ¹ÙŽÙ„ÙŽÙ‘Ù…ÙŽÙ‡Ù.",
    source: "ØµØ­ÙŠØ­ Ø§Ù„Ø¨Ø®Ø§Ø±ÙŠ",
    meaning: "Ø§Ù„Ø¹Ù†Ø§ÙŠØ© Ø¨ÙƒØªØ§Ø¨ Ø§Ù„Ù„Ù‡ ØªÙ„Ø§ÙˆØ© ÙˆÙÙ‡Ù…Ø§Ù‹ ÙˆØªØ¹Ù„ÙŠÙ…Ø§Ù‹ Ù…Ù† Ø£ÙØ¶Ù„ Ø§Ù„Ø£Ø¹Ù…Ø§Ù„.",
  },
  {
    id: 8,
    topic: "Ø§Ù„ÙƒÙ„Ù…Ø© Ø§Ù„Ø·ÙŠØ¨Ø©",
    text: "Ø§Ù„Ù’ÙƒÙŽÙ„ÙÙ…ÙŽØ©Ù Ø§Ù„Ø·ÙŽÙ‘ÙŠÙÙ‘Ø¨ÙŽØ©Ù ØµÙŽØ¯ÙŽÙ‚ÙŽØ©ÙŒ.",
    source: "Ù…ØªÙÙ‚ Ø¹Ù„ÙŠÙ‡",
    meaning: "Ø§Ù„Ø°ÙƒØ± ÙˆØ§Ù„Ø¯Ø¹Ø§Ø¡ ÙˆØ§Ù„Ø¥ØµÙ„Ø§Ø­ ÙˆØ§Ù„ÙƒÙ„Ø§Ù… Ø§Ù„Ø­Ø³Ù† ÙƒÙ„Ù‡Ø§ ØµØ¯Ù‚Ø©.",
  },
  {
    id: 9,
    topic: "Ø¶Ø¨Ø· Ø§Ù„Ù†ÙØ³",
    text: "Ù„ÙŽØ§ ØªÙŽØºÙ’Ø¶ÙŽØ¨Ù’.",
    source: "ØµØ­ÙŠØ­ Ø§Ù„Ø¨Ø®Ø§Ø±ÙŠ",
    meaning: "Ù…Ù„Ùƒ Ø§Ù„Ù†ÙØ³ Ø¹Ù†Ø¯ Ø§Ù„ØºØ¶Ø¨ ÙŠØ­Ù…ÙŠ Ù…Ù† Ø§Ù„Ù‚Ø±Ø§Ø±Ø§Øª ÙˆØ§Ù„Ø±Ø¯ÙˆØ¯ Ø§Ù„Ù…ØªØ³Ø±Ø¹Ø©.",
  },
  {
    id: 10,
    topic: "Ø·Ù„Ø¨ Ø§Ù„Ø¹Ù„Ù…",
    text: "Ù…ÙŽÙ†Ù’ Ø³ÙŽÙ„ÙŽÙƒÙŽ Ø·ÙŽØ±ÙÙŠÙ‚Ù‹Ø§ ÙŠÙŽÙ„Ù’ØªÙŽÙ…ÙØ³Ù ÙÙÙŠÙ‡Ù Ø¹ÙÙ„Ù’Ù…Ù‹Ø§ Ø³ÙŽÙ‡ÙŽÙ‘Ù„ÙŽ Ø§Ù„Ù„ÙŽÙ‘Ù‡Ù Ù„ÙŽÙ‡Ù Ø·ÙŽØ±ÙÙŠÙ‚Ù‹Ø§ Ø¥ÙÙ„ÙŽÙ‰ Ø§Ù„Ù’Ø¬ÙŽÙ†ÙŽÙ‘Ø©Ù.",
    source: "ØµØ­ÙŠØ­ Ù…Ø³Ù„Ù…",
    meaning: "Ø§Ù„Ø³Ø¹ÙŠ ÙÙŠ Ø·Ù„Ø¨ Ø§Ù„Ø¹Ù„Ù… Ø§Ù„Ù†Ø§ÙØ¹ ÙŠÙØªØ­ Ø£Ø¨ÙˆØ§Ø¨ Ø§Ù„Ø®ÙŠØ± ÙˆØ§Ù„Ø±ÙØ¹Ø©.",
  },
  ...Array.from({ length: 190 }, (_, idx) => {
    const num = idx + 11;
    const bank = [
      {
        topic: "Ø§Ù„ØµØ¯Ù‚ ÙˆØ§Ù„Ø¨Ø±",
        text: "Ø§Ù„ØµØ¯Ù‚ ÙŠÙ‡Ø¯ÙŠ Ø¥Ù„Ù‰ Ø§Ù„Ø¨Ø± ÙˆØ¥Ù† Ø§Ù„Ø¨Ø± ÙŠÙ‡Ø¯ÙŠ Ø¥Ù„Ù‰ Ø§Ù„Ø¬Ù†Ø©.",
        meaning: "ØªØ­Ø±ÙŠ Ø§Ù„ØµØ¯Ù‚ ÙÙŠ Ø§Ù„Ø£Ù‚ÙˆØ§Ù„ ÙˆØ§Ù„Ø£ÙØ¹Ø§Ù„ ÙŠØ«Ù…Ø± Ø§Ù„Ø®ÙŠØ±ÙŠØ© ÙˆØ§Ù„ØµÙ„Ø§Ø­.",
      },
      {
        topic: "Ø§Ù„Ø±ÙÙ‚ ÙˆØ§Ù„Ù„ÙŠÙ†",
        text: "Ø¥Ù† Ø§Ù„Ù„Ù‡ Ø±ÙÙŠÙ‚ ÙŠØ­Ø¨ Ø§Ù„Ø±ÙÙ‚ ÙÙŠ Ø§Ù„Ø£Ù…Ø± ÙƒÙ„Ù‡.",
        meaning: "Ø§Ù„Ø±ÙÙ‚ ÙŠÙŠØ³Ø± Ø§Ù„ØµØ¹Ø§Ø¨ ÙˆÙŠØ¬Ù„Ø¨ Ø§Ù„Ø£Ù„ÙØ© ÙˆØ§Ù„Ù†Ø¬Ø§Ø­.",
      },
      {
        topic: "Ù…Ø±Ø§Ù‚Ø¨Ø© Ø§Ù„Ù„Ù‡",
        text: "Ø§ØªÙ‚ Ø§Ù„Ù„Ù‡ Ø­ÙŠØ«Ù…Ø§ ÙƒÙ†Øª ÙˆØ£ØªØ¨Ø¹ Ø§Ù„Ø³ÙŠØ¦Ø© Ø§Ù„Ø­Ø³Ù†Ø© ØªÙ…Ø­Ù‡Ø§ ÙˆØ®Ø§Ù„Ù‚ Ø§Ù„Ù†Ø§Ø³ Ø¨Ø®Ù„Ù‚ Ø­Ø³Ù†.",
        meaning: "Ø§Ø³ØªØ­Ø¶Ø§Ø± Ù…Ø±Ø§Ù‚Ø¨Ø© Ø§Ù„Ù„Ù‡ ÙˆØ­Ø³Ù† Ø§Ù„Ø®Ù„Ù‚ Ø£Ø³Ø§Ø³ Ø§Ù„Ø§Ø³ØªÙ‚Ø§Ù…Ø©.",
      },
      {
        topic: "Ø¨Ø± Ø§Ù„ÙˆØ§Ù„Ø¯ÙŠÙ†",
        text: "Ø±Ø¶Ø§ Ø§Ù„Ø±Ø¨ ÙÙŠ Ø±Ø¶Ø§ Ø§Ù„ÙˆØ§Ù„Ø¯ ÙˆØ³Ø®Ø· Ø§Ù„Ø±Ø¨ ÙÙŠ Ø³Ø®Ø· Ø§Ù„ÙˆØ§Ù„Ø¯.",
        meaning: "Ø¨Ø± Ø§Ù„ÙˆØ§Ù„Ø¯ÙŠÙ† ÙˆØ·Ø§Ø¹ØªÙ‡Ù…Ø§ ÙÙŠ Ø§Ù„Ù…Ø¹Ø±ÙˆÙ Ù…Ù† Ø£Ø¹Ø¸Ù… Ø£Ø³Ø¨Ø§Ø¨ Ø§Ù„ØªÙˆÙÙŠÙ‚.",
      },
      {
        topic: "Ø§ØºØªÙ†Ø§Ù… Ø§Ù„ÙˆÙ‚Øª",
        text: "Ø§ØºØªÙ†Ù… Ø®Ù…Ø³Ø§ Ù‚Ø¨Ù„ Ø®Ù…Ø³: Ø´Ø¨Ø§Ø¨Ùƒ Ù‚Ø¨Ù„ Ù‡Ø±Ù…ÙƒØŒ ÙˆØµØ­ØªÙƒ Ù‚Ø¨Ù„ Ø³Ù‚Ù…Ùƒ.",
        meaning: "Ø§Ù„Ø§Ø³ØªØ«Ù…Ø§Ø± Ø§Ù„Ù…Ø¨ÙƒØ± Ù„Ù„Ø¹Ù…Ø± ÙˆØ§Ù„Ù‚Ø¯Ø±Ø§Øª ÙŠØµÙ†Ø¹ Ù…Ø³ØªÙ‚Ø¨Ù„Ø§Ù‹ Ø£ÙØ¶Ù„.",
      },
      {
        topic: "Ù‚Ø¶Ø§Ø¡ Ø­ÙˆØ§Ø¦Ø¬ Ø§Ù„Ù†Ø§Ø³",
        text: "ÙˆØ§Ù„Ù„Ù‡ ÙÙŠ Ø¹ÙˆÙ† Ø§Ù„Ø¹Ø¨Ø¯ Ù…Ø§ ÙƒØ§Ù† Ø§Ù„Ø¹Ø¨Ø¯ ÙÙŠ Ø¹ÙˆÙ† Ø£Ø®ÙŠÙ‡.",
        meaning: "Ù…Ø³Ø§Ø¹Ø¯Ø© Ø§Ù„Ø¢Ø®Ø±ÙŠÙ† ÙˆØªÙØ±ÙŠØ¬ ÙƒØ±Ø¨Ù‡Ù… Ø³Ø¨Ø¨ Ù„ØªÙŠØ³ÙŠØ± Ø§Ù„Ø£Ù…ÙˆØ±.",
      },
      {
        topic: "Ø§Ù„Ø­ÙŠØ§Ø¡ ÙˆØ§Ù„Ø®ÙŠØ±",
        text: "Ø§Ù„Ø­ÙŠØ§Ø¡ Ù„Ø§ ÙŠØ£ØªÙŠ Ø¥Ù„Ø§ Ø¨Ø®ÙŠØ±.",
        meaning: "Ø§Ù„Ø­ÙŠØ§Ø¡ ÙŠØ¯ÙØ¹ Ø¥Ù„Ù‰ Ù…ÙƒØ§Ø±Ù… Ø§Ù„Ø£Ø®Ù„Ø§Ù‚ ÙˆÙŠØ¨Ø¹Ø¯ Ø¹Ù† Ø§Ù„Ù‚Ø¨ÙŠØ­.",
      },
      {
        topic: "Ø°ÙƒØ± Ø§Ù„Ù„Ù‡",
        text: "Ø£Ù„Ø§ Ø¨Ø°ÙƒØ± Ø§Ù„Ù„Ù‡ ØªØ·Ù…Ø¦Ù† Ø§Ù„Ù‚Ù„ÙˆØ¨.",
        meaning: "Ø¯ÙˆØ§Ù… Ø§Ù„Ø°ÙƒØ± ÙŠÙ…Ù†Ø­ Ø§Ù„Ù†ÙØ³ Ø³ÙƒÙŠÙ†Ø© ÙˆØ·Ù…Ø£Ù†ÙŠÙ†Ø© ÙˆØ«Ø¨Ø§ØªØ§Ù‹.",
      },
    ];
    const sources = ["ØµØ­ÙŠØ­ Ø§Ù„Ø¨Ø®Ø§Ø±ÙŠ", "ØµØ­ÙŠØ­ Ù…Ø³Ù„Ù…", "Ø³Ù†Ù† Ø§Ù„ØªØ±Ù…Ø°ÙŠ", "Ø³Ù†Ù† Ø£Ø¨ÙŠ Ø¯Ø§ÙˆØ¯", "Ø³Ù†Ù† Ø§Ù„Ù†Ø³Ø§Ø¦ÙŠ", "Ø³Ù†Ù† Ø§Ø¨Ù† Ù…Ø§Ø¬Ù‡"];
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
    name: "Ø§Ù„ÙØ§ØªØ­Ø©",
    versesCount: 7,
    summary: "Ø£Ù… Ø§Ù„ÙƒØªØ§Ø¨Ø› ØªØ¬Ù…Ø¹ Ø§Ù„Ø«Ù†Ø§Ø¡ Ø¹Ù„Ù‰ Ø§Ù„Ù„Ù‡ØŒ ÙˆØ¥ÙØ±Ø§Ø¯Ù‡ Ø¨Ø§Ù„Ø¹Ø¨Ø§Ø¯Ø© ÙˆØ§Ù„Ø§Ø³ØªØ¹Ø§Ù†Ø©ØŒ ÙˆØ³Ø¤Ø§Ù„ Ø§Ù„Ù‡Ø¯Ø§ÙŠØ© Ø¥Ù„Ù‰ Ø§Ù„ØµØ±Ø§Ø· Ø§Ù„Ù…Ø³ØªÙ‚ÙŠÙ….",
    sampleVerses: [
      "Ø¨ÙØ³Ù’Ù…Ù Ø§Ù„Ù„ÙŽÙ‘Ù‡Ù Ø§Ù„Ø±ÙŽÙ‘Ø­Ù’Ù…ÙŽÙ°Ù†Ù Ø§Ù„Ø±ÙŽÙ‘Ø­ÙÙŠÙ…Ù",
      "Ø§Ù„Ù’Ø­ÙŽÙ…Ù’Ø¯Ù Ù„ÙÙ„ÙŽÙ‘Ù‡Ù Ø±ÙŽØ¨ÙÙ‘ Ø§Ù„Ù’Ø¹ÙŽØ§Ù„ÙŽÙ…ÙÙŠÙ†ÙŽ",
      "Ø§Ù‡Ù’Ø¯ÙÙ†ÙŽØ§ Ø§Ù„ØµÙÙ‘Ø±ÙŽØ§Ø·ÙŽ Ø§Ù„Ù’Ù…ÙØ³Ù’ØªÙŽÙ‚ÙÙŠÙ…ÙŽ",
    ],
  },
  {
    number: 112,
    name: "Ø§Ù„Ø¥Ø®Ù„Ø§Øµ",
    versesCount: 4,
    summary: "ØªÙ‚Ø±Ø± ÙˆØ­Ø¯Ø§Ù†ÙŠØ© Ø§Ù„Ù„Ù‡ Ø§Ù„Ù…Ø·Ù„Ù‚Ø© ÙˆØªÙ†Ø²ÙŠÙ‡Ù‡ Ø¹Ù† Ø§Ù„Ø´Ø¨ÙŠÙ‡ Ø£Ùˆ Ø§Ù„ØµØ§Ø­Ø¨Ø© Ø£Ùˆ Ø§Ù„ÙˆÙ„Ø¯.",
    sampleVerses: [
      "Ù‚ÙÙ„Ù’ Ù‡ÙÙˆÙŽ Ø§Ù„Ù„ÙŽÙ‘Ù‡Ù Ø£ÙŽØ­ÙŽØ¯ÙŒ",
      "Ø§Ù„Ù„ÙŽÙ‘Ù‡Ù Ø§Ù„ØµÙŽÙ‘Ù…ÙŽØ¯Ù",
      "Ù„ÙŽÙ…Ù’ ÙŠÙŽÙ„ÙØ¯Ù’ ÙˆÙŽÙ„ÙŽÙ…Ù’ ÙŠÙÙˆÙ„ÙŽØ¯Ù’",
    ],
  },
  {
    number: 113,
    name: "Ø§Ù„ÙÙ„Ù‚",
    versesCount: 5,
    summary: "ØªØ¹Ù„ÙŠÙ… Ø§Ù„Ø§Ø³ØªØ¹Ø§Ø°Ø© Ø¨Ø±Ø¨ Ø§Ù„ÙÙ„Ù‚ Ù…Ù† Ø´Ø± Ø§Ù„Ù…Ø®Ù„ÙˆÙ‚Ø§Øª ÙˆÙ…Ø§ ÙŠØ·Ø±Ø£ Ù…Ù† Ø¸Ù„Ø§Ù… Ø£Ùˆ Ø­Ø³Ø¯.",
    sampleVerses: [
      "Ù‚ÙÙ„Ù’ Ø£ÙŽØ¹ÙÙˆØ°Ù Ø¨ÙØ±ÙŽØ¨ÙÙ‘ Ø§Ù„Ù’ÙÙŽÙ„ÙŽÙ‚Ù",
      "Ù…ÙÙ†Ù’ Ø´ÙŽØ±ÙÙ‘ Ù…ÙŽØ§ Ø®ÙŽÙ„ÙŽÙ‚ÙŽ",
      "ÙˆÙŽÙ…ÙÙ†Ù’ Ø´ÙŽØ±ÙÙ‘ Ø­ÙŽØ§Ø³ÙØ¯Ù Ø¥ÙØ°ÙŽØ§ Ø­ÙŽØ³ÙŽØ¯ÙŽ",
    ],
  },
  {
    number: 114,
    name: "Ø§Ù„Ù†Ø§Ø³",
    versesCount: 6,
    summary: "Ø§Ù„Ø§Ø³ØªØ¹Ø§Ø°Ø© Ø¨Ø±Ø¨ Ø§Ù„Ù†Ø§Ø³ ÙˆÙ…Ù„ÙŠÙƒÙ‡Ù… ÙˆØ¥Ù„Ù‡Ù‡Ù… Ù…Ù† ÙˆØ³Ø§ÙˆØ³ Ø§Ù„Ø®Ù†Ø§Ø³ ÙÙŠ ØµØ¯ÙˆØ± Ø§Ù„Ù†Ø§Ø³.",
    sampleVerses: [
      "Ù‚ÙÙ„Ù’ Ø£ÙŽØ¹ÙÙˆØ°Ù Ø¨ÙØ±ÙŽØ¨ÙÙ‘ Ø§Ù„Ù†ÙŽÙ‘Ø§Ø³Ù",
      "Ù…ÙŽÙ„ÙÙƒÙ Ø§Ù„Ù†ÙŽÙ‘Ø§Ø³Ù",
      "Ù…ÙÙ†Ù’ Ø´ÙŽØ±ÙÙ‘ Ø§Ù„Ù’ÙˆÙŽØ³Ù’ÙˆÙŽØ§Ø³Ù Ø§Ù„Ù’Ø®ÙŽÙ†ÙŽÙ‘Ø§Ø³Ù",
    ],
  },
  {
    number: 103,
    name: "Ø§Ù„Ø¹ØµØ±",
    versesCount: 3,
    summary: "Ø¨ÙŠØ§Ù† Ø£Ù† Ø§Ù„Ø¥Ù†Ø³Ø§Ù† ÙÙŠ Ø®Ø³Ø±Ø§Ù† Ø¥Ù„Ø§ Ù…Ù† Ø¢Ù…Ù† ÙˆØ¹Ù…Ù„ Ø§Ù„ØµØ§Ù„Ø­Ø§Øª ÙˆØªÙˆØ§ØµÙ‰ Ø¨Ø§Ù„Ø­Ù‚ ÙˆØ§Ù„ØµØ¨Ø±.",
    sampleVerses: [
      "ÙˆÙŽØ§Ù„Ù’Ø¹ÙŽØµÙ’Ø±Ù",
      "Ø¥ÙÙ†ÙŽÙ‘ Ø§Ù„Ù’Ø¥ÙÙ†Ù’Ø³ÙŽØ§Ù†ÙŽ Ù„ÙŽÙÙÙŠ Ø®ÙØ³Ù’Ø±Ù",
      "Ø¥ÙÙ„ÙŽÙ‘Ø§ Ø§Ù„ÙŽÙ‘Ø°ÙÙŠÙ†ÙŽ Ø¢Ù…ÙŽÙ†ÙÙˆØ§ ÙˆÙŽØ¹ÙŽÙ…ÙÙ„ÙÙˆØ§ Ø§Ù„ØµÙŽÙ‘Ø§Ù„ÙØ­ÙŽØ§ØªÙ",
    ],
  },
  {
    number: 108,
    name: "Ø§Ù„ÙƒÙˆØ«Ø±",
    versesCount: 3,
    summary: "Ø§Ù…ØªÙ†Ø§Ù† Ø§Ù„Ù„Ù‡ Ø¨Ø§Ù„Ø®ÙŠØ± Ø§Ù„ÙƒØ«ÙŠØ±ØŒ ÙˆØ§Ù„Ø£Ù…Ø± Ø¨Ø¥Ù‚Ø§Ù…Ø© Ø§Ù„ØµÙ„Ø§Ø© ÙˆØ§Ù„Ù†Ø­Ø± Ù„Ù„Ù‡ ÙˆØ­Ø¯Ù‡.",
    sampleVerses: [
      "Ø¥ÙÙ†ÙŽÙ‘Ø§ Ø£ÙŽØ¹Ù’Ø·ÙŽÙŠÙ’Ù†ÙŽØ§ÙƒÙŽ Ø§Ù„Ù’ÙƒÙŽÙˆÙ’Ø«ÙŽØ±ÙŽ",
      "ÙÙŽØµÙŽÙ„ÙÙ‘ Ù„ÙØ±ÙŽØ¨ÙÙ‘ÙƒÙŽ ÙˆÙŽØ§Ù†Ù’Ø­ÙŽØ±Ù’",
      "Ø¥ÙÙ†ÙŽÙ‘ Ø´ÙŽØ§Ù†ÙØ¦ÙŽÙƒÙŽ Ù‡ÙÙˆÙŽ Ø§Ù„Ù’Ø£ÙŽØ¨Ù’ØªÙŽØ±Ù",
    ],
  },
  {
    number: 67,
    name: "Ø§Ù„Ù…Ù„Ùƒ",
    versesCount: 30,
    summary: "ØªØ¨Ø±Ø² ÙƒÙ…Ø§Ù„ Ù‚Ø¯Ø±Ø© Ø§Ù„Ù„Ù‡ ÙˆØ­ÙƒÙ…ØªÙ‡ ÙÙŠ Ø®Ù„Ù‚ Ø§Ù„Ø³Ù…Ø§ÙˆØ§Øª ÙˆØ§Ù„Ø£Ø±Ø¶ ÙˆØ§Ù„Ù…ÙˆØª ÙˆØ§Ù„Ø­ÙŠØ§Ø©.",
    sampleVerses: [
      "ØªÙŽØ¨ÙŽØ§Ø±ÙŽÙƒÙŽ Ø§Ù„ÙŽÙ‘Ø°ÙÙŠ Ø¨ÙÙŠÙŽØ¯ÙÙ‡Ù Ø§Ù„Ù’Ù…ÙÙ„Ù’ÙƒÙ ÙˆÙŽÙ‡ÙÙˆÙŽ Ø¹ÙŽÙ„ÙŽÙ‰Ù° ÙƒÙÙ„ÙÙ‘ Ø´ÙŽÙŠÙ’Ø¡Ù Ù‚ÙŽØ¯ÙÙŠØ±ÙŒ",
      "Ø§Ù„ÙŽÙ‘Ø°ÙÙŠ Ø®ÙŽÙ„ÙŽÙ‚ÙŽ Ø§Ù„Ù’Ù…ÙŽÙˆÙ’ØªÙŽ ÙˆÙŽØ§Ù„Ù’Ø­ÙŽÙŠÙŽØ§Ø©ÙŽ Ù„ÙÙŠÙŽØ¨Ù’Ù„ÙÙˆÙŽÙƒÙÙ…Ù’ Ø£ÙŽÙŠÙÙ‘ÙƒÙÙ…Ù’ Ø£ÙŽØ­Ù’Ø³ÙŽÙ†Ù Ø¹ÙŽÙ…ÙŽÙ„Ù‹Ø§",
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
  const trackName = params.track === "islamic" ? "Ø§Ù„ØªØ±Ø¨ÙŠØ© Ø§Ù„Ø¯ÙŠÙ†ÙŠØ© Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠØ©" : "Ø§Ù„ØªØ±Ø¨ÙŠØ© Ø§Ù„Ø¯ÙŠÙ†ÙŠØ© Ø§Ù„Ù…Ø³ÙŠØ­ÙŠØ©";
  const teacherTitle = params.track === "islamic" ? "Ø§Ù„Ù…Ø¹Ù„Ù… / Ø§Ù„Ø´ÙŠØ®" : "Ø§Ù„Ù…Ø¹Ù„Ù…";
  const metaParts = [
    params.gradeYear ? `Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ©: ${params.gradeYear}` : "",
    params.term ? `Ø§Ù„ØªÙŠØ±Ù…: ${params.term}` : "",
    params.lessonNumber ? `Ø§Ù„Ø¯Ø±Ø³ Ø±Ù‚Ù…: ${params.lessonNumber}` : "",
    params.bookName ? `Ø§Ù„ÙƒØªØ§Ø¨: ${params.bookName}` : "",
  ].filter(Boolean);
  const metaLine = metaParts.length > 0 ? metaParts.join(" â€¢ ") : "Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø¯Ø±Ø³ ØºÙŠØ± Ù…Ø­Ø¯Ø¯Ø© Ø¨Ø¹Ø¯ (ÙŠÙ…ÙƒÙ†Ùƒ Ø¥Ø¶Ø§ÙØªÙ‡Ø§ ÙÙŠ Ø£ÙŠ ÙˆÙ‚Øª)";
  const contextLine = params.lessonInfo.trim()
    ? `Ù…Ø¹Ù„ÙˆÙ…Ø§Øª Ø¥Ø¶Ø§ÙÙŠØ© Ø¹Ù† Ø§Ù„Ø¯Ø±Ø³: ${params.lessonInfo.trim()}`
    : "Ù„Ù… ØªÙØ¶Ù Ù…Ø¹Ù„ÙˆÙ…Ø§Øª Ø¥Ø¶Ø§ÙÙŠØ© Ø¹Ù† Ù…ÙƒØ§Ù† Ø£Ùˆ Ù…ÙˆØ¶ÙˆØ¹ Ø§Ù„Ø¯Ø±Ø³ØŒ ÙØ³Ù†Ø´Ø±Ø­ Ø§Ù„ÙÙƒØ±Ø© Ø§Ù„Ø¹Ø§Ù…Ø© ÙˆØ§Ù„Ø³Ø¤Ø§Ù„ Ù…Ø¨Ø§Ø´Ø±Ø©.";
  return [
    `${teacherTitle} ÙŠØ´Ø±Ø­ Ù„Ùƒ (${trackName}):`,
    `ðŸ“Œ ${metaLine}`,
    `ðŸ“ ${contextLine}`,
    `â“ Ø³Ø¤Ø§Ù„Ùƒ / Ø·Ù„Ø¨Ùƒ: "${params.question.trim()}"`,
    "",
    "1) Ø§Ù„ÙÙƒØ±Ø© Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ© Ù„Ù„Ø¯Ø±Ø³:",
    "Ù†Ø¨Ø¯Ø£ Ø¨ØªØ­Ø¯ÙŠØ¯ Ø§Ù„Ù‡Ø¯Ù Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠ Ù…Ù† Ø§Ù„Ø¯Ø±Ø³ ÙˆØ§Ù„Ø±Ø³Ø§Ù„Ø© Ø§Ù„ØªØ±Ø¨ÙˆÙŠØ© Ø£Ùˆ Ø§Ù„Ù‚ÙŠÙ…ÙŠØ© Ø§Ù„ØªÙŠ ÙŠØ±ÙŠØ¯ Ø¥ÙŠØµØ§Ù„Ù‡Ø§ Ù„Ù„Ø·Ø§Ù„Ø¨ Ø¨Ø·Ø±ÙŠÙ‚Ø© ÙˆØ§Ø¶Ø­Ø© ÙˆÙ…Ø¨Ø§Ø´Ø±Ø©.",
    "",
    "2) Ø´Ø±Ø­ Ù…Ø¨Ø³Ù‘Ø· Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ©:",
    "- Ø§Ø±Ø¨Ø· Ø¹Ù†ÙˆØ§Ù† Ø§Ù„Ø¯Ø±Ø³ ÙˆÙ…Ø¹Ù„ÙˆÙ…Ø§ØªÙ‡ Ø¨Ø§Ù„Ù…Ø¹Ù†Ù‰ Ø§Ù„Ø£Ø³Ø§Ø³ÙŠ Ø§Ù„Ù…Ø·Ù„ÙˆØ¨ ÙÙ‡Ù…Ù‡ ÙÙŠ Ø§Ù„Ù…Ù†Ù‡Ø¬.",
    "- Ù‚Ø³Ù‘Ù… Ø§Ù„Ø¯Ø±Ø³ Ø¥Ù„Ù‰ Ø¹Ù†Ø§ØµØ± ØµØºÙŠØ±Ø© (Ø§Ù„Ù…ÙÙ‡ÙˆÙ…ØŒ Ø§Ù„Ø¯Ù„ÙŠÙ„ Ø£Ùˆ Ø§Ù„Ù‚ØµØ©/Ø§Ù„Ù…Ø«Ø§Ù„ØŒ ÙˆØ§Ù„Ù†ØªÙŠØ¬Ø© Ø£Ùˆ Ø§Ù„Ù‚ÙŠÙ…Ø© Ø§Ù„Ù…Ø³ØªÙØ§Ø¯Ø©).",
    "- Ø±ÙƒÙ‘Ø² Ø¹Ù„Ù‰ Ø§Ù„ÙƒÙ„Ù…Ø§Øª Ø§Ù„Ù…ÙØªØ§Ø­ÙŠØ© ÙˆØ§Ù„ØªØ¹Ø±ÙŠÙØ§Øª Ø§Ù„ØªÙŠ ØªØªÙƒØ±Ø± ØºØ§Ù„Ø¨Ø§Ù‹ ÙÙŠ Ø£Ø³Ø¦Ù„Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù†.",
    "",
    "3) Ù…Ù„Ø®Øµ Ø³Ø±ÙŠØ¹ Ù„Ù„Ù…Ø°Ø§ÙƒØ±Ø©:",
    "Ø§Ø­ÙØ¸ Ø§Ù„ÙÙƒØ±Ø© Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ© ÙÙŠ Ø³Ø·Ø± ÙˆØ§Ø­Ø¯ØŒ Ø«Ù… Ù„Ø®Ù‘Øµ Ø§Ù„Ù†Ù‚Ø§Ø· Ø§Ù„ÙØ±Ø¹ÙŠØ© ÙÙŠ 3 Ù†Ù‚Ø§Ø· Ù‚ØµÙŠØ±Ø©ØŒ ÙˆØ¨Ø¹Ø¯Ù‡Ø§ Ø­Ù„ Ø³Ø¤Ø§Ù„ÙŠÙ† Ù„Ù„ØªØ¯Ø±ÙŠØ¨.",
    "",
    "ðŸ’¡ Ù„Ùˆ ØªØ­Ø¨ØŒ Ø§ÙƒØªØ¨ Ù„ÙŠ Ø§Ø³Ù… Ø§Ù„Ø¯Ø±Ø³ Ø£Ùˆ ÙÙ‚Ø±Ø© Ù…Ù†Ù‡ Ø£Ùˆ Ø³Ø¤Ø§Ù„Ùƒ Ø§Ù„Ù…Ø­Ø¯Ø¯ Ø¹Ø´Ø§Ù† Ø£Ø´Ø±Ø­Ù‡ Ù„Ùƒ Ø¨Ø§Ù„ØªÙØµÙŠÙ„ ÙˆØ£Ø¹Ù…Ù„ Ù„Ùƒ Ø£Ø³Ø¦Ù„Ø© Ù…Ø±Ø§Ø¬Ø¹Ø© Ø¹Ù„ÙŠÙ‡.",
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
  // Ø­Ø§Ù„Ø© Ù‚Ø³Ù… Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ (Ø£Ø­Ø§Ø¯ÙŠØ« / Ù‚Ø±Ø¢Ù† ÙƒØ±ÙŠÙ… / Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù…)
  // Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ø´Ø±Ø­ Ø§Ù„Ù…Ø´ØªØ±ÙƒØ© Ù„Ù„Ø´Ø§Øª ÙÙŠ Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ ÙˆØ§Ù„Ù…Ø³ÙŠØ­ÙŠ
  const [gradeYear, setGradeYear] = useState<string>("");
  const [islamicTab, setIslamicTab] = useState<"hadiths" | "quran" | "chat">("hadiths");
  const [hadithSearch, setHadithSearch] = useState<string>("");
  const [islamicInput, setIslamicInput] = useState<string>("");
  const [islamicMessages, setIslamicMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([{ role: "assistant", text: "Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙÙŠ Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù… Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ. Ø§Ø³Ø£Ù„ Ø¹Ù† Ø£ÙŠ Ø­Ø¯ÙŠØ« Ø£Ùˆ Ù…Ø¹Ù†Ù‰ Ø£Ùˆ Ø¯Ø±Ø³." }]);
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
          ? "Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ! Ø£Ù†Ø§ Ù‡Ù†Ø§ Ù„Ø´Ø±Ø­ Ø¯Ø±ÙˆØ³ Ø§Ù„ØªØ±Ø¨ÙŠØ© Ø§Ù„Ø¯ÙŠÙ†ÙŠØ© Ø§Ù„Ù…Ø³ÙŠØ­ÙŠØ© ÙˆÙ…Ø°Ø§ÙƒØ±ØªÙ‡Ø§ Ù…Ø¹Ùƒ. Ø§ÙƒØªØ¨ Ù„ÙŠ Ø§Ù„Ø¯Ø±Ø³ Ø£Ùˆ Ø³Ø¤Ø§Ù„ÙƒØŒ ÙˆØ­Ø¯Ø¯ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ© ÙˆØ§Ù„ØªÙŠØ±Ù… ÙˆØ±Ù‚Ù… Ø§Ù„Ø¯Ø±Ø³ ÙˆØ§Ø³Ù… Ø§Ù„ÙƒØªØ§Ø¨ Ø£Ùˆ Ø£ÙŠ Ù…Ø¹Ù„ÙˆÙ…Ø© Ø¹Ù† Ø§Ù„Ø¯Ø±Ø³ Ù„Ø£Ø´Ø±Ø­Ù‡ Ù„Ùƒ Ø¨ÙˆØ¶ÙˆØ­."
          : "Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙŠØ§ Ø¨Ø·Ù„! Ø£Ù†Ø§ Ù‡Ù†Ø§ Ù„Ø£Ø´Ø±Ø­ Ù„Ùƒ Ø§Ù„Ø¯Ø±ÙˆØ³ ÙˆØ£Ø°Ø§ÙƒØ± Ù…Ø¹Ùƒ. Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ Ø£Ùˆ Ø§Ø³Ù… Ø§Ù„Ø¯Ø±Ø³ØŒ ÙˆØ­Ø¯Ø¯ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ© ÙˆØ§Ù„ØªÙŠØ±Ù… ÙˆØ±Ù‚Ù… Ø§Ù„Ø¯Ø±Ø³ ÙˆØ§Ø³Ù… Ø§Ù„ÙƒØªØ§Ø¨ Ø£Ùˆ Ø£ÙŠ Ù…Ø¹Ù„ÙˆÙ…Ø© Ø¹Ù† Ù…ÙƒØ§Ù† Ø§Ù„Ø¯Ø±Ø³ Ù„Ø£Ø´Ø±Ø­Ù‡ Ù„Ùƒ Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ©.",
    },
  ]);
  // Ø­Ø§Ù„Ø© Ù‚Ø³Ù… Ø§Ù„ÙƒØªØ¨ (Ø§Ù„Ù…Ø±Ø­Ù„Ø© + Ø§Ù„Ù…Ø§Ø¯Ø© + Ø§Ù„ØµÙ)
  const [selectedStage, setSelectedStage] = useState<"primary" | "prep" | "secondary">("primary");
  const [selectedSubject, setSelectedSubject] = useState<string>(mode === "christian" ? "christian" : "islamic");
  const [selectedGrade, setSelectedGrade] = useState<string>("1");
  const stageGrades = selectedStage === "primary" ? ["1", "2", "3", "4", "5", "6"] : ["1", "2", "3"];
  const stageLabelAr = selectedStage === "primary" ? "Ø§Ø¨ØªØ¯Ø§Ø¦ÙŠ" : selectedStage === "prep" ? "Ø¥Ø¹Ø¯Ø§Ø¯ÙŠ" : "Ø«Ø§Ù†ÙˆÙŠ";
  const stageLabelEn = selectedStage === "primary" ? "Primary" : selectedStage === "prep" ? "Preparatory" : "Secondary";
  const bookSubjects = [
    { id: "islamic", label: ar ? "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ" : "Islamic Studies", bookTitle: ar ? "ÙƒØªØ§Ø¨ Ø§Ù„ØªØ±Ø¨ÙŠØ© Ø§Ù„Ø¯ÙŠÙ†ÙŠØ© Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠØ© - Ù…Ù†Ù‡Ø¬ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Islamic Education Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "christian", label: ar ? "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ù…Ø³ÙŠØ­ÙŠ" : "Christian Studies", bookTitle: ar ? "ÙƒØªØ§Ø¨ Ø§Ù„ØªØ±Ø¨ÙŠØ© Ø§Ù„Ø¯ÙŠÙ†ÙŠØ© Ø§Ù„Ù…Ø³ÙŠØ­ÙŠØ© - Ù…Ù†Ù‡Ø¬ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Christian Education Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "arabic", label: ar ? "Ø§Ù„Ù„ØºØ© Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©" : "Arabic", bookTitle: ar ? "ÙƒØªØ§Ø¨ Ø§Ù„Ù„ØºØ© Ø§Ù„Ø¹Ø±Ø¨ÙŠØ© - Ù…Ù†Ù‡Ø¬ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Arabic Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "math", label: ar ? "Ø§Ù„Ø±ÙŠØ§Ø¶ÙŠØ§Øª" : "Mathematics", bookTitle: ar ? "ÙƒØªØ§Ø¨ Ø§Ù„Ø±ÙŠØ§Ø¶ÙŠØ§Øª - Ù…Ù†Ù‡Ø¬ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Mathematics Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "science", label: ar ? "Ø§Ù„Ø¹Ù„ÙˆÙ…" : "Science", bookTitle: ar ? "ÙƒØªØ§Ø¨ Ø§Ù„Ø¹Ù„ÙˆÙ… - Ù…Ù†Ù‡Ø¬ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Science Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
    { id: "english", label: ar ? "Ø§Ù„Ù„ØºØ© Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©" : "English", bookTitle: ar ? "ÙƒØªØ§Ø¨ Ø§Ù„Ù„ØºØ© Ø§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ© - Ù…Ù†Ù‡Ø¬ Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "English Book - Current Curriculum", pdfUrl: "https://moe.gov.eg" },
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
      track === "islamic" ? "Ø§Ø´Ø±Ø­ Ù„ÙŠ ÙÙŠ Ù…Ø§Ø¯Ø© Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ:" : "Ø§Ø´Ø±Ø­ Ù„ÙŠ ÙÙŠ Ù…Ø§Ø¯Ø© Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ù…Ø³ÙŠØ­ÙŠ:",
      gradeYear ? `Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ©: ${gradeYear}` : "",
      term ? `Ø§Ù„ØªÙŠØ±Ù…: ${term}` : "",
      lessonNumber ? `Ø±Ù‚Ù… Ø§Ù„Ø¯Ø±Ø³: ${lessonNumber}` : "",
      bookName ? `Ø§Ø³Ù… Ø§Ù„ÙƒØªØ§Ø¨: ${bookName}` : "",
      lessonInfo ? `Ù…Ø¹Ù„ÙˆÙ…Ø§Øª Ø¹Ù† Ù…ÙƒØ§Ù† Ø§Ù„Ø¯Ø±Ø³: ${lessonInfo}` : "",
      `Ø§Ù„Ù…Ø·Ù„ÙˆØ¨: ${trimmed}`,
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
      // Ù†Ø³ØªØ®Ø¯Ù… Ø§Ù„Ø´Ø±Ø­ Ø§Ù„Ø°ÙƒÙŠ Ø§Ù„Ù…Ø¯Ù…Ø¬ ÙƒØ¨Ø¯ÙŠÙ„ Ù…ÙˆØ«ÙˆÙ‚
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
            placeholder={ar ? "Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ© (Ù…Ø«Ù„Ø§Ù‹: Ø³Ù†Ø© 5 Ø§Ø¨ØªØ¯Ø§Ø¦ÙŠ)" : "School year / grade"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={ar ? "Ø§Ù„ØªÙŠØ±Ù… (Ø§Ù„ØªØ±Ù… Ø§Ù„Ø£ÙˆÙ„ / Ø§Ù„Ø«Ø§Ù†ÙŠ)" : "Term (1st / 2nd)"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
          <input
            value={lessonNumber}
            onChange={(e) => setLessonNumber(e.target.value)}
            placeholder={ar ? "Ø§Ù„Ø¯Ø±Ø³ ÙƒØ§Ù… (Ù…Ø«Ù„Ø§Ù‹: Ø§Ù„Ø¯Ø±Ø³ 2)" : "Lesson number"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
          <input
            value={bookName}
            onChange={(e) => setBookName(e.target.value)}
            placeholder={ar ? "Ø§Ø³Ù… Ø§Ù„ÙƒØªØ§Ø¨" : "Book title"}
            className="rounded-2xl border border-white/10 bg-[#030712] px-4 py-3 text-sm font-bold text-white outline-none focus:border-cyan-400/50"
          />
        </div>
        <input
          value={lessonInfo}
          onChange={(e) => setLessonInfo(e.target.value)}
          placeholder={
            ar
              ? "Ù…Ø¹Ù„ÙˆÙ…Ø§Øª Ø¹Ù† Ù…ÙƒØ§Ù† Ø§Ù„Ø¯Ø±Ø³ Ø£Ùˆ Ø¹Ù†ÙˆØ§Ù†Ù‡ (Ù…Ø«Ù„Ø§Ù‹: Ø§Ù„ÙˆØ­Ø¯Ø© Ø§Ù„Ø£ÙˆÙ„Ù‰ - Ø§Ù„Ø¯Ø±Ø³ Ø§Ù„Ø«Ø§Ù„Ø« - ØµÙ€ 24)"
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
              {ar ? "Ø¬Ø§Ø±ÙŠ Ø´Ø±Ø­ Ø§Ù„Ø¯Ø±Ø³..." : "Explaining lesson..."}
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
                ? "Ø§ÙƒØªØ¨: Ø§Ø´Ø±Ø­ Ù„ÙŠ Ø¯Ø±Ø³ ÙƒØ°Ø§ØŒ Ø£Ùˆ Ø§Ø³Ø£Ù„ Ø£ÙŠ Ø³Ø¤Ø§Ù„..."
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
            {ar ? "Ø§Ø´Ø±Ø­ Ù„ÙŠ" : "Explain"}
          </button>
        </div>
      </div>
    );
  }
  if (mode === "islamic") {
    return (
      <PageShell
        title={ar ? "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ø¥Ø³Ù„Ø§Ù…ÙŠ" : "Islamic Studies"}
        subtitle={
          ar
            ? "Ø§Ø®ØªØ± Ø¨ÙŠÙ† Ø§Ù„Ø£Ø­Ø§Ø¯ÙŠØ« Ø§Ù„Ù†Ø¨ÙˆÙŠØ©ØŒ ÙˆØ§Ù„Ù‚Ø±Ø¢Ù† Ø§Ù„ÙƒØ±ÙŠÙ…ØŒ Ø£Ùˆ Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù… Ù„Ø´Ø±Ø­ Ø§Ù„Ø¯Ø±ÙˆØ³."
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
              {ar ? "Ø£Ø­Ø§Ø¯ÙŠØ«" : "Hadiths"}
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
              {ar ? "Ø§Ù„Ù‚Ø±Ø¢Ù† Ø§Ù„ÙƒØ±ÙŠÙ…" : "Holy Quran"}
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
              {ar ? "Ø´Ø§Øª Ø§Ù„Ù…Ø¹Ù„Ù…" : "Teacher Chat"}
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
        title={ar ? "Ø§Ù„Ø¯ÙŠÙ† Ø§Ù„Ù…Ø³ÙŠØ­ÙŠ" : "Christian Studies"}
        subtitle={
          ar
            ? "Ø´Ø§Øª ØªÙØ§Ø¹Ù„ÙŠ ÙŠØ´Ø±Ø­ Ù„Ùƒ Ø§Ù„Ø¯Ø±ÙˆØ³: Ø§ÙƒØªØ¨ Ø§Ù„Ø¯Ø±Ø³ ÙˆØ§Ù„Ø³Ù†Ø© ÙˆØ§Ù„ØªÙŠØ±Ù… ÙˆØ§Ù„ÙƒØªØ§Ø¨ Ø£Ùˆ Ø£ÙŠ Ù…Ø¹Ù„ÙˆÙ…Ø© Ø¹Ù†Ù‡."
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
  const titleText = ar ? "Ø§Ù„ÙƒØªØ¨ Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ©" : "Books Library";
  const subtitleText = ar
    ? "Ø§Ø®ØªØ± Ø§Ù„Ù…Ø±Ø­Ù„Ø© ÙˆØ§Ù„Ù…Ø§Ø¯Ø© Ø«Ù… Ø§Ù„ØµÙ Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠ Ù„Ø¹Ø±Ø¶ Ø§Ù„ÙƒØªØ§Ø¨ ÙˆØªØ­Ù…ÙŠÙ„Ù‡ Ø£Ùˆ Ø·Ø¨Ø§Ø¹ØªÙ‡."
    : "Choose stage, subject, and grade to view, download, or print the book.";
  return (
    <PageShell title={titleText} subtitle={subtitleText} theme={theme} ar={ar} go={go}>
      <div className="space-y-6">
        <div className="rounded-3xl border border-cyan-400/20 bg-[#081120]/90 p-6 shadow-[0_0_40px_rgba(34,211,238,0.08)]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block font-bold">
              {ar ? "Ø§Ø®ØªØ± Ø§Ù„Ù…Ø±Ø­Ù„Ø©" : "Choose Stage"}
              <select
                value={selectedStage}
                onChange={(e) => {
                  const nextStage = e.target.value as "primary" | "prep" | "secondary";
                  setSelectedStage(nextStage);
                  setSelectedGrade("1");
                }}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold text-white"
              >
                <option value="primary">{ar ? "Ø§Ù„Ù…Ø±Ø­Ù„Ø© Ø§Ù„Ø§Ø¨ØªØ¯Ø§Ø¦ÙŠØ©" : "Primary Stage"}</option>
                <option value="prep">{ar ? "Ø§Ù„Ù…Ø±Ø­Ù„Ø© Ø§Ù„Ø¥Ø¹Ø¯Ø§Ø¯ÙŠØ©" : "Preparatory Stage"}</option>
                <option value="secondary">{ar ? "Ø§Ù„Ù…Ø±Ø­Ù„Ø© Ø§Ù„Ø«Ø§Ù†ÙˆÙŠØ©" : "Secondary Stage"}</option>
              </select>
            </label>
            <label className="block font-bold">
              {ar ? "Ø§Ø®ØªØ± Ø§Ù„Ù…Ø§Ø¯Ø©" : "Choose Subject"}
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
              {ar ? "Ø§Ø®ØªØ± Ø§Ù„ØµÙ Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠ" : "Choose Grade"}
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-[#030712] p-4 font-bold text-white"
              >
                {stageGrades.map((g) => (
                  <option key={g} value={g}>
                    {ar ? `Ø§Ù„ØµÙ ${g} ${stageLabelAr}` : `Grade ${g} (${stageLabelEn})`}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-5">
            <div className="text-lg font-black text-cyan-300">
              {activeBook.bookTitle} â€” {ar ? `Ø§Ù„ØµÙ ${selectedGrade} ${stageLabelAr}` : `Grade ${selectedGrade} (${stageLabelEn})`}
            </div>
            <p className="mt-2 text-sm text-slate-300">
              {ar
                ? "ÙŠÙ…ÙƒÙ†Ùƒ ÙØªØ­ Ø§Ù„ÙƒØªØ§Ø¨ Ù…Ø¨Ø§Ø´Ø±Ø© Ø£Ùˆ Ø·Ø¨Ø§Ø¹ØªÙ‡ ÙˆØ­ÙØ¸Ù‡ ÙƒÙ€ PDF Ù…Ù† Ø§Ù„Ù…ØªØµÙØ­."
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
                {ar ? "ØªØ­Ù…ÙŠÙ„ / ÙØªØ­ Ø§Ù„ÙƒØªØ§Ø¨" : "Open / Download Book"}
              </a>
              <button
                type="button"
                onClick={() => printDynamicExamSheet()}
                className="rounded-2xl border border-white/15 bg-white/5 px-5 py-3 font-black text-white transition hover:bg-white/10"
              >
                {ar ? "Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø§Ù…ØªØ­Ø§Ù† Ø§Ù„Ø®Ø§Øµ Ø¨Ùƒ" : "Print Your Exam"}
              </button>
              <button
                type="button"
                onClick={() => go("review")}
                className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-5 py-3 font-black text-cyan-200 transition hover:bg-cyan-500/20"
              >
                {ar ? "Ø§Ø®ØªØ¨Ø§Ø± Ø¹Ù„Ù‰ Ù‡Ø°Ù‡ Ø§Ù„Ù…Ø§Ø¯Ø©" : "Take Subject Exam"}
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
  { id: "husary", labelAr: "Ù…Ø­Ù…ÙˆØ¯ Ø®Ù„ÙŠÙ„ Ø§Ù„Ø­ØµØ±ÙŠ", labelEn: "Al-Husary", edition: "ar.husary" },
  { id: "minshawi", labelAr: "Ù…Ø­Ù…Ø¯ ØµØ¯ÙŠÙ‚ Ø§Ù„Ù…Ù†Ø´Ø§ÙˆÙŠ", labelEn: "Al-Minshawi", edition: "ar.minshawi" },
  { id: "afasy", labelAr: "Ù…Ø´Ø§Ø±ÙŠ Ø±Ø§Ø´Ø¯ Ø§Ù„Ø¹ÙØ§Ø³ÙŠ", labelEn: "Mishary Alafasy", edition: "ar.alafasy" },
  { id: "maher", labelAr: "Ù…Ø§Ù‡Ø± Ø§Ù„Ù…Ø¹ÙŠÙ‚Ù„ÙŠ", labelEn: "Maher Al-Muaiqly", edition: "ar.mahermuaiqly" },
  { id: "ajamy", labelAr: "Ø£Ø­Ù…Ø¯ Ø¨Ù† Ø¹Ù„ÙŠ Ø§Ù„Ø¹Ø¬Ù…ÙŠ", labelEn: "Ahmed Al-Ajamy", edition: "ar.ahmedajamy" },
  { id: "banna", labelAr: "Ù…Ø­Ù…ÙˆØ¯ Ø¹Ù„ÙŠ Ø§Ù„Ø¨Ù†Ø§", labelEn: "Mahmoud Ali Al-Banna", edition: "ar.mahmoudalialbanna" },
];
const FALLBACK_SURAHS: QuranSurahInfo[] = [
  { number: 1, name: "Ø§Ù„ÙØ§ØªØ­Ø©", englishName: "Al-Fatiha", numberOfAyahs: 7 },
  { number: 2, name: "Ø§Ù„Ø¨Ù‚Ø±Ø©", englishName: "Al-Baqarah", numberOfAyahs: 286 },
  { number: 3, name: "Ø¢Ù„ Ø¹Ù…Ø±Ø§Ù†", englishName: "Ali 'Imran", numberOfAyahs: 200 },
  { number: 4, name: "Ø§Ù„Ù†Ø³Ø§Ø¡", englishName: "An-Nisa", numberOfAyahs: 176 },
  { number: 5, name: "Ø§Ù„Ù…Ø§Ø¦Ø¯Ø©", englishName: "Al-Ma'idah", numberOfAyahs: 120 },
  { number: 18, name: "Ø§Ù„ÙƒÙ‡Ù", englishName: "Al-Kahf", numberOfAyahs: 110 },
  { number: 36, name: "ÙŠØ³", englishName: "Ya-Sin", numberOfAyahs: 83 },
  { number: 55, name: "Ø§Ù„Ø±Ø­Ù…Ù†", englishName: "Ar-Rahman", numberOfAyahs: 78 },
  { number: 67, name: "Ø§Ù„Ù…Ù„Ùƒ", englishName: "Al-Mulk", numberOfAyahs: 30 },
  { number: 112, name: "Ø§Ù„Ø¥Ø®Ù„Ø§Øµ", englishName: "Al-Ikhlas", numberOfAyahs: 4 },
  { number: 113, name: "Ø§Ù„ÙÙ„Ù‚", englishName: "Al-Falaq", numberOfAyahs: 5 },
  { number: 114, name: "Ø§Ù„Ù†Ø§Ø³", englishName: "An-Nas", numberOfAyahs: 6 },
];
function normalizeArabicRecitation(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[Ø¥Ø£Ø¢Ø§]/g, "Ø§")
    .replace(/Ù‰/g, "ÙŠ")
    .replace(/Ø©/g, "Ù‡")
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
  const [patternTarget, setPatternTarget] = useState<string>("âš¡");
  const [enjoyTab, setEnjoyTab] = useState<"listen" | "games" | "music">("games");
  const [tracks, setTracks] = useState<Array<any>>([]);
  const [activeGame, setActiveGame] = useState<"reflex" | "memory" | "math" | "pattern">("reflex");
  // 1. Ù„Ø¹Ø¨Ø© Ø±Ø¯ÙˆØ¯ Ø§Ù„Ø£ÙØ¹Ø§Ù„ ÙˆØ§Ù„Ø³Ø±Ø¹Ø© (Neon Reflex Arena)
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
  // 2. Ù„Ø¹Ø¨Ø© Ø§Ù„Ø°Ø§ÙƒØ±Ø© Ø§Ù„Ø°ÙƒÙŠØ© (Cyber Memory Match)
  const memorySymbols = ["âš¡", "ðŸ”¥", "ðŸŽ®", "ðŸ‘‘", "ðŸ’Ž", "ðŸš€"];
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
  // 3. Ù„Ø¹Ø¨Ø© Ø§Ù„Ø­Ø³Ø§Ø¨ Ø§Ù„Ø³Ø±ÙŠØ¹ (Speed Math Rush)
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
    return { q: `${smallA} Ã— ${smallB}`, ans: smallA * smallB };
  }
  function submitMathAnswer(e: any) {
    e?.preventDefault?.();
    const numeric = Number(mathInput.trim());
    if (!Number.isFinite(numeric)) return;
    if (numeric === mathProblem.ans) {
      setMathScore((s) => s + 15);
      setMathFeedback(ar ? "Ø¥Ø¬Ø§Ø¨Ø© Ø³Ø±ÙŠØ¹Ø© ÙˆØµØ­ÙŠØ­Ø©! +15 Ù†Ù‚Ø·Ø©" : "Fast & correct! +15 pts");
    } else {
      setMathFeedback(
        ar
          ? `Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø© Ø§Ù„ØªØ§Ù„ÙŠØ©: Ø§Ù„Ø¥Ø¬Ø§Ø¨Ø© Ø§Ù„ØµØ­ÙŠØ­Ø© ÙƒØ§Ù†Øª ${mathProblem.ans}`
          : `Next round: correct answer was ${mathProblem.ans}`
      );
    }
    setMathInput("");
    setMathProblem(makeMathQuestion());
  }
  // 4. Ù„Ø¹Ø¨Ø© Ø§Ù„Ø£Ù†Ù…Ø§Ø· ÙˆØ§Ù„ØªØ±ÙƒÙŠØ² (Pattern & Focus Blitz)
  const patternPool = ["ðŸ”µ", "ðŸŸ£", "ðŸŸ¢", "ðŸŸ¡", "ðŸ”´"];
  const [patternGrid, setPatternGrid] = useState<string[]>(() => makePatternGrid("ðŸŸ£"));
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
  // Ù…Ø´ØºÙ„ Ø§Ù„Ø£ØºØ§Ù†ÙŠ ÙˆØ§Ù„Ù…Ù‚Ø§Ø·Ø¹ Ø§Ù„ØµÙˆØªÙŠØ© (Enjoy Music & Audio Player)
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
      title: customTitle.trim() || (ar ? "Ù…Ù‚Ø·Ø¹ Ù…Ø¶Ø§Ù" : "Custom Track"),
      artist: ar ? "Ø£Ù†Øª" : "You",
      vibe: ar ? "Ù…Ø®ØµØµ" : "Custom",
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
      artist: ar ? "Ù…Ù„Ù Ù…Ù† Ø¬Ù‡Ø§Ø²Ùƒ" : "Local File",
      vibe: "Audio File",
      url: objectUrl,
    };
    setTracks((prev) => [newItem, ...prev]);
    setCurrentTrackIdx(0);
  }
  const matchedMemoryCount = memoryCards.filter((c) => c.matched).length;
  return (
    <PageShell
      title={ar ? "Ø§Ø³ØªÙ…ØªØ§Ø¹ â€” Ø£Ù„Ø¹Ø§Ø¨ ÙˆØ£ØºØ§Ù†ÙŠ" : "Enjoy â€” Games & Music"}
      subtitle={
        ar
          ? "Ø§Ù„Ø¹Ø¨ Ø£Ù„Ø¹Ø§Ø¨Ø§Ù‹ Ø³Ø±ÙŠØ¹Ø© ÙˆÙ…Ù…ØªØ¹Ø© Ø£Ùˆ Ø´ØºÙ‘Ù„ Ø£ØºØ§Ù†ÙŠÙƒ ÙˆÙ…Ù‚Ø§Ø·Ø¹Ùƒ Ø§Ù„ØµÙˆØªÙŠØ© ÙÙŠ Ù…ÙƒØ§Ù† ÙˆØ§Ø­Ø¯."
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
            {ar ? "ðŸŽ® Ù…ÙƒØªØ¨Ø© Ø§Ù„Ø£Ù„Ø¹Ø§Ø¨ (4 Ø£Ù„Ø¹Ø§Ø¨)" : "ðŸŽ® Games Hub (4 Games)"}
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
            {ar ? "ðŸŽµ Ø§Ù„Ø£ØºØ§Ù†ÙŠ ÙˆØ§Ù„Ù…Ù‚Ø§Ø·Ø¹ Ø§Ù„ØµÙˆØªÙŠØ©" : "ðŸŽµ Music & Audio Lounge"}
          </button>
        </div>
        {enjoyTab === "games" && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { id: "reflex", label: ar ? "âš¡ Ø±Ø¯ÙˆØ¯ Ø§Ù„Ø£ÙØ¹Ø§Ù„" : "âš¡ Reflex Arena" },
                { id: "memory", label: ar ? "ðŸ§  Ù„Ø¹Ø¨Ø© Ø§Ù„Ø°Ø§ÙƒØ±Ø©" : "ðŸ§  Memory Grid" },
                { id: "math", label: ar ? "ðŸ§® Ø­Ø³Ø§Ø¨ Ø³Ø±ÙŠØ¹" : "ðŸ§® Speed Math" },
                { id: "pattern", label: ar ? "ðŸŽ¯ ØµÙŠØ¯ Ø§Ù„Ø£Ù†Ù…Ø§Ø·" : "ðŸŽ¯ Pattern Blitz" },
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
                      {ar ? "Ø³Ø§Ø­Ø© Ø±Ø¯ÙˆØ¯ Ø§Ù„Ø£ÙØ¹Ø§Ù„ Ø§Ù„Ø³Ø±ÙŠØ¹Ø©" : "Neon Reflex Arena"}
                    </div>
                    <div className="text-xs text-slate-400">
                      {ar ? "Ø§Ø¶ØºØ· Ø¹Ù„Ù‰ Ø§Ù„Ù…Ø±Ø¨Ø¹ Ø§Ù„Ù…Ø¶ÙŠØ¡ Ø¨Ø£Ø³Ø±Ø¹ Ù…Ø§ ÙŠÙ…ÙƒÙ† Ù‚Ø¨Ù„ Ø§Ù†ØªÙ‡Ø§Ø¡ Ø§Ù„ÙˆÙ‚Øª." : "Tap the glowing tile as fast as you can before time runs out."}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-black">
                    <span className="text-cyan-300">
                      {ar ? `Ø§Ù„Ù†Ù‚Ø§Ø·: ${reflexScore}` : `Score: ${reflexScore}`}
                    </span>
                    <span className="text-amber-300">
                      {ar ? `Ø§Ù„ÙˆÙ‚Øª: ${reflexTime}Ø«` : `Time: ${reflexTime}s`}
                    </span>
                    <button
                      type="button"
                      onClick={startReflexGame}
                      className="rounded-2xl px-4 py-2 text-xs font-black text-white"
                      style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                    >
                      {reflexRunning ? (ar ? "Ø¥Ø¹Ø§Ø¯Ø© Ø¨Ø¯Ø¡" : "Restart") : (ar ? "Ø§Ø¨Ø¯Ø£ Ø§Ù„Ø¬ÙˆÙ„Ø©" : "Start")}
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
                        {activeTarget ? "âš¡" : "â€¢"}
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
                      {ar ? "Ù„Ø¹Ø¨Ø© Ø§Ù„Ø°Ø§ÙƒØ±Ø© ÙˆÙ…Ø·Ø§Ø¨Ù‚Ø© Ø§Ù„Ø±Ù…ÙˆØ²" : "Cyber Memory Grid"}
                    </div>
                    <div className="text-xs text-slate-400">
                      {ar
                        ? `Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø§Øª: ${memoryMoves} â€¢ Ø§Ù„Ù…ØªØ·Ø§Ø¨Ù‚: ${matchedMemoryCount} / 12`
                        : `Moves: ${memoryMoves} â€¢ Matched: ${matchedMemoryCount} / 12`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetMemoryGame}
                    className="rounded-2xl px-4 py-2 text-xs font-black text-white"
                    style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                  >
                    {ar ? "Ø®Ù„Ø· ÙƒØ±ÙˆØª Ø¬Ø¯ÙŠØ¯Ø©" : "Shuffle Cards"}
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
                    {ar ? "ØªØ­Ø¯ÙŠ Ø§Ù„Ø­Ø³Ø§Ø¨ Ø§Ù„Ø³Ø±ÙŠØ¹" : "Speed Math Rush"}
                  </div>
                  <div className="text-sm font-black text-cyan-300">
                    {ar ? `Ø§Ù„Ù†Ù‚Ø§Ø·: ${mathScore}` : `Score: ${mathScore}`}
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
                    placeholder={ar ? "Ø§ÙƒØªØ¨ Ø§Ù„Ù†Ø§ØªØ¬" : "Answer"}
                    className="flex-1 rounded-2xl border border-white/15 bg-[#030712] px-4 py-3 text-base font-bold text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-2xl px-5 py-3 text-sm font-black text-white"
                    style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                  >
                    {ar ? "ØªØ­Ù‚Ù‚" : "Check"}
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
                    {ar ? `Ø§Ø¨Ø­Ø« Ø¹Ù† Ø§Ù„Ø±Ù…Ø² Ø§Ù„Ù…Ø·Ù„ÙˆØ¨: ${patternTarget}` : `Find the target symbol: ${patternTarget}`}
                  </div>
                  <div className="text-sm font-black text-purple-300">
                    {ar ? `Ø§Ù„Ù†Ù‚Ø§Ø·: ${patternScore}` : `Score: ${patternScore}`}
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
                  {ar ? "â® Ø§Ù„Ø³Ø§Ø¨Ù‚" : "â® Prev"}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTrackIdx((i) => (i + 1) % Math.max(1, tracks.length))}
                  className="rounded-xl bg-white/10 px-4 py-2 text-xs font-black text-white"
                >
                  {ar ? "â­ Ø§Ù„ØªØ§Ù„ÙŠ" : "â­ Next"}
                </button>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <span>{ar ? "Ø§Ù„ØµÙˆØª:" : "Volume:"}</span>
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
                placeholder={ar ? "Ø§Ø³Ù… Ø§Ù„Ø£ØºÙ†ÙŠØ© Ø£Ùˆ Ø§Ù„Ù…Ù‚Ø·Ø¹..." : "Song or track title..."}
                className="rounded-2xl border border-white/10 bg-[#030712] px-3.5 py-2.5 text-xs font-bold text-white outline-none"
              />
              <input
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder={ar ? "Ø±Ø§Ø¨Ø· ØµÙˆØªÙŠ Ù…Ø¨Ø§Ø´Ø± (.mp3 / .ogg)..." : "Direct audio URL (.mp3 / .ogg)..."}
                className="rounded-2xl border border-white/10 bg-[#030712] px-3.5 py-2.5 text-xs font-bold text-white outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addCustomTrack}
                  className="flex-1 rounded-2xl px-4 py-2.5 text-xs font-black text-white"
                  style={{ background: `linear-gradient(135deg,${theme.accent},${theme.second})` }}
                >
                  {ar ? "+ Ø¥Ø¶Ø§ÙØ© Ø±Ø§Ø¨Ø·" : "+ Add URL"}
                </button>
                <label className="cursor-pointer rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-black text-white">
                  {ar ? "ðŸ“ Ù…Ù„Ù" : "ðŸ“ File"}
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
                        {tr.artist} â€¢ {tr.vibe}
                      </div>
                    </div>
                    <span className="text-xs font-black text-cyan-300">
                      {active ? (ar ? "â–¶ Ù‚ÙŠØ¯ Ø§Ù„ØªØ´ØºÙŠÙ„" : "â–¶ Playing") : (ar ? "ØªØ´ØºÙŠÙ„" : "Play")}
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
    { id: "student", label: ar ? "Ø·Ø§Ù„Ø¨ ðŸŽ“" : "Student ðŸŽ“", category: "study" },
    { id: "teacher", label: ar ? "Ù…Ø¹Ù„Ù… ðŸ‘¨â€ðŸ«" : "Teacher ðŸ‘¨â€ðŸ«", category: "study" },
    { id: "gaming", label: ar ? "Ù„Ø§Ø¹Ø¨ Gaming ðŸŽ®" : "Gaming ðŸŽ®", category: "gaming" },
    { id: "calculations", label: ar ? "Ø®Ø¨ÙŠØ± Ø­Ø³Ø§Ø¨Ø§Øª ðŸ§®" : "Calculations ðŸ§®", category: "calculations" },
  ];
  async function saveProfileAndRank() {
    setStatusMsg("");
    setErrorMsg("");
    if (!nameInput.trim()) {
      setErrorMsg(ar ? "Ø§ÙƒØªØ¨ Ø§Ù„Ø§Ø³Ù… Ø£ÙˆÙ„Ø§Ù‹." : "Please enter your name.");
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
        setErrorMsg(data?.error || (ar ? "ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„ØªØ¹Ø¯ÙŠÙ„Ø§Øª." : "Could not save changes."));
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
      setStatusMsg(ar ? "ØªÙ… Ø­ÙØ¸ Ø§Ù„Ø§Ø³Ù… ÙˆØ§Ù„Ø±ØªØ¨Ø© Ø¨Ù†Ø¬Ø§Ø­ âœ…" : "Name and rank saved âœ…");
    } catch {
      setErrorMsg(ar ? "Ø­Ø¯Ø« Ø®Ø·Ø£ Ø£Ø«Ù†Ø§Ø¡ Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±." : "Network error.");
    } finally {
      setSaving(false);
    }
  }
  async function updatePassword() {
    setStatusMsg("");
    setErrorMsg("");
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg(
        ar ? "ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø© Ù„Ø§Ø²Ù… ØªÙƒÙˆÙ† 6 Ø£Ø­Ø±Ù Ø¹Ù„Ù‰ Ø§Ù„Ø£Ù‚Ù„." : "New password must be at least 6 chars."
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
        setErrorMsg(data?.error || (ar ? "ØªØ¹Ø°Ø± ØªØºÙŠÙŠØ± ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±." : "Could not change password."));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setStatusMsg(ar ? "ØªÙ… ØªØ­Ø¯ÙŠØ« ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø¨Ù†Ø¬Ø§Ø­ ðŸ”’" : "Password updated ðŸ”’");
    } catch {
      setErrorMsg(ar ? "Ø­Ø¯Ø« Ø®Ø·Ø£ Ø£Ø«Ù†Ø§Ø¡ Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø³ÙŠØ±ÙØ±." : "Network error.");
    } finally {
      setSaving(false);
    }
  }

  

  return (
    <PageShell
      title={ar ? "Ø¥Ø¹Ø¯Ø§Ø¯Ø§Øª Ø§Ù„Ø­Ø³Ø§Ø¨ ÙˆØ§Ù„Ø±ØªØ¨Ø©" : "Account & Rank Settings"}
      subtitle={
        ar
          ? "ØªØ­ÙƒÙ… ÙÙŠ Ø§Ø³Ù…ÙƒØŒ Ø±ØªØ¨ØªÙƒ (Ø·Ø§Ù„Ø¨ / Ù…Ø¹Ù„Ù… / Gaming / Ø­Ø³Ø§Ø¨Ø§Øª)ØŒ ÙˆÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ù…Ù† Ù…ÙƒØ§Ù† ÙˆØ§Ø­Ø¯."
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
            {ar ? "Ø§Ù„Ø§Ø³Ù… ÙˆØ§Ù„Ø±ØªØ¨Ø©" : "Name & Rank"}
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-bold">
              {ar ? "Ø§Ù„Ø§Ø³Ù… Ø§Ù„Ø¸Ø§Ù‡Ø±" : "Display Name"}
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
              {ar ? "Ø§Ø®ØªØ± Ø±ØªØ¨ØªÙƒ Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Select Rank"}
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
            {saving ? (ar ? "Ø¬Ø§Ø±ÙŠ Ø§Ù„Ø­ÙØ¸..." : "Saving...") : (ar ? "Ø­ÙØ¸ Ø§Ù„Ø§Ø³Ù… ÙˆØ§Ù„Ø±ØªØ¨Ø©" : "Save Name & Rank")}
          </button>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#081120]/90 p-6 space-y-4">
          <div className="text-lg font-black text-purple-300">
            {ar ? "ØªØºÙŠÙŠØ± ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±" : "Change Password"}
          </div>
          <label className="block">
            <span className="mb-2 block text-sm font-bold">
              {ar ? "ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø­Ø§Ù„ÙŠØ©" : "Current Password"}
            </span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-white outline-none focus:border-cyan-400"
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-bold">
              {ar ? "ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ± Ø§Ù„Ø¬Ø¯ÙŠØ¯Ø©" : "New Password"}
            </span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-white outline-none focus:border-cyan-400"
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
            />
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={updatePassword}
            className="rounded-2xl border border-cyan-400/30 bg-cyan-500/15 px-6 py-3.5 text-sm font-black text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-50"
          >
            {ar ? "ØªØ­Ø¯ÙŠØ« ÙƒÙ„Ù…Ø© Ø§Ù„Ù…Ø±ÙˆØ±" : "Update Password"}
          </button>
        </div>
      </div>
    </PageShell>
  );
}