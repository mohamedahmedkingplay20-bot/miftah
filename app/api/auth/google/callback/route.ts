import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { hashPassword, readUsers, tokenFor, writeUsers, type User } from "../../../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = process.env.MIFTAH_PUBLIC_URL || process.env.NEXT_PUBLIC_APP_URL || url.origin;
  const loginError = (msg: string) =>
    NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(msg)}`);

  try {
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const oauthErr = url.searchParams.get("error");

    if (oauthErr || !code) {
      return loginError("تم إلغاء أو تعذر تسجيل الدخول عبر Google.");
    }

    const cookieStore = await cookies();
    const savedState = cookieStore.get("miftah_oauth_state")?.value;
    if (!state || !savedState || state !== savedState) {
      return loginError("انتهت صلاحية جلسة التحقق من Google. حاول مرة أخرى.");
    }

    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
    if (!clientId || !clientSecret) {
      return loginError("إعدادات Google OAuth غير مكتملة.");
    }

    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData?.access_token) {
      return loginError("تعذر الحصول على رمز الدخول من Google.");
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
      cache: "no-store",
    });
    const profile = await userRes.json();
    const email = String(profile?.email || "").trim().toLowerCase();
    if (!userRes.ok || !email) {
      return loginError("تعذر جلب البريد الإلكتروني من حساب Google.");
    }

    const users = await readUsers();
    let user = users.find((u) => String(u.email || "").toLowerCase() === email);

    if (!user) {
      const baseUsername = (
        String(profile?.name || email.split("@")[0] || "miftah_user")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "_")
          .replace(/_+/g, "_")
          .replace(/^_|_$/g, "") || "miftah_user"
      ).slice(0, 18);

      let candidate = baseUsername;
      let counter = 1;
      while (users.some((u) => String(u.username || "").toLowerCase() === candidate)) {
        candidate = `${baseUsername.slice(0, 14)}_${counter++}`;
      }

      const randomPass = crypto.randomBytes(24).toString("hex");
      user = {
        id: `usr_${crypto.randomUUID()}`,
        name: String(profile?.name || candidate).trim(),
        username: candidate,
        email,
        passwordHash: await hashPassword(randomPass),
        language: "ar",
        category: "study",
        role: "user",
        profile: {
          provider: "google",
          avatarUrl: profile?.picture || "",
        },
        xp: 0,
        premiumDiscount: 0,
        discountClaimed: false,
        createdAt: new Date().toISOString(),
      } as User;

      users.push(user);
      await writeUsers(users);
    }

    const res = NextResponse.redirect(`${origin}/`);
    res.cookies.delete("miftah_oauth_state");
    res.cookies.set("miftah_session", tokenFor(user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("GOOGLE CALLBACK ERROR:", err);
    return loginError("حدث خطأ أثناء إتمام الدخول بحساب Google.");
  }
}