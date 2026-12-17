// Arabic messages for Better Auth error codes.
const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "الإيميل أو كلمة السر غلط",
  USER_ALREADY_EXISTS: "في حساب بهالإيميل من قبل",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "في حساب بهالإيميل من قبل",
  PASSWORD_TOO_SHORT: "كلمة السر لازم تكون 8 أحرف على الأقل",
  INVALID_EMAIL: "الإيميل مش صحيح",
  BANNED_USER: "الحساب موقوف. تواصلوا مع إدارة سوق.",
};

export function authErrorMessage(code?: string) {
  return (code && messages[code]) || "صار خطأ، جرّبوا مرة تانية";
}
