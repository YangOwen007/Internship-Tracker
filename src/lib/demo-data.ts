import { statuses, type ApplicationRecord } from "@/lib/applications";

const teams = [
  "Platform",
  "Robotics",
  "Data",
  "Studio",
  "Research",
  "Cloud",
  "Commerce",
  "Infrastructure",
];
const roles = [
  "Software Engineering Intern",
  "ML Engineering Intern",
  "Data Engineering Intern",
  "Frontend Engineering Intern",
];

// Every record is fictional. Relative dates keep a reviewed demo useful next
// recruiting season without reading, seeding, or modifying the real database.
export function createDemoApplications(now = new Date()): ApplicationRecord[] {
  const dateOffset = (offset: number) => {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10);
  };
  return Array.from({ length: 32 }, (_, index) => ({
    id: `demo-${index + 1}`,
    company: `Example ${teams[index % teams.length]} ${Math.floor(index / teams.length) + 1}`,
    role: roles[index % roles.length],
    location: ["Remote", "San Diego, CA", "San Francisco, CA", "New York, NY"][
      index % 4
    ],
    status: statuses[index % statuses.length],
    appliedAt: dateOffset(-index * 3),
    salary: index % 3 === 0 ? "$45/hr (fictional)" : null,
    jobLink: "https://example.com/fictional-job",
    nextDeadline: index % 3 === 0 ? dateOffset((index % 7) - 2) : null,
    contact:
      index % 2 === 0
        ? {
            name: "Example Recruiter",
            title: "University Recruiting",
            channel: "Email (fictional)",
          }
        : null,
    resumeVersion:
      index % 2 === 0 ? "Engineering resume v2" : "General resume v1",
    tags: ["fictional-demo", index % 2 === 0 ? "engineering" : "research"],
    notes: [
      "Fictional example. Review the role requirements and tailor the resume before applying.",
      "Fictional example. Prepare a project walkthrough covering design decisions and testing.",
      "Fictional example. Practice SQL joins, data structures, and explaining tradeoffs.",
      "Fictional example. Follow up after the technical conversation and confirm the next step.",
    ][index % 4],
  }));
}
