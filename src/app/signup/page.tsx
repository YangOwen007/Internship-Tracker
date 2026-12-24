import { redirect } from "next/navigation";
import { SignupForm } from "@/app/signup/_components/signup-form";
import { createEmptySignupState } from "@/app/signup/form-state";
import { getCurrentUser } from "@/lib/auth-user";
import Link from "next/link";
import { isPublicSignupEnabled } from "@/lib/security";

export default async function SignupPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/");
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-6 lg:px-8">
      <section className="grid w-full gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="panel rounded-[2rem] p-8 sm:p-10">
          <p className="eyebrow text-xs">
            Start your search with a system that stays tidy
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-5xl">
            Create your account.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Build a private workspace for applications, deadlines, contacts,
            notes, and progress across the recruiting pipeline.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-slate-700">
            <div className="rounded-2xl bg-white/85 p-4">
              Stay on top of interviews, follow-ups, and application deadlines.
            </div>
            <div className="rounded-2xl bg-white/85 p-4">
              See your search as a process, not just a list of submissions.
            </div>
          </div>
        </div>

        <div className="panel rounded-[2rem] p-8 sm:p-10">
          <p className="eyebrow text-xs">Account setup</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-slate-950">
            Start tracking your applications
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Create an account to save your progress and personalize your
            dashboard.
          </p>
          <div className="mt-6">
            {isPublicSignupEnabled() ? (
              <SignupForm initialState={createEmptySignupState()} />
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-700">
                <p>
                  Account creation is currently closed. You can still explore
                  the product without an account.
                </p>
                <Link
                  href="/demo"
                  className="mt-4 inline-flex rounded-full bg-slate-900 px-5 py-2 !text-white"
                >
                  Explore the demo
                </Link>
                <p className="mt-4">
                  Already have a workspace?{" "}
                  <Link href="/login" className="underline">
                    Sign in
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
