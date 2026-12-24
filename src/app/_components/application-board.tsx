"use client";

import { useRouter } from "next/navigation";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { BoardColumn } from "@/app/_components/board-column";
import { updateApplicationStatus } from "@/app/applications/actions";
import {
  ApplicationRecord,
  sortApplications,
  statuses,
} from "@/lib/applications";

type ApplicationBoardProps = {
  applications: ApplicationRecord[];
  sort: string;
  readOnly?: boolean;
  onOpenApplication?: (id: string) => void;
};

const boardStatuses = statuses;

export function ApplicationBoard({
  applications,
  sort,
  readOnly = false,
  onOpenApplication,
}: ApplicationBoardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [optimisticApplications, applyOptimisticMove] = useOptimistic(
    applications,
    (
      currentApplications,
      move: {
        applicationId: string;
        nextStatus: ApplicationRecord["status"];
      },
    ) =>
      currentApplications.map((application) =>
        application.id === move.applicationId
          ? {
              ...application,
              status: move.nextStatus,
            }
          : application,
      ),
  );

  const groupedApplications = useMemo(
    () =>
      Object.fromEntries(
        boardStatuses.map((status) => [
          status,
          sortApplications(
            optimisticApplications.filter(
              (application) => application.status === status,
            ),
            sort,
          ),
        ]),
      ) as Record<(typeof boardStatuses)[number], ApplicationRecord[]>,
    [optimisticApplications, sort],
  );

  function moveApplication(
    applicationId: string,
    nextStatus: ApplicationRecord["status"],
  ) {
    if (readOnly || isPending) return;
    const formData = new FormData();
    formData.set("status", nextStatus);

    startTransition(async () => {
      // Optimistic writes must happen inside the transition that owns them.
      applyOptimisticMove({ applicationId, nextStatus });
      setError(null);
      try {
        await updateApplicationStatus(applicationId, formData);
      } catch {
        setError(
          "The move could not be saved. The board has been refreshed; please try again.",
        );
      } finally {
        // Refreshing after the mutation keeps the board aligned with the
        // canonical server state, including failed writes and concurrent edits.
        router.refresh();
      }
    });
  }

  return (
    <>
      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-2xl bg-rose-50 p-4 text-sm text-rose-800"
        >
          {error}
        </p>
      ) : null}
      <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-4">
        {boardStatuses.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            applications={groupedApplications[status]}
            isPending={isPending}
            readOnly={readOnly}
            onOpenApplication={onOpenApplication}
            onMoveApplication={moveApplication}
          />
        ))}
      </div>
    </>
  );
}
