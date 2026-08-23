'use client';

import { useRef } from 'react';
import { MoneyToggle } from '@/components/timesheet/money-toggle';
import { useTimesheet } from '@/components/timesheet/provider';
import { downloadText } from '@/lib/timesheet/download';
import { parseImportedStore, updateSettings } from '@/lib/timesheet/store';

export default function SettingsPage() {
  const { store, ready, update, replace } = useTimesheet();
  const fileRef = useRef<HTMLInputElement>(null);
  const settings = store.settings;

  if (!ready) return <p className="text-sm ts-muted">Loading</p>;

  function patch<K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) {
    update((current) => updateSettings(current, { ...current.settings, [key]: value }));
  }

  return (
    <>
      <p className="ts-kicker">Account</p>
      <h1 className="ts-title mb-8">Settings</h1>
      <form className="ts-card ts-panel max-w-xl space-y-5" onSubmit={(event) => event.preventDefault()}>
        <label className="ts-field">
          <span>Name</span>
          <input className="ts-input" value={settings.name} onChange={(event) => patch('name', event.target.value)} />
        </label>
        <label className="ts-field">
          <span>Email</span>
          <input className="ts-input" value={settings.email} onChange={(event) => patch('email', event.target.value)} />
        </label>
        <label className="ts-field">
          <span>Phone</span>
          <input className="ts-input" value={settings.phone} onChange={(event) => patch('phone', event.target.value)} />
        </label>
        <label className="ts-field">
          <span>Address</span>
          <textarea className="ts-input min-h-24" value={settings.address} onChange={(event) => patch('address', event.target.value)} />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="ts-field">
            <span>VAT number</span>
            <input className="ts-input" value={settings.vatNumber} onChange={(event) => patch('vatNumber', event.target.value)} />
          </label>
          <label className="ts-field">
            <span>VAT %</span>
            <input
              className="ts-input"
              inputMode="numeric"
              value={String(settings.vatPercent)}
              onChange={(event) => patch('vatPercent', Number(event.target.value) || 0)}
            />
          </label>
        </div>
        <label className="ts-field">
          <span>Payment details</span>
          <textarea
            className="ts-input min-h-24"
            value={settings.paymentDetails}
            onChange={(event) => patch('paymentDetails', event.target.value)}
          />
        </label>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="ts-field">
            <span>Invoice prefix</span>
            <input className="ts-input" value={settings.invoicePrefix} onChange={(event) => patch('invoicePrefix', event.target.value)} />
          </label>
          <label className="ts-field">
            <span>Next invoice number</span>
            <input
              className="ts-input"
              inputMode="numeric"
              value={String(settings.nextInvoiceNumber)}
              onChange={(event) => patch('nextInvoiceNumber', Math.max(1, Number(event.target.value) || 1))}
            />
          </label>
        </div>
      </form>

      <div className="ts-card ts-panel mt-6 max-w-xl">
        <p className="ts-kicker">Backup</p>
        <p className="mb-5 text-sm ts-muted">
          Time lives in this browser. Export a JSON copy if you switch machines, then import it there.
        </p>
        <div className="ts-actions">
          <button
            type="button"
            className="ts-btn ts-btn-primary"
            onClick={() => downloadText('samwht-timesheet.json', JSON.stringify(store, null, 2), 'application/json')}
          >
            Export JSON
          </button>
          <button type="button" className="ts-btn" onClick={() => fileRef.current?.click()}>
            Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (!file) return;
              const parsed = parseImportedStore(await file.text());
              if (!parsed) {
                alert('That file is not a valid timesheet backup.');
                return;
              }
              if (!confirm('Replace all timesheet data on this browser with the backup?')) return;
              replace(parsed);
            }}
          />
        </div>
      </div>

      <div className="mt-10 max-w-xl">
        <MoneyToggle />
      </div>
    </>
  );
}
