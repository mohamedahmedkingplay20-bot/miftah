export const OWNER_EMAIL_SIGNATURE = "مع تحيات فريق مفتاح • KING_PLAY20";

function normalizeScriptUrl(rawUrl?: string): string {
  if (!rawUrl) return "";
  const trimmed = rawUrl.trim();
  const markdownMatch = trimmed.match(/^\[[^\]]*\]\((https?:\/\/[^\s)]+)\)$/i);
  if (markdownMatch?.[1]) {
    return markdownMatch[1].trim();
  }
  return trimmed.replace(/^["']|["']$/g, "").trim();
}

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
  code?: string
) {
  const scriptUrl = normalizeScriptUrl(process.env.GOOGLE_SCRIPT_URL);

  if (!scriptUrl) {
    throw new Error(
      "خدمة إرسال البريد غير مهيأة حالياً. تحقق من إعدادات البيئة ثم أعد المحاولة."
    );
  }

  const verificationCode =
    code || String(Math.floor(100000 + Math.random() * 900000));

  const response = await fetch(scriptUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to,
      resetUrl,
      code: verificationCode,
      signature: OWNER_EMAIL_SIGNATURE,
    }),
    cache: "no-store",
  });

  const raw = await response.text();

  let data: { ok?: boolean; error?: string } | null = null;

  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("تعذر قراءة استجابة خدمة البريد (JSON غير صالح).");
  }

  if (!response.ok || !data?.ok) {
    throw new Error(data?.error || "تعذر إرسال رسالة استعادة كلمة المرور.");
  }

  return true;
}