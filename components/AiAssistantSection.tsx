"use client";

import React, { useState } from "react";

interface AiAssistantSectionProps {
  isArabic?: boolean;
  onBackHome: () => void;
  onOpenExplanation?: () => void;
}

type ChatMsg = {
  role: "user" | "assistant";
  text: string;
};

export default function AiAssistantSection({
  isArabic = true,
  onBackHome,
  onOpenExplanation,
}: AiAssistantSectionProps) {
  const initialMsg: ChatMsg = {
    role: "assistant",
    text: isArabic
      ? "أهلاً بك في قسم الذكاء الاصطناعي لمفتاح. اكتب سؤالك أو اطلب شرح درس، فكرة، أو مساعدة في الكود والمذاكرة."
      : "Welcome to Miftah AI Studio. Ask a question or request a lesson explanation, idea, or coding help.",
  };

  const [input, setInput] = useState<string>("");
  const [messages, setMessages] = useState<ChatMsg[]>([initialMsg]);

  const sendPrompt = (presetText?: string) => {
    const prompt = (typeof presetText === "string" ? presetText : input).trim();
    if (!prompt) return;

    const reply = isArabic
      ? `تمام! بخصوص «${prompt}»:
1) الفكرة الأساسية: ركّز على الخطوة العملية الأولى وابدأ بتنفيذها مباشرة.
2) تطبيق سريع: قسّم المهمة لأجزاء صغيرة وواضحة وجرّب كل جزء خطوة بخطوة.
3) لو حابب تفاصيل أكثر أو كود أو شرح مبسّط، اكتبلي نقطة محددة نكمّل فيها.`
      : `Got it! Regarding "${prompt}":
1) Core takeaway: start with the clearest actionable first step.
2) Quick breakdown: split the task into small steps and verify each one.
3) Ask for code, deeper explanation, or a shorter summary anytime.`;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: prompt },
      { role: "assistant", text: reply },
    ]);

    if (typeof presetText !== "string") {
      setInput("");
    }
  };

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#030712] text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-cyan-400/25 bg-[#07101f]/95 p-6">
          <div>
            <div className="text-xs font-black tracking-widest text-cyan-300">
              {isArabic ? "مفتاح • قسم الذكاء الاصطناعي المستقل" : "MIFTAH AI STUDIO"}
            </div>
            <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
              {isArabic ? "🤖 الذكاء الاصطناعي والشات" : "🤖 AI & Smart Chat"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {isArabic
                ? "مساحة مستقلة للمحادثة الذكية، المذاكرة، البرمجة، وتوليد الأفكار."
                : "Dedicated workspace for AI chat, studying, coding, and brainstorming."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {onOpenExplanation && (
              <button
                type="button"
                onClick={onOpenExplanation}
                className="rounded-2xl border border-purple-400/40 bg-purple-500/15 px-4 py-2.5 text-xs font-black text-purple-200 transition hover:bg-purple-500/25"
              >
                {isArabic ? "📖 شرح" : "📖 Explanation"}
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-black text-white transition hover:bg-white/15"
            >
              {isArabic ? "← الرئيسية" : "← Home"}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 rounded-[28px] border border-white/10 bg-[#07101f]/95 p-5 lg:col-span-1">
            <div className="text-sm font-black text-cyan-300">
              {isArabic ? "⚡ أوامر سريعة جاهزة" : "⚡ Quick Prompts"}
            </div>
            <button
              type="button"
              onClick={() =>
                sendPrompt(
                  isArabic
                    ? "اشرح لي درس جديد بطريقة مبسطة مع أمثلة عملية"
                    : "Explain a new topic simply with practical examples"
                )
              }
              className="w-full rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-right text-xs font-black text-cyan-100 transition hover:bg-cyan-500/20"
            >
              {isArabic ? "📘 شرح درس مبسّط" : "📘 Simple Lesson Explainer"}
            </button>
            <button
              type="button"
              onClick={() =>
                sendPrompt(
                  isArabic
                    ? "اقترح أفكار إبداعية ومبتكرة لمشروع أو محتوى"
                    : "Suggest creative ideas for a project or content"
                )
              }
              className="w-full rounded-2xl border border-purple-400/20 bg-purple-500/10 p-3 text-right text-xs font-black text-purple-100 transition hover:bg-purple-500/20"
            >
              {isArabic ? "💡 أفكار إبداعية" : "💡 Creative Ideas"}
            </button>
            <button
              type="button"
              onClick={() =>
                sendPrompt(
                  isArabic
                    ? "ساعدني في مراجعة كود وحل الأخطاء خطوة بخطوة"
                    : "Help me review code and fix bugs step by step"
                )
              }
              className="w-full rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-3 text-right text-xs font-black text-emerald-100 transition hover:bg-emerald-500/20"
            >
              {isArabic ? "🛠️ مراجعة وحل أخطاء الكود" : "🛠️ Code & Bug Helper"}
            </button>
            <button
              type="button"
              onClick={() =>
                setMessages([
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
              {messages.map((msg, i) => (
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
                      ? "مساعد مفتاح AI"
                      : "Miftah AI"}
                  </div>
                  {msg.text}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sendPrompt();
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
                onClick={() => sendPrompt()}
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