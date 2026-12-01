"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError("");

    if (!identifier.trim() || !password) {
      setError("اكتب البريد الإلكتروني أو اسم المستخدم وكلمة المرور.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data?.error || "بيانات تسجيل الدخول غير صحيحة.");
        return;
      }

      /*
        السيرفر هو المسؤول عن حفظ الجلسة في
        miftah_session cookie.
      */

      window.location.replace("/");
    } catch {
      setError("تعذر الاتصال بالسيرفر. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="relative min-h-screen overflow-hidden bg-[#030712] px-5 py-10 text-white"
    >
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-44 -top-44 h-[520px] w-[520px] rounded-full bg-cyan-500/20 blur-[155px]" />
        <div className="absolute -right-44 top-[20%] h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[155px]" />
        <div className="absolute bottom-[-210px] left-[28%] h-[480px] w-[480px] rounded-full bg-purple-600/20 blur-[150px]" />
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[88vh] max-w-lg items-center justify-center">
        <div className="w-full rounded-[34px] border border-cyan-400/20 bg-[#081120]/90 p-8 shadow-[0_0_80px_rgba(34,211,238,0.12),0_30px_90px_rgba(0,0,0,0.6)] backdrop-blur-2xl md:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[24px] border border-cyan-300/30 bg-gradient-to-br from-cyan-400 via-blue-600 to-purple-600 text-4xl shadow-[0_0_45px_rgba(34,211,238,0.35)]">
              🔑
            </div>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-4 py-1 text-xs font-black tracking-[.28em] text-cyan-300">
              MIFTAH PORTAL
            </div>

            <h1 className="mt-4 bg-gradient-to-l from-white via-cyan-100 to-cyan-300 bg-clip-text text-4xl font-black text-transparent">
              أهلاً بعودتك
            </h1>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              سجّل دخولك وكمّل مذاكرتك، اختباراتك، ورتبتك داخل مِفتاح.
            </p>
          </div>

          {error && (
            <div className="mt-7 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3.5 text-sm font-bold text-red-300">
              {error}
            </div>
          )}

          <div className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-black text-slate-200">
                البريد الإلكتروني أو اسم المستخدم
              </span>

              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-[#040a16]/90 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:bg-cyan-500/[0.05] focus:shadow-[0_0_25px_rgba(34,211,238,0.15)]"
                placeholder="username أو example@gmail.com"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-black text-slate-200">
                كلمة المرور
              </span>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleLogin();
                  }
                }}
                className="w-full rounded-2xl border border-white/10 bg-[#040a16]/90 px-5 py-4 text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:bg-cyan-500/[0.05] focus:shadow-[0_0_25px_rgba(34,211,238,0.15)]"
                placeholder="••••••••"
              />
            </label>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full rounded-2xl border border-cyan-300/30 py-4 text-base font-black text-white shadow-[0_12px_35px_rgba(6,182,212,0.3)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_45px_rgba(168,85,247,0.3)] disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                background: "linear-gradient(135deg,#06b6d4,#2563eb,#9333ea)",
              }}
            >
              {loading ? "جاري تسجيل الدخول..." : "دخول إلى مِفتاح"}
            </button>

            <div className="flex items-center justify-between gap-3 pt-1 text-sm">
              <Link
                href="/forgot-password"
                className="font-bold text-cyan-300 transition hover:text-cyan-200"
              >
                نسيت كلمة المرور؟
              </Link>

              <Link
                href="/signup"
                className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 font-black text-white transition hover:border-cyan-400/40 hover:bg-cyan-500/10"
              >
                إنشاء حساب جديد
              </Link>
            </div>

            <div className="border-t border-white/10 pt-5 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-400 transition hover:text-cyan-300"
              >
                <span>← العودة للرئيسية</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
