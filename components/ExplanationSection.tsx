"use client";

import React, { useState } from "react";

interface ExplanationSectionProps {
  isArabic?: boolean;
  onBackHome: () => void;
  onOpenAi?: () => void;
  onPrintExam?: (topic: string) => void;
}

export default function ExplanationSection({
  isArabic = true,
  onBackHome,
  onOpenAi,
  onPrintExam,
}: ExplanationSectionProps) {
  const [topic, setTopic] = useState<string>(
    isArabic
      ? "الكسور العشرية والعمليات الحسابية"
      : "Decimals & Basic Operations"
  );
  const [level, setLevel] = useState<string>(
    isArabic
      ? "شرح مبسّط خطوة بخطوة"
      : "Step-by-step simple explanation"
  );

  const handlePrint = () => {
    if (onPrintExam) {
      onPrintExam(topic);
      return;
    }
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <main dir={isArabic ? "rtl" : "ltr"} className="min-h-screen bg-[#030712] text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-purple-400/25 bg-[#07101f]/95 p-6">
          <div>
            <div className="text-xs font-black tracking-wider text-purple-300">
              {isArabic ? "مفتاح • قسم الشرح المستقل" : "MIFTAH • EXPLANATION MODULE"}
            </div>
            <h1 className="mt-1 text-2xl font-black sm:text-3xl">
              {isArabic ? "📖 شرح" : "📖 Explanation"}
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              {isArabic
                ? "شرح مبسّط ومنظّم للدروس في قسم مستقل مع إمكانية طباعة امتحان متجدد الأسئلة."
                : "Dedicated lesson explanation workspace with dynamic printable practice sheets."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {onOpenAi && (
              <button
                type="button"
                onClick={onOpenAi}
                className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-black text-cyan-200 transition hover:bg-cyan-500/25"
              >
                {isArabic ? "🤖 الذكاء الاصطناعي" : "🤖 AI Chat"}
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white transition hover:bg-white/15"
            >
              {isArabic ? "← الرئيسية" : "← Home"}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-1">
            <div>
              <label className="block text-xs font-black text-purple-300">
                {isArabic ? "عنوان الدرس" : "Lesson Topic"}
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-purple-300">
                {isArabic ? "أسلوب الشرح" : "Explanation Style"}
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/15 bg-[#030712] px-4 py-2.5 text-xs font-bold text-white outline-none focus:border-purple-400"
              >
                <option value={isArabic ? "شرح مبسّط خطوة بخطوة" : "Step-by-step simple explanation"}>
                  {isArabic ? "شرح مبسّط خطوة بخطوة" : "Step-by-step simple explanation"}
                </option>
                <option value={isArabic ? "ملخص سريع للمراجعة" : "Quick revision summary"}>
                  {isArabic ? "ملخص سريع للمراجعة" : "Quick revision summary"}
                </option>
                <option value={isArabic ? "تطبيق عملي وأمثلة" : "Practical examples"}>
                  {isArabic ? "تطبيق عملي وأمثلة" : "Practical examples"}
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="w-full rounded-2xl bg-purple-400 px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-purple-300"
            >
              {isArabic ? "🖨️ طباعة الامتحان الخاص بك" : "🖨️ Print Custom Exam"}
            </button>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-[#07101f]/95 p-6 lg:col-span-2">
            <h2 className="text-lg font-black text-white">{topic}</h2>
            <span className="mt-2 inline-block rounded-full bg-purple-500/15 px-3 py-1 text-xs font-black text-purple-300">
              {level}
            </span>
            <p className="mt-4 text-xs font-bold leading-7 text-slate-200">
              {isArabic
                ? `نبدأ بتوضيح الفكرة الأساسية لـ «${topic}» ثم تقسيمها لخطوات سهلة وواضحة، وبعدها يمكنك الضغط على «طباعة الامتحان الخاص بك» لاختبار نفسك بأسئلة مختلفة في كل مرة.`
                : `We start by clarifying the core idea of "${topic}" and breaking it into clear steps, then use "Print Custom Exam" to practice with fresh questions.`}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}