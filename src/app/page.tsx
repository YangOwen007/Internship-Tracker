import { AppHeader } from "@/app/_components/app-header";
import { DashboardTour } from "@/app/_components/dashboard-tour";
import { DashboardShell } from "@/app/_components/dashboard-shell";
import { QuickJumpMenu } from "@/app/_components/quick-jump-menu";
import { getDashboardData } from "@/lib/application-data";
import { getCurrentUser } from "@/lib/auth-user";
import { LandingPage } from "@/app/_components/landing-page";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) return <LandingPage />;
  const dashboardData = await getDashboardData(user.id);

  return (
    <main className="flex flex-1 flex-col gap-6 pb-6">
      <QuickJumpMenu />
      <AppHeader name={user.name ?? "Student recruiter"} email={user.email} />
      <DashboardTour
        initialTutorialState={user.tutorialState}
        showTrigger={false}
      />
      <DashboardShell {...dashboardData} />
    </main>
  );
}
