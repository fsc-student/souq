import Link from "next/link";
import { Plus } from "lucide-react";
import { unreadCounts } from "@/server/messages";
import { unreadNotifications } from "@/server/notifications";
import { getSession, redirectIfBanned } from "@/server/session";
import { publicUrl } from "@/server/storage";
import { Avatar } from "./Avatar";
import { SignOutButton } from "./SignOutButton";
import { NotificationBell } from "./NotificationBell";
import { UnreadBadge } from "./UnreadBadge";

// Server Component: reads the session from the request cookies.
export async function UserMenu() {
  const session = await getSession();
  if (!session) {
    await redirectIfBanned();
    return (
      <nav className="flex items-center gap-2">
        <Link href="/login" className="btn-outline">
          تسجيل الدخول
        </Link>
        <Link href="/signup" className="btn-primary">
          حساب جديد
        </Link>
      </nav>
    );
  }
  const { user } = session;
  const [unread, notifications] = await Promise.all([unreadCounts(user.id), unreadNotifications(user.id)]);
  return (
    <nav className="flex items-center gap-3">
      <NotificationBell initial={notifications} />
      <UnreadBadge initial={unread.total} />
      {user.role === "ADMIN" && (
        <Link href="/admin" className="btn-outline" data-testid="admin-link">
          الإدارة
        </Link>
      )}
      <Link href="/listings/new" className="btn-primary">
        <Plus className="h-4 w-4" /> انشر إعلان
      </Link>
      <Link href="/me" className="flex items-center gap-2 text-sm font-medium" data-testid="user-name">
        <Avatar name={user.name} src={user.image ? publicUrl(user.image) : null} />
        <span className="hidden sm:inline">{user.name}</span>
      </Link>
      <SignOutButton />
    </nav>
  );
}
