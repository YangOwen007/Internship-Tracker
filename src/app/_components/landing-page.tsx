import Link from "next/link";

export function LandingPage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-7 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300/60 pb-6">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          Internship Tracker
          <span className="text-[color:var(--accent)]">.</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-5 text-sm font-medium"
        >
          <a
            href="https://github.com/YangOwen007/Internship-Tracker"
            className="underline underline-offset-4"
          >
            Source on GitHub
          </a>
          <Link
            href="/login"
            className="rounded-full border border-slate-300 bg-white px-5 py-2.5"
          >
            Sign in
          </Link>
        </nav>
      </header>
      <section className="landing-reveal grid gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
        <div>
          <p className="eyebrow text-xs">
            A little structure. A clearer next step.
          </p>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] text-slate-950 sm:text-7xl">
            Your search.
            <br />
            Not another
            <br />
            <span className="text-[color:var(--accent)]">spreadsheet.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
            Keep applications, interview prep, and deadlines in one private
            workspace. See where things stand, then focus on what comes next.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="rounded-full bg-[color:var(--foreground)] px-6 py-3.5 font-medium !text-white hover:bg-slate-800"
            >
              Explore the live demo <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="/signup"
              className="rounded-full border border-slate-300 bg-white px-6 py-3.5 font-medium"
            >
              Create a workspace
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            No login needed for the demo. All sample records are fictional.
          </p>
        </div>
        <div
          className="landing-board rounded-[2rem] border border-white bg-[#fffaf4] p-5 shadow-[0_24px_64px_rgba(24,33,47,0.09)] sm:p-8"
          aria-label="Illustrative recruiting workflow"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-5">
            <p className="eyebrow text-xs">A search in motion</p>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-800">
              Illustrative workflow
            </span>
          </div>
          {[
            [
              "01",
              "Collect the opportunity",
              "Save the role, link, and resume version.",
              "bg-blue-100",
            ],
            [
              "02",
              "Make the next move",
              "Keep interview prep and deadlines close.",
              "bg-orange-100",
            ],
            [
              "03",
              "See the bigger picture",
              "Review stages, response signals, and trends.",
              "bg-emerald-100",
            ],
          ].map(([number, title, detail, color]) => (
            <div
              key={number}
              className="mt-5 flex gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-sm ${color}`}
              >
                {number}
              </span>
              <div>
                <h2 className="font-semibold text-slate-950">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {detail}
                </p>
              </div>
            </div>
          ))}
          <p className="mt-6 text-sm leading-6 text-slate-500">
            Built for the details you actually need, without a complicated
            setup.
          </p>
        </div>
      </section>
      <section
        className="grid gap-6 border-t border-slate-300/60 py-10 md:grid-cols-3"
        aria-label="Product principles"
      >
        {[
          [
            "One source of truth",
            "Company, role, stage, contacts, and notes stay together. Switch between a board and a searchable table.",
          ],
          [
            "Useful signals, not promises",
            "See your current pipeline and application trends. Rates have explicit definitions, not hiring predictions.",
          ],
          [
            "Private by design",
            "Account-specific records, password recovery, and account deletion. The public demo never reads personal records.",
          ],
        ].map(([title, detail]) => (
          <div key={title}>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{detail}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
