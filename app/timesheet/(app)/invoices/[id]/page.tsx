'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { pdf } from '@react-pdf/renderer';
import { InvoicePdf } from '@/components/timesheet/invoice-pdf';
import { useTimesheet } from '@/components/timesheet/provider';
import { formatLongDate, formatMinutes } from '@/lib/timesheet/dates';
import { downloadPdf } from '@/lib/timesheet/download';
import { formatMoney } from '@/lib/timesheet/money';
import { deleteInvoice, invoiceTotals, projectById } from '@/lib/timesheet/store';

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { store, ready, showMoney, update } = useTimesheet();
  const invoice = store.invoices.find((item) => item.id === id);
  const project = invoice ? projectById(store, invoice.projectId) : undefined;

  if (!ready) return <p className="text-sm ts-muted">Loading</p>;
  if (!invoice || !project) return <p className="ts-muted">Invoice not found.</p>;

  const totals = invoiceTotals(invoice);

  return (
    <>
      <p className="ts-kicker">
        <Link href="/timesheet/invoices">Invoices</Link>
      </p>
      <div className="ts-pagehead">
        <div>
          <h1 className="ts-title">{invoice.number}</h1>
          <p className="mt-2 ts-muted">
            {project.name} · {project.clientName}
          </p>
        </div>
        <p className="text-sm ts-muted">
          {formatMinutes(totals.minutes)}
          {showMoney ? ` · ${formatMoney(totals.gross, project.currency)}` : ''}
        </p>
      </div>

      <div className="ts-actions ts-no-print mb-6">
        <button
          type="button"
          className="ts-btn ts-btn-primary"
          onClick={async () => {
            const blob = await pdf(
              <InvoicePdf invoice={invoice} project={project} settings={store.settings} />,
            ).toBlob();
            await downloadPdf(`${invoice.number}.pdf`, blob);
          }}
        >
          Download PDF
        </button>
        <button type="button" className="ts-btn" onClick={() => window.print()}>
          Print
        </button>
        <button
          type="button"
          className="ts-btn"
          onClick={() => {
            if (!confirm('Delete this invoice? Time entries stay, but they become unbilled again.')) return;
            update((current) => deleteInvoice(current, invoice.id));
            router.push('/timesheet/invoices');
          }}
        >
          Delete
        </button>
      </div>

      <section className="ts-card ts-panel max-w-3xl">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div>
            <p className="ts-kicker">From</p>
            <p className="text-xl font-semibold tracking-tight">{store.settings.name}</p>
            <p className="text-sm ts-muted">{store.settings.email}</p>
            {store.settings.address ? (
              <p className="whitespace-pre-line text-sm ts-muted">{store.settings.address}</p>
            ) : null}
          </div>
          <div className="md:text-right">
            <p className="text-xl font-semibold tracking-tight">Invoice</p>
            <p className="mt-2 text-sm">{invoice.number}</p>
            <p className="text-sm ts-muted">Issued {formatLongDate(invoice.issuedOn)}</p>
            <p className="text-sm ts-muted">Due {formatLongDate(invoice.dueOn)}</p>
          </div>
        </div>
        <div className="my-8 h-px" style={{ background: '#e5e7eb' }} />
        <div>
          <p className="ts-kicker">Bill to</p>
          <p>{project.clientName}</p>
          {project.clientAddress ? (
            <p className="whitespace-pre-line text-sm ts-muted">{project.clientAddress}</p>
          ) : null}
        </div>
        <div className="mt-8">
          {invoice.lines.map((line) => (
            <div key={line.id} className="flex items-baseline justify-between gap-4 border-b py-3" style={{ borderColor: '#e5e7eb' }}>
              <p className="text-sm">{line.description}</p>
              <p className="shrink-0 text-sm ts-muted">
                {formatMinutes(line.minutes)}
                {showMoney ? ` · ${formatMoney(line.amountPence, project.currency)}` : ''}
              </p>
            </div>
          ))}
        </div>
        {showMoney ? (
          <div className="mt-6 space-y-2 text-right">
            <p>Subtotal {formatMoney(totals.net, project.currency)}</p>
            {invoice.vatPercent > 0 ? (
              <p>
                VAT {invoice.vatPercent}% {formatMoney(totals.vat, project.currency)}
              </p>
            ) : null}
            <p className="text-xl font-semibold tracking-tight">Total {formatMoney(totals.gross, project.currency)}</p>
          </div>
        ) : (
          <p className="mt-6 text-sm ts-muted">Rates hidden</p>
        )}
        {invoice.notes ? <p className="mt-8 text-sm ts-muted">{invoice.notes}</p> : null}
        {store.settings.paymentDetails ? (
          <div className="mt-8">
            <p className="ts-kicker">Payment</p>
            <p className="whitespace-pre-line text-sm">{store.settings.paymentDetails}</p>
          </div>
        ) : null}
      </section>
    </>
  );
}
