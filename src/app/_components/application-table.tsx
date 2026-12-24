"use client";

import Link from "next/link";
import { useState } from "react";
import { QuickStatusForm } from "@/app/applications/_components/quick-status-form";
import {
  formatDate,
  statusColors,
  statusLabels,
  type ApplicationRecord,
} from "@/lib/applications";
import { paginate } from "@/lib/pagination";

export function ApplicationTable({
  applications,
  readOnly,
  onOpen,
  onClear,
}: {
  applications: ApplicationRecord[];
  readOnly: boolean;
  onOpen: (id: string) => void;
  onClear: () => void;
}) {
  const [requestedPage, setPage] = useState(1);
  // Bound rendered rows, not just the visual height. This is client pagination;
  // the server still loads the full per-user dataset (documented as a limit).
  const result = paginate(applications, requestedPage);
  if (!applications.length)
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
        <p className="font-medium">No applications match these filters.</p>
        <button
          type="button"
          onClick={onClear}
          className="mt-3 text-sm underline underline-offset-4"
        >
          Clear filters
        </button>
      </div>
    );

  return (
    <div>
      <p className="mb-3 text-xs text-slate-500 md:hidden">
        Scroll horizontally to see every column.
      </p>
      <div
        className="overflow-x-auto rounded-2xl border border-slate-200 bg-white"
        tabIndex={0}
        role="region"
        aria-label="Scrollable application table"
      >
        <table className="w-full min-w-[60rem] table-fixed text-left text-sm">
          <caption className="sr-only">
            Applications with role, status, deadline, contact, and notes. Up to
            25 rows per page.
          </caption>
          <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              {[
                "Company",
                "Role",
                "Status",
                "Deadline",
                "Contact",
                "Notes",
              ].map((heading) => (
                <th key={heading} scope="col" className="px-4 py-3 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {result.items.map((application) => (
              <tr key={application.id} className="align-top">
                <th scope="row" className="break-words px-4 py-4 font-normal">
                  <span className="font-semibold text-slate-950">
                    {application.company}
                  </span>
                  <div className="mt-3 grid justify-items-start gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onOpen(application.id)}
                      aria-label={`View details for ${application.company}`}
                      className="font-medium underline underline-offset-4"
                    >
                      View details
                    </button>
                    {!readOnly ? (
                      <>
                        <a
                          href={application.jobLink}
                          target="_blank"
                          rel="noreferrer"
                          className="underline underline-offset-4"
                        >
                          Job posting
                        </a>
                        <Link
                          href={`/applications/${application.id}/edit`}
                          className="underline underline-offset-4"
                        >
                          Edit application
                        </Link>
                      </>
                    ) : null}
                  </div>
                </th>
                <td className="break-words px-4 py-4">
                  <p className="font-medium">{application.role}</p>
                  <p className="mt-2 text-slate-500">{application.location}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {application.resumeVersion ?? "Resume version not set"}
                  </p>
                </td>
                <td className="px-4 py-4">
                  {readOnly ? (
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${statusColors[application.status]}`}
                    >
                      {statusLabels[application.status]}
                    </span>
                  ) : (
                    <QuickStatusForm
                      applicationId={application.id}
                      currentStatus={application.status}
                    />
                  )}
                </td>
                <td className="px-4 py-4">
                  <p>{formatDate(application.nextDeadline)}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Applied {formatDate(application.appliedAt)}
                  </p>
                </td>
                <td className="break-words px-4 py-4">
                  {application.contact ? (
                    <>
                      <p>{application.contact.name}</p>
                      <p className="mt-2 text-xs text-slate-500">
                        {application.contact.title}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        {application.contact.channel}
                      </p>
                    </>
                  ) : (
                    <span className="text-slate-500">No contact attached</span>
                  )}
                </td>
                <td className="break-words px-4 py-4">
                  <p className="line-clamp-3 leading-6 text-slate-600">
                    {application.notes || "No notes yet."}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {application.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav
        aria-label="Application pages"
        className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
      >
        <p role="status">
          {result.start}&ndash;{result.end} of {applications.length}{" "}
          applications
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={result.page === 1}
            onClick={() => setPage(result.page - 1)}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 disabled:opacity-40"
          >
            Previous page
          </button>
          <span className="text-xs text-slate-500">
            {result.page} / {result.pageCount}
          </span>
          <button
            type="button"
            disabled={result.page === result.pageCount}
            onClick={() => setPage(result.page + 1)}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 disabled:opacity-40"
          >
            Next page
          </button>
        </div>
      </nav>
    </div>
  );
}
