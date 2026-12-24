import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSessionVersionCurrent } from "@/lib/session-version";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
  });
  return user &&
    isSessionVersionCurrent(session.user.sessionVersion, user.sessionVersion)
    ? user
    : null;
}

export async function requireCurrentUser() {
  // Centralizing the auth check keeps pages and server actions consistent and
  // makes future access-control changes much easier to apply.
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
