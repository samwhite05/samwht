'use client';

import { useEffect, useState } from 'react';
import { elapsedClock } from '@/lib/timesheet/dates';
import { amountForMinutes, formatMoney } from '@/lib/timesheet/money';
import {
  activeProjects,
  entryMinutes,
  projectById,
  runningEntry,
  startTimer,
  stopRunning,
} from '@/lib/timesheet/store';
import { useTimesheet } from './provider';

export function TimerBar() {
  const { store, update, showMoney } = useTimesheet();
  const running = runningEntry(store);
  const projects = activeProjects(store);
  const [projectId, setProjectId] = useState(projects[0]?.id ?? '');
  const [description, setDescription] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!projectId && projects[0]) setProjectId(projects[0].id);
  }, [projectId, projects]);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (projects.length === 0) return null;

  const project = running ? projectById(store, running.projectId) : projectById(store, projectId);
  const minutes = running ? entryMinutes(running, now) : 0;

  return (
    <section className="ts-card ts-panel">
      {running && project ? (
        <div className="ts-timer-running">
          <div>
            <p className="ts-kicker">Running</p>
            <p className="text-3xl font-semibold tabular-nums tracking-tight" style={{ color: '#2563eb' }}>
              {elapsedClock(running.startedAt, now)}
            </p>
            <p className="mt-1 text-sm ts-muted">
              {project.name}
              {running.description ? ` · ${running.description}` : ''}
              {showMoney
                ? ` · ${formatMoney(amountForMinutes(minutes, project.hourlyRatePence), project.currency)}`
                : ''}
            </p>
          </div>
          <button type="button" className="ts-btn ts-btn-primary" onClick={() => update(stopRunning)}>
            Stop timer
          </button>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!projectId) return;
            update((current) => startTimer(current, projectId, description));
            setDescription('');
          }}
        >
          <p className="ts-kicker">Timer</p>
          <div className="ts-timer-row">
            <label className="ts-field">
              <span>Project</span>
              <select className="ts-input" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
                {projects.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="ts-field">
              <span>What are you doing</span>
              <input
                className="ts-input"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Optional note"
              />
            </label>
            <button type="submit" className="ts-btn ts-btn-primary">
              Start timer
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
