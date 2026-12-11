import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-600" />
          Mela Transport
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-emerald-700">
            Schedules
          </Link>
          <Link href="/my-tickets" className="hover:text-emerald-700">
            My Tickets
          </Link>
          <Link href="/conductor" className="hover:text-emerald-700">
            Conductor
          </Link>
          <Link
            href="/admin"
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-800"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}