'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProjectForm } from '@/components/timesheet/project-form';
import { useTimesheet } from '@/components/timesheet/provider';
import { formatMinutes } from '@/lib/timesheet/dates';
import { amountForMinutes, formatMoney } from '@/lib/timesheet/money';
import { entryMinutes } from '@/lib/timesheet/store';

export default function ProjectsPage() {
  const router = useRouter();
  const { store, ready, showMoney } = useTimesheet();
  const [creating, setCreating] = useState(false);

  if (!ready) return <p className="text-sm ts-muted">Loading</p>;

  const projects = [...store.projects].sort((a, b) => Number(Boolean(a.archivedAt)) - Number(Boolean(b.archivedAt)));

  return (
    <>
      <div className="ts-pagehead">
        <div>
          <p className="ts-kicker">Clients</p>
          <h1 className="ts-title">Projects</h1>
        </div>
        <button type="button" className="ts-btn ts-btn-primary" onClick={() => setCreating((value) => !value)}>
          {creating ? 'Close' : 'New project'}
        </button>
      </div>

      {creating ? (
        <div className="ts-card ts-panel mb-6 max-w-xl">
          <ProjectForm
            onDone={(id) => {
              setCreating(false);
              router.push(`/timesheet/projects/${id}`);
            }}
          />
        </div>
      ) : null}

      {projects.length === 0 && !creating ? (
        <div className="ts-card ts-panel">
          <p className="ts-muted">No projects yet. Add one to start tracking time.</p>
        </div>
      ) : (
        <div className="ts-card ts-list">
          {projects.map((project) => {
            const minutes = store.entries
              .filter((entry) => entry.projectId === project.id)
              .reduce((sum, entry) => sum + entryMinutes(entry), 0);
            const amount = amountForMinutes(minutes, project.hourlyRatePence);
            return (
              <Link key={project.id} href={`/timesheet/projects/${project.id}`}>
                <span className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                  <span>
                    <span className="block font-semibold">
                      {project.name}
                      {project.archivedAt ? <span className="ml-2 text-xs ts-muted">Archived</span> : null}
                    </span>
                    <span className="text-sm ts-muted">{project.clientName}</span>
                  </span>
                  <span className="text-sm ts-muted">
                    {formatMinutes(minutes)}
                    {showMoney ? ` · ${formatMoney(amount, project.currency)}` : ''}
                    {showMoney ? ` · ${formatMoney(project.hourlyRatePence, project.currency)}/h` : ''}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
