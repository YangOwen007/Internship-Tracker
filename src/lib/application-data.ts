import { ApplicationStatus as PrismaApplicationStatus } from "@/generated/prisma/client";
import { ApplicationRecord } from "@/lib/applications";
import { prisma } from "@/lib/prisma";
import { summarizeApplications } from "@/lib/dashboard-summary";

function toDateString(value: Date | null) {
  return value ? value.toISOString().slice(0, 10) : null;
}

function mapStatus(
  status: PrismaApplicationStatus,
): ApplicationRecord["status"] {
  switch (status) {
    case PrismaApplicationStatus.INTERESTED:
      return "interested";
    case PrismaApplicationStatus.APPLIED:
      return "applied";
    case PrismaApplicationStatus.OA:
      return "oa";
    case PrismaApplicationStatus.INTERVIEW:
      return "interview";
    case PrismaApplicationStatus.FINAL_ROUND:
      return "final_round";
    case PrismaApplicationStatus.OFFER:
      return "offer";
    case PrismaApplicationStatus.REJECTED:
      return "rejected";
    case PrismaApplicationStatus.ARCHIVED:
      return "archived";
  }
}

export async function getDashboardData(userId: string) {
  const applications = await prisma.application.findMany({
    where: {
      userId,
    },
    orderBy: [{ appliedAt: "desc" }, { company: "asc" }],
    include: {
      contact: true,
      tags: {
        include: {
          tag: true,
        },
      },
    },
  });

  const records: ApplicationRecord[] = applications.map((application) => ({
    id: application.id,
    company: application.company,
    role: application.role,
    location: application.location,
    status: mapStatus(application.status),
    appliedAt: application.appliedAt.toISOString().slice(0, 10),
    salary: application.salary,
    jobLink: application.jobLink,
    nextDeadline: toDateString(application.nextDeadline),
    contact: application.contact
      ? {
          name: application.contact.name,
          title: application.contact.title,
          channel: application.contact.channel,
        }
      : null,
    resumeVersion: application.resumeVersion,
    tags: application.tags.map((entry) => entry.tag.name).sort(),
    notes: application.notes,
  }));

  return {
    applications: records,
    ...summarizeApplications(records),
  };
}
