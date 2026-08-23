'use client';

import Link from 'next/link';
import { useTimesheet } from '@/components/timesheet/provider';
import { formatLongDate, formatMinutes } from '@/lib/timesheet/dates';
import { formatMoney } from '@/lib/timesheet/money';
import { invoiceTotals, projectById } from '@/lib/timesheet/store';

export default function InvoicesPage() {
  const { store, ready, showMoney } = useTimesheet();

  if (!ready) return <p className="text-sm ts-muted">Loading</p>;

  return (
    <>
      <div className="ts-pagehead">
        <div>
          <p className="ts-kicker">Billing</p>
          <h1 className="ts-title">Invoices</h1>
        </div>
        <Link href="/timesheet/invoices/new" className="ts-btn ts-btn-primary">
          New invoice
        </Link>
      </div>
      {store.invoices.length === 0 ? (
        <div className="ts-card ts-panel">
          <p className="ts-muted">No invoices yet. Create one from a project’s unbilled time.</p>
        </div>
      ) : (
        <div className="ts-card ts-list">
          {store.invoices.map((invoice) => {
            const project = projectById(store, invoice.projectId);
            const totals = invoiceTotals(invoice);
            return (
              <Link key={invoice.id} href={`/timesheet/invoices/${invoice.id}`}>
                <span className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
                  <span>
                    <span className="block font-semibold">{invoice.number}</span>
                    <span className="text-sm ts-muted">
                      {project?.name} · {project?.clientName} · {formatLongDate(invoice.issuedOn)}
                    </span>
                  </span>
                  <span className="text-sm ts-muted">
                    {formatMinutes(totals.minutes)}
                    {showMoney && project ? ` · ${formatMoney(totals.gross, project.currency)}` : ''}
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
