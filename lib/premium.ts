const OWNER_USERNAMES = ["king_play"];
const OWNER_EMAILS = ["mohamedahmedyounis1233456@gmail.com"];

export function isOwnerUser(user?: {
  username?: string;
  email?: string;
  role?: string;
}): boolean {
  if (!user) return false;

  const username = (user.username || "").trim().toLowerCase();
  const email = (user.email || "").trim().toLowerCase();
  const role = (user.role || "").trim().toLowerCase();

  return (
    role === "owner" ||
    OWNER_USERNAMES.some((u) => u.toLowerCase() === username) ||
    OWNER_EMAILS.some((e) => e.toLowerCase() === email)
  );
}

export function hasPremiumAccess(user?: {
  username?: string;
  email?: string;
  role?: string;
  isPremium?: boolean;
  premiumExpiresAt?: string | number | Date | null;
}): boolean {
  if (!user) return false;

  if (isOwnerUser(user)) return true;

  if (!user.isPremium) return false;

  if (user.premiumExpiresAt) {
    const expiryTime = new Date(user.premiumExpiresAt).getTime();
    if (!Number.isNaN(expiryTime) && Date.now() > expiryTime) {
      return false;
    }
  }

  return true;
}
