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
      return loginError("تم إلغاء أو تعذر تسجيل الدخول عبر Facebook.");
    }

    const cookieStore = await cookies();
    const savedState = cookieStore.get("miftah_oauth_state")?.value;
    if (!state || !savedState || state !== savedState) {
      return loginError("انتهت صلاحية جلسة التحقق من Facebook. حاول مرة أخرى.");
    }

    const appId = process.env.FACEBOOK_APP_ID?.trim();
    const appSecret = process.env.FACEBOOK_APP_SECRET?.trim();
    if (!appId || !appSecret) {
      return loginError("إعدادات Facebook OAuth غير مكتملة.");
    }

    const redirectUri = `${origin}/api/auth/facebook/callback`;
    const tokenUrl = new URL("https://graph.facebook.com/v20.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id", appId);
    tokenUrl.searchParams.set("client_secret", appSecret);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const tokenRes = await fetch(tokenUrl.toString(), { cache: "no-store" });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData?.access_token) {
      return loginError("تعذر الحصول على رمز الدخول من Facebook.");
    }

    const meUrl = new URL("https://graph.facebook.com/me");
    meUrl.searchParams.set("fields", "id,name,email,picture.type(large)");
    meUrl.searchParams.set("access_token", tokenData.access_token);

    const meRes = await fetch(meUrl.toString(), { cache: "no-store" });
    const profile = await meRes.json();
    const fbId = String(profile?.id || "").trim();
    const email = String(profile?.email || "").trim().toLowerCase() || (fbId ? `fb_${fbId}@miftah.local` : "");

    if (!meRes.ok || !email) {
      return loginError("تعذر جلب بيانات الحساب من Facebook.");
    }

    const users = await readUsers();
    let user = users.find((u) => String(u.email || "").toLowerCase() === email);

    if (!user) {
      const baseUsername = (
        String(profile?.name || `fb_${fbId || "user"}`)
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "_")
          .replace(/_+/g, "_")
          .replace(/^_|_$/g, "") || "miftah_fb"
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
          provider: "facebook",
          avatarUrl: profile?.picture?.data?.url || "",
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
    console.error("FACEBOOK CALLBACK ERROR:", err);
    return loginError("حدث خطأ أثناء إتمام الدخول بحساب Facebook.");
  }
}