import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg space-y-3 p-8 text-center">
      <p className="text-brand-700 text-5xl font-bold">404</p>
      <h1 className="text-xl font-bold">ما لقينا هالصفحة</h1>
      <p className="text-slate-600">يمكن الإعلان انحذف أو انخبّى، أو الرابط فيه غلط.</p>
      <div className="flex justify-center gap-2">
        <Link href="/" className="btn-primary">
          للصفحة الرئيسية
        </Link>
        <Link href="/search" className="btn-outline">
          دوّروا بالإعلانات
        </Link>
      </div>
    </div>
  );
}
