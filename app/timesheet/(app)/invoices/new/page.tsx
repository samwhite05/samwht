'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { useTimesheet } from '@/components/timesheet/provider';
import { addDaysISO, formatClock, formatMinutes, toLondonISODate } from '@/lib/timesheet/dates';
import { amountForMinutes, formatMoney } from '@/lib/timesheet/money';
import {
  activeProjects,
  createInvoice,
  entryMinutes,
  projectById,
  unbilledEntries,
} from '@/lib/timesheet/store';

function NewInvoiceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { store, ready, showMoney, update } = useTimesheet();
  const projects = activeProjects(store);
  const [projectId, setProjectId] = useState(searchParams.get('project') ?? projects[0]?.id ?? '');
  const [notes, setNotes] = useState('');
  const today = toLondonISODate();
  const [issuedOn, setIssuedOn] = useState(today);
  const [dueOn, setDueOn] = useState(addDaysISO(today, 14));
  const unbilled = useMemo(
    () => (projectId ? unbilledEntries(store, projectId) : []),
    [store, projectId],
  );
  const [selected, setSelected] = useState<string[]>([]);

  const selectedIds = selected.length > 0 ? selected : unbilled.map((entry) => entry.id);
  const project = projectById(store, projectId);

  if (!ready) return <p className="text-sm ts-muted">Loading</p>;

  return (
    <>
      <p className="ts-kicker">Billing</p>
      <h1 className="ts-title mb-8">New invoice</h1>
      {projects.length === 0 ? (
        <div className="ts-card ts-panel">
          <p className="ts-muted">Add a project before creating an invoice.</p>
        </div>
      ) : (
        <form
          className="ts-card ts-panel max-w-2xl space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            let createdId = '';
            update((current) => {
              const result = createInvoice(current, {
                projectId,
                entryIds: selectedIds,
                issuedOn,
                dueOn,
                notes,
              });
              if (!result) return current;
              createdId = result.invoice.id;
              return result.store;
            });
            if (createdId) router.push(`/timesheet/invoices/${createdId}`);
          }}
        >
          <label className="ts-field">
            <span>Project</span>
            <select
              className="ts-input"
              value={projectId}
              onChange={(event) => {
                setProjectId(event.target.value);
                setSelected([]);
              }}
            >
              {projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — {item.clientName}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="ts-field">
              <span>Issued</span>
              <input type="date" className="ts-input" value={issuedOn} onChange={(event) => setIssuedOn(event.target.value)} />
            </label>
            <label className="ts-field">
              <span>Due</span>
              <input type="date" className="ts-input" value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
            </label>
          </div>
          <label className="ts-field">
            <span>Notes</span>
            <textarea className="ts-input min-h-24" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <div>
            <p className="ts-kicker mb-4">Unbilled time</p>
            {unbilled.length === 0 ? (
              <p className="ts-muted">Nothing unbilled on this project.</p>
            ) : (
              <ul className="divide-y divide-gray-200">
                {unbilled.map((entry) => {
                  const minutes = entryMinutes(entry);
                  const checked = selectedIds.includes(entry.id);
                  return (
                    <li key={entry.id} className="flex items-start gap-3 py-3">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={checked}
                        onChange={(event) => {
                          setSelected((current) => {
                            const base = current.length ? current : unbilled.map((item) => item.id);
                            return event.target.checked
                              ? [...base, entry.id]
                              : base.filter((id) => id !== entry.id);
                          });
                        }}
                      />
                      <div className="flex-1">
                        <p className="text-sm">
                          {toLondonISODate(new Date(entry.startedAt))} · {formatClock(new Date(entry.startedAt))}
                          {entry.endedAt ? `–${formatClock(new Date(entry.endedAt))}` : ''}
                        </p>
                        <p className="text-sm ts-muted">{entry.description || 'No description'}</p>
                      </div>
                      <p className="text-sm ts-muted">
                        {formatMinutes(minutes)}
                        {showMoney && project
                          ? ` · ${formatMoney(amountForMinutes(minutes, project.hourlyRatePence), project.currency)}`
                          : ''}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <button type="submit" className="ts-btn ts-btn-primary" disabled={unbilled.length === 0}>
            Create invoice
          </button>
        </form>
      )}
    </>
  );
}

export default function NewInvoicePage() {
  return (
    <Suspense fallback={<p className="text-sm ts-muted">Loading</p>}>
      <NewInvoiceForm />
    </Suspense>
  );
}
