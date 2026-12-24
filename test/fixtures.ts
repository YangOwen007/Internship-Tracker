import type { ApplicationRecord } from "@/lib/applications";

export function applicationFixture(
  overrides: Partial<ApplicationRecord> = {},
): ApplicationRecord {
  return {
    id: "fixture",
    company: "Example Company",
    role: "Engineering Intern",
    location: "Remote",
    status: "applied",
    appliedAt: "2026-12-01",
    nextDeadline: null,
    salary: null,
    jobLink: "https://example.com/job",
    contact: null,
    resumeVersion: null,
    tags: [],
    notes: "",
    ...overrides,
  };
}
