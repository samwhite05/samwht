'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { pdf } from '@react-pdf/renderer';
import { InvoicePdf } from '@/components/timesheet/invoice-pdf';
import { useTimesheet } from '@/components/timesheet/provider';
import { formatInvoiceDate, formatMinutes } from '@/lib/timesheet/dates';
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

      <section className="inv">
        <div className="inv-head">
          <div className="inv-brand">
            <span className="inv-mark">SW</span>
            <div>
              <p className="inv-brand-name">{(store.settings.tradingAs || 'SW Inc').toUpperCase()}</p>
              <p className="inv-brand-sub">
                {store.settings.name}
                {store.settings.legalStatus ? ` · ${store.settings.legalStatus}` : ''}
              </p>
            </div>
          </div>
          <div className="inv-meta">
            <p className="inv-title">Invoice</p>
            <p className="inv-number">{invoice.number}</p>
            <p className="inv-date">{formatInvoiceDate(invoice.issuedOn)}</p>
          </div>
        </div>

        <div className="inv-cards">
          <div className="inv-card">
            <p className="inv-kicker">From</p>
            <p className="inv-name">{store.settings.name}</p>
            <p className="inv-sub">
              {[store.settings.tradingAs ? `trading as ${store.settings.tradingAs}` : '', store.settings.legalStatus]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {store.settings.address ? (
              <p className="inv-lines">{store.settings.address}</p>
            ) : null}
            {store.settings.website ? <p className="inv-lines">{store.settings.website}</p> : null}
          </div>
          <div className="inv-card">
            <p className="inv-kicker">Bill to</p>
            <p className="inv-name">{project.clientName}</p>
            <p className="inv-sub">
              {project.clientCompanyNumber ? `Company number ${project.clientCompanyNumber}` : project.name}
            </p>
            {project.clientAddress ? <p className="inv-lines">{project.clientAddress}</p> : null}
          </div>
        </div>

        <div className="inv-table-head">
          <span>Description</span>
          <span>Amount</span>
        </div>
        {invoice.lines.map((line) => (
          <div key={line.id} className="inv-item">
            <div>
              <p className="inv-item-title">{line.description}</p>
              <p className="inv-item-meta">
                {[line.date ? formatInvoiceDate(line.date) : null, formatMinutes(line.minutes)]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            {showMoney ? <p className="inv-item-amt">{formatMoney(line.amountPence, project.currency)}</p> : null}
          </div>
        ))}
        {invoice.notes ? <p className="inv-notes">{invoice.notes}</p> : null}

        {showMoney ? (
          <div className="inv-totals">
            <div className="inv-total-row">
              <span>Subtotal</span>
              <span>{formatMoney(totals.net, project.currency)}</span>
            </div>
            <div className="inv-total-row">
              <span>VAT</span>
              <span>{invoice.vatPercent > 0 ? formatMoney(totals.vat, project.currency) : 'Not applicable'}</span>
            </div>
            <div className="inv-total-bar">
              <span>Total</span>
              <span>{formatMoney(totals.gross, project.currency)}</span>
            </div>
          </div>
        ) : null}

        {store.settings.bankAccountNumber || store.settings.paymentDetails ? (
          <div className="inv-bank">
            <p className="inv-kicker">Bank details</p>
            {store.settings.bankTransferLabel ? <p className="inv-sub">{store.settings.bankTransferLabel}</p> : null}
            {store.settings.bankAccountNumber ? (
              <div className="inv-bank-grid">
                <div>
                  <p className="inv-kicker">Beneficiary</p>
                  <p className="inv-name">{store.settings.bankBeneficiary || store.settings.name}</p>
                </div>
                <div>
                  <p className="inv-kicker">Sort code</p>
                  <p className="inv-accent">{store.settings.bankSortCode}</p>
                </div>
                <div>
                  <p className="inv-kicker">Account no.</p>
                  <p className="inv-accent">{store.settings.bankAccountNumber}</p>
                </div>
                <div>
                  <p className="inv-kicker">Bank</p>
                  <p className="inv-name">{store.settings.bankName}</p>
                  {store.settings.bankAddress ? <p className="inv-lines">{store.settings.bankAddress}</p> : null}
                </div>
              </div>
            ) : (
              <p className="inv-lines">{store.settings.paymentDetails}</p>
            )}
          </div>
        ) : null}

        <p className="inv-disclaimer">
          {invoice.vatPercent > 0
            ? store.settings.vatNumber
              ? `VAT number ${store.settings.vatNumber}.`
              : ''
            : `VAT is not charged. ${store.settings.name}${store.settings.tradingAs ? ` trading as ${store.settings.tradingAs}` : ''} is not registered for VAT.`}
        </p>
      </section>
    </>
  );
}
