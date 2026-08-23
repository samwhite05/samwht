'use client';

import { useState } from 'react';
import { formatClock, londonParts } from '@/lib/timesheet/dates';
import {
  activeProjects,
  billedEntryIds,
  deleteEntry,
  saveEntry,
  type Entry,
} from '@/lib/timesheet/store';
import { useTimesheet } from './provider';

type Props = {
  date: string;
  entry?: Entry;
  onClose: () => void;
};

export function EntryEditor({ date, entry, onClose }: Props) {
  const { store, update } = useTimesheet();
  const projects = activeProjects(store);
  const billed = entry ? billedEntryIds(store).has(entry.id) : false;
  const startParts = entry ? londonParts(new Date(entry.startedAt)) : { date, time: '09:00' };
  const endParts = entry?.endedAt ? londonParts(new Date(entry.endedAt)) : { date, time: '17:00' };

  const [projectId, setProjectId] = useState(entry?.projectId ?? projects[0]?.id ?? '');
  const [description, setDescription] = useState(entry?.description ?? '');
  const [startTime, setStartTime] = useState(startParts.time);
  const [endTime, setEndTime] = useState(endParts.time);
  const [hours, setHours] = useState('');

  if (projects.length === 0) return null;

  return (
    <div className="ts-modal" onClick={onClose}>
      <form
        className="ts-card ts-panel w-full max-w-lg"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault();
          if (billed) return;
          update((current) =>
            saveEntry(current, {
              id: entry?.id,
              projectId,
              description,
              date,
              startTime,
              endTime: hours ? undefined : endTime,
              hours: hours ? Number(hours) : undefined,
            }),
          );
          onClose();
        }}
      >
        <p className="ts-kicker">{entry ? 'Edit entry' : 'Add entry'}</p>
        <h2 className="mb-6 text-2xl font-semibold tracking-tight">{date}</h2>
        {billed ? <p className="mb-6 text-sm ts-muted">This entry is already on an invoice, so it is locked.</p> : null}
        <div className="space-y-4">
          <label className="ts-field">
            <span>Project</span>
            <select
              className="ts-input"
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              disabled={billed}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>
          <label className="ts-field">
            <span>Description</span>
            <input
              className="ts-input"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={billed}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="ts-field">
              <span>Start</span>
              <input
                type="time"
                className="ts-input"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                disabled={billed}
              />
            </label>
            <label className="ts-field">
              <span>End</span>
              <input
                type="time"
                className="ts-input"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                disabled={billed || Boolean(hours)}
              />
            </label>
          </div>
          <label className="ts-field">
            <span>Or duration in hours</span>
            <input
              className="ts-input"
              inputMode="decimal"
              placeholder="e.g. 2.5"
              value={hours}
              onChange={(event) => setHours(event.target.value)}
              disabled={billed}
            />
          </label>
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          {entry && !billed ? (
            <button
              type="button"
              className="ts-ghost"
              onClick={() => {
                if (!confirm('Delete this entry?')) return;
                update((current) => deleteEntry(current, entry.id));
                onClose();
              }}
            >
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="ts-actions">
            <button type="button" className="ts-btn" onClick={onClose}>
              Close
            </button>
            {billed ? null : (
              <button type="submit" className="ts-btn ts-btn-primary">
                Save
              </button>
            )}
          </div>
        </div>
        {entry ? <p className="sr-only">{formatClock(new Date(entry.startedAt))}</p> : null}
      </form>
    </div>
  );
}
