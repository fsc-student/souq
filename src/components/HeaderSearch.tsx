import { Search } from "lucide-react";

// A plain GET form: works even before JavaScript loads.
export function HeaderSearch() {
  return (
    <form action="/search" className="relative hidden max-w-md flex-1 md:block" role="search">
      <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input name="q" className="input pr-9" placeholder="دوّروا بسوق..." aria-label="بحث" />
    </form>
  );
}
