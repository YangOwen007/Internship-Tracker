import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-user";
import { updateUserTutorialState } from "@/lib/user-account-store";

const tutorialStateSchema = z.object({
  state: z.enum(["SKIPPED", "COMPLETED"]),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      {
        error: "Unauthorized.",
      },
      {
        status: 401,
      },
    );
  }

  const body = await request.json().catch(() => null);
  const parsedBody = tutorialStateSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error: "Invalid tutorial state.",
      },
      {
        status: 400,
      },
    );
  }

  await updateUserTutorialState(user.id, parsedBody.data.state);

  return NextResponse.json({
    ok: true,
  });
}
