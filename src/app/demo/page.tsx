import Link from "next/link";
import { DashboardShell } from "@/app/_components/dashboard-shell";
import { createDemoApplications } from "@/lib/demo-data";
import { summarizeApplications } from "@/lib/dashboard-summary";

export const metadata = { title: "Interactive demo | Internship Tracker" };
export const dynamic = "force-dynamic";

export default function DemoPage() {
  const now = new Date();
  const applications = createDemoApplications(now);
  return (
    <main className="flex flex-1 flex-col gap-6 pb-6">
      <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 pt-6 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold">
          Internship Tracker
        </Link>
        <nav
          aria-label="Demo navigation"
          className="flex flex-wrap items-center gap-4 text-sm font-medium"
        >
          <a href="#applications" className="underline underline-offset-4">
            Jump to workspace
          </a>
          <Link
            href="/login"
            className="rounded-full bg-slate-900 px-5 py-2.5 !text-white"
          >
            Sign in
          </Link>
        </nav>
        <p className="w-full rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          <strong>Read-only demo.</strong> These 32 fictional applications are
          generated separately from the user database. Try filters, sorting, the
          board, charts, and application details. Saving and editing require
          your own account.
        </p>
      </header>
      <DashboardShell
        applications={applications}
        {...summarizeApplications(applications, now)}
        readOnly
      />
    </main>
  );
}
