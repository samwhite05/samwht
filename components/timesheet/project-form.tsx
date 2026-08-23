'use client';

import { useState } from 'react';
import { parsePoundsToPence, penceToPoundsInput } from '@/lib/timesheet/money';
import { upsertProject, type Project } from '@/lib/timesheet/store';
import { useTimesheet } from './provider';

type Props = {
  project?: Project;
  onDone?: (id: string) => void;
};

export function ProjectForm({ project, onDone }: Props) {
  const { store, update, showMoney } = useTimesheet();
  const [name, setName] = useState(project?.name ?? '');
  const [clientName, setClientName] = useState(project?.clientName ?? '');
  const [clientEmail, setClientEmail] = useState(project?.clientEmail ?? '');
  const [clientAddress, setClientAddress] = useState(project?.clientAddress ?? '');
  const [clientCompanyNumber, setClientCompanyNumber] = useState(project?.clientCompanyNumber ?? '');
  const [rate, setRate] = useState(project ? penceToPoundsInput(project.hourlyRatePence) : '');
  const [currency, setCurrency] = useState(project?.currency ?? store.settings.defaultCurrency);
  const [notes, setNotes] = useState(project?.notes ?? '');

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const id = project?.id ?? crypto.randomUUID();
        update((current) =>
          upsertProject(current, {
            id,
            name,
            clientName,
            clientEmail,
            clientAddress,
            clientCompanyNumber,
            hourlyRatePence: parsePoundsToPence(rate),
            currency,
            notes,
          }),
        );
        onDone?.(id);
      }}
    >
      <label className="ts-field">
        <span>Project name</span>
        <input className="ts-input" value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label className="ts-field">
        <span>Client</span>
        <input className="ts-input" value={clientName} onChange={(event) => setClientName(event.target.value)} required />
      </label>
      <label className="ts-field">
        <span>Client email</span>
        <input className="ts-input" value={clientEmail} onChange={(event) => setClientEmail(event.target.value)} />
      </label>
      <label className="ts-field">
        <span>Company number</span>
        <input
          className="ts-input"
          value={clientCompanyNumber}
          onChange={(event) => setClientCompanyNumber(event.target.value)}
        />
      </label>
      <label className="ts-field">
        <span>Client address</span>
        <textarea className="ts-input min-h-24" value={clientAddress} onChange={(event) => setClientAddress(event.target.value)} />
      </label>
      {showMoney ? (
        <div className="grid gap-5 md:grid-cols-2">
          <label className="ts-field">
            <span>Hourly rate</span>
            <input
              className="ts-input"
              inputMode="decimal"
              placeholder="0.00"
              value={rate}
              onChange={(event) => setRate(event.target.value)}
              required
            />
          </label>
          <label className="ts-field">
            <span>Currency</span>
            <select className="ts-input" value={currency} onChange={(event) => setCurrency(event.target.value)}>
              {['GBP', 'EUR', 'USD'].map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
          </label>
        </div>
      ) : null}
      <label className="ts-field">
        <span>Notes</span>
        <textarea className="ts-input min-h-24" value={notes} onChange={(event) => setNotes(event.target.value)} />
      </label>
      <button type="submit" className="ts-btn ts-btn-primary">
        {project ? 'Save project' : 'Create project'}
      </button>
    </form>
  );
}
