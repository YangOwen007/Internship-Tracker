import {
  getDashboardMetrics,
  statusChartColors,
  statusLabels,
  statuses,
  type ApplicationRecord,
  type PriorityApplication,
} from "@/lib/applications";

const terminalStatuses = new Set(["offer", "rejected", "archived"]);

// This pure projection is shared by real PostgreSQL records and the public
// demo. It imports no database/auth code and accepts a clock for regression tests.
export function summarizeApplications(
  applications: ApplicationRecord[],
  now = new Date(),
) {
  const today = now.toISOString().slice(0, 10);
  const dayMs = 24 * 60 * 60 * 1000;
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  const statusCounts = new Map<string, number>();
  const locationCounts = new Map<string, number>();
  const priorities: Array<{
    application: PriorityApplication;
    deadline: number;
  }> = [];

  for (const application of applications) {
    statusCounts.set(
      application.status,
      (statusCounts.get(application.status) ?? 0) + 1,
    );
    locationCounts.set(
      application.location,
      (locationCounts.get(application.location) ?? 0) + 1,
    );
    if (terminalStatuses.has(application.status)) continue;
    const deadline = application.nextDeadline
      ? Date.parse(`${application.nextDeadline}T00:00:00Z`)
      : NaN;
    const hasDeadline = Number.isFinite(deadline);
    if (
      !hasDeadline &&
      !["oa", "interview", "final_round"].includes(application.status)
    )
      continue;

    const days = Math.round((deadline - todayMs) / dayMs);
    const urgencyLabel = !hasDeadline
      ? "Follow up soon"
      : days < 0
        ? `Overdue by ${-days} ${days === -1 ? "day" : "days"}`
        : days === 0
          ? "Due today"
          : `Due in ${days} ${days === 1 ? "day" : "days"}`;
    priorities.push({
      application: {
        id: application.id,
        company: application.company,
        role: application.role,
        status: application.status,
        nextDeadline: application.nextDeadline,
        contact: application.contact,
        location: application.location,
        urgencyLabel,
      },
      deadline: hasDeadline ? deadline : Number.POSITIVE_INFINITY,
    });
  }

  return {
    dashboardMetrics: getDashboardMetrics(applications, now),
    statusBreakdown: statuses
      .filter((status) => statusCounts.has(status))
      .map((status) => ({
        label: statusLabels[status],
        value: statusCounts.get(status)!,
        color: statusChartColors[status],
      })),
    locationBreakdown: [...locationCounts]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
      .slice(0, 5),
    priorityQueue: priorities
      .sort(
        (a, b) =>
          a.deadline - b.deadline ||
          a.application.company.localeCompare(b.application.company) ||
          a.application.id.localeCompare(b.application.id),
      )
      .slice(0, 5)
      .map(({ application }) => application),
  };
}
