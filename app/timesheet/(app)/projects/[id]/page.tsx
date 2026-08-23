'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ProjectForm } from '@/components/timesheet/project-form';
import { useTimesheet } from '@/components/timesheet/provider';
import { formatClock, formatMinutes, toLondonISODate } from '@/lib/timesheet/dates';
import { downloadText } from '@/lib/timesheet/download';
import { amountForMinutes, formatMoney } from '@/lib/timesheet/money';
import {
  billedEntryIds,
  entriesForCsv,
  entryMinutes,
  projectById,
  setProjectArchived,
  unbilledEntries,
} from '@/lib/timesheet/store';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { store, ready, showMoney, update } = useTimesheet();
  const [editing, setEditing] = useState(false);
  const project = projectById(store, id);

  if (!ready) return <p className="text-sm ts-muted">Loading</p>;
  if (!project) return <p className="ts-muted">Project not found.</p>;

  const billed = billedEntryIds(store);
  const entries = store.entries
    .filter((entry) => entry.projectId === project.id)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const minutes = entries.reduce((sum, entry) => sum + entryMinutes(entry), 0);
  const unbilled = unbilledEntries(store, project.id);

  return (
    <>
      <p className="ts-kicker">
        <Link href="/timesheet/projects">Projects</Link>
      </p>
      <div className="ts-pagehead">
        <div>
          <h1 className="ts-title">{project.name}</h1>
          <p className="mt-2 ts-muted">{project.clientName}</p>
        </div>
        <p className="text-sm ts-muted">
          {formatMinutes(minutes)}
          {showMoney ? ` · ${formatMoney(amountForMinutes(minutes, project.hourlyRatePence), project.currency)}` : ''}
        </p>
      </div>

      <div className="ts-actions mb-6">
        <button type="button" className="ts-btn" onClick={() => setEditing((value) => !value)}>
          {editing ? 'Close' : 'Edit'}
        </button>
        <button
          type="button"
          className="ts-btn"
          onClick={() =>
            downloadText(
              `${project.name.replace(/\s+/g, '-').toLowerCase()}.csv`,
              entriesForCsv(store, project.id, showMoney),
              'text/csv',
            )
          }
        >
          Export CSV
        </button>
        {unbilled.length > 0 ? (
          <Link href={`/timesheet/invoices/new?project=${project.id}`} className="ts-btn ts-btn-primary">
            Create invoice
          </Link>
        ) : null}
        <button
          type="button"
          className="ts-btn"
          onClick={() => update((current) => setProjectArchived(current, project.id, !project.archivedAt))}
        >
          {project.archivedAt ? 'Unarchive' : 'Archive'}
        </button>
      </div>

      {editing ? (
        <div className="ts-card ts-panel mb-6 max-w-xl">
          <ProjectForm project={project} onDone={() => setEditing(false)} />
        </div>
      ) : null}

      <div className="ts-card">
        {entries.length === 0 ? (
          <p className="ts-panel ts-muted">No time logged on this project yet.</p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="ts-list-item">
              <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                <div>
                  <p className="text-sm">
                    {toLondonISODate(new Date(entry.startedAt))}
                    {entry.endedAt
                      ? ` · ${formatClock(new Date(entry.startedAt))}–${formatClock(new Date(entry.endedAt))}`
                      : ' · running'}
                  </p>
                  <p className="text-sm ts-muted">{entry.description || 'No description'}</p>
                </div>
                <p className="text-sm ts-muted">
                  {formatMinutes(entryMinutes(entry))}
                  {billed.has(entry.id) ? ' · billed' : ''}
                  {showMoney
                    ? ` · ${formatMoney(amountForMinutes(entryMinutes(entry), project.hourlyRatePence), project.currency)}`
                    : ''}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
