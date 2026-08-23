'use client';

import { useEffect, useState } from 'react';
import {
  addDaysISO,
  formatClock,
  formatDayHeading,
  formatMinutes,
  startOfWeekISO,
  toLondonISODate,
  weekDays,
  weekRangeLabel,
} from '@/lib/timesheet/dates';
import { amountForMinutes, formatMoney } from '@/lib/timesheet/money';
import {
  activeProjects,
  billedEntryIds,
  entryMinutes,
  projectById,
  type Entry,
} from '@/lib/timesheet/store';
import { EntryEditor } from './entry-editor';
import { useTimesheet } from './provider';
import { TimerBar } from './timer-bar';

export function WeekBoard({ initialWeek }: { initialWeek?: string }) {
  const { store, ready, showMoney } = useTimesheet();
  const today = toLondonISODate();
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeekISO(initialWeek && /^\d{4}-\d{2}-\d{2}$/.test(initialWeek) ? initialWeek : today),
  );
  const [editing, setEditing] = useState<{ date: string; entry?: Entry } | null>(null);

  useEffect(() => {
    const next = new URL(window.location.href);
    next.searchParams.set('week', weekStart);
    window.history.replaceState({}, '', next);
  }, [weekStart]);

  if (!ready) return <p className="ts-muted text-sm">Loading</p>;

  const projects = activeProjects(store);
  const days = weekDays(weekStart);
  const billed = billedEntryIds(store);
  const weekEntries = store.entries.filter((entry) => {
    const date = toLondonISODate(new Date(entry.startedAt));
    return date >= weekStart && date <= addDaysISO(weekStart, 6);
  });
  const weekMinutes = weekEntries.reduce((sum, entry) => sum + entryMinutes(entry), 0);
  const weekMoney = weekEntries.reduce((sum, entry) => {
    const project = projectById(store, entry.projectId);
    if (!project) return sum;
    return sum + amountForMinutes(entryMinutes(entry), project.hourlyRatePence);
  }, 0);

  return (
    <>
      <div className="ts-pagehead">
        <div>
          <p className="ts-kicker">Time</p>
          <h1 className="ts-title">{weekRangeLabel(weekStart)}</h1>
        </div>
        <div className="ts-actions">
          <button type="button" className="ts-btn" onClick={() => setWeekStart(addDaysISO(weekStart, -7))}>
            Prev
          </button>
          <button type="button" className="ts-btn" onClick={() => setWeekStart(startOfWeekISO(today))}>
            Today
          </button>
          <button type="button" className="ts-btn" onClick={() => setWeekStart(addDaysISO(weekStart, 7))}>
            Next
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="ts-card ts-panel">
          <h2 className="mb-2 text-lg font-semibold">Add a project first</h2>
          <p className="mb-5 max-w-md text-sm ts-muted">
            Create a client project with an hourly rate, then start a timer or log hours by hand.
          </p>
          <a href="/timesheet/projects" className="ts-btn ts-btn-primary">
            New project
          </a>
        </div>
      ) : (
        <div className="ts-week">
          <div className="ts-card ts-days overflow-hidden">
            {days.map((date) => {
              const heading = formatDayHeading(date);
              const isToday = date === today;
              const dayEntries = weekEntries
                .filter((entry) => toLondonISODate(new Date(entry.startedAt)) === date)
                .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
              const dayMinutes = dayEntries.reduce((sum, entry) => sum + entryMinutes(entry), 0);

              return (
                <section key={date} className="ts-day">
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <div>
                      <p className="ts-kicker" style={isToday ? { color: '#2563eb' } : undefined}>
                        {heading.weekday}
                      </p>
                      <p className="font-semibold">{heading.date}</p>
                    </div>
                    <p className="text-xs ts-muted">{dayMinutes ? formatMinutes(dayMinutes) : ''}</p>
                  </div>
                  {dayEntries.map((entry) => {
                    const project = projectById(store, entry.projectId);
                    const minutes = entryMinutes(entry);
                    const billedEntry = billed.has(entry.id);
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setEditing({ date, entry })}
                        className="ts-entry"
                      >
                        <p className="truncate text-sm font-medium">{project?.name ?? 'Project'}</p>
                        <p className="mt-1 text-xs ts-muted">
                          {entry.endedAt
                            ? `${formatClock(new Date(entry.startedAt))}–${formatClock(new Date(entry.endedAt))}`
                            : `${formatClock(new Date(entry.startedAt))}–now`}
                          {` · ${formatMinutes(minutes)}`}
                          {billedEntry ? ' · billed' : ''}
                        </p>
                        {entry.description ? (
                          <p className="mt-1 line-clamp-2 text-xs ts-muted">{entry.description}</p>
                        ) : null}
                        {showMoney && project ? (
                          <p className="mt-2 text-xs font-medium">
                            {formatMoney(amountForMinutes(minutes, project.hourlyRatePence), project.currency)}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                  <button type="button" className="ts-ghost" onClick={() => setEditing({ date })}>
                    + Add
                  </button>
                </section>
              );
            })}
          </div>
          <aside className="ts-rail">
            <TimerBar />
            <div className="ts-card ts-panel space-y-3">
              <p className="ts-kicker">This week</p>
              <p className="text-2xl font-semibold tracking-tight">{formatMinutes(weekMinutes)}</p>
              {showMoney ? (
                <p className="ts-badge">{formatMoney(weekMoney)}</p>
              ) : (
                <p className="text-sm ts-muted">Rates hidden</p>
              )}
            </div>
          </aside>
        </div>
      )}

      {editing ? <EntryEditor date={editing.date} entry={editing.entry} onClose={() => setEditing(null)} /> : null}
    </>
  );
}
