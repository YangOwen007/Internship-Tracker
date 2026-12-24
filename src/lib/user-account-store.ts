import { prisma } from "@/lib/prisma";

export type UserAccountRecord = {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string | null;
  sessionVersion: number;
};

export async function getUserAccountByEmail(email: string) {
  // With the PostgreSQL cutover complete, the generated client is the source
  // of truth again and we can keep account reads type-safe.
  return prisma.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
      email: true,
      name: true,
      passwordHash: true,
      sessionVersion: true,
    },
  });
}

export async function setUserPasswordHash(
  userId: string,
  passwordHash: string,
) {
  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      passwordHash,
      sessionVersion: { increment: 1 },
    },
  });
}

export async function updateUserTutorialState(
  userId: string,
  tutorialState: "PENDING" | "SKIPPED" | "COMPLETED",
) {
  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      tutorialState,
    },
  });
}
