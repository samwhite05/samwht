import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { formatInvoiceDate, formatMinutes } from '@/lib/timesheet/dates';
import { formatMoney } from '@/lib/timesheet/money';
import { invoiceTotals, type Invoice, type Project, type Settings } from '@/lib/timesheet/store';

const navy = '#0B1F4B';
const accent = '#2F6BFF';
const label = '#7C9AE8';
const muted = '#6B7280';
const box = '#F3F5F9';

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingHorizontal: 40,
    paddingBottom: 32,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: navy,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  mark: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  markText: { color: '#fff', fontSize: 9, fontFamily: 'Helvetica-Bold', letterSpacing: 0.6 },
  brandName: { fontSize: 16, fontFamily: 'Helvetica-Bold', letterSpacing: 0.8, color: navy },
  brandSub: { fontSize: 8, color: muted, marginTop: 2 },
  invoiceTitle: { fontSize: 28, fontFamily: 'Times-Bold', color: navy, textAlign: 'right' },
  invoiceNumber: { fontSize: 12, fontFamily: 'Helvetica-Bold', color: accent, textAlign: 'right', marginTop: 6 },
  invoiceDate: { fontSize: 10, color: muted, textAlign: 'right', marginTop: 4 },
  cards: { flexDirection: 'row', marginBottom: 24 },
  card: { flex: 1, backgroundColor: box, borderRadius: 10, padding: 14 },
  cardGap: { width: 12 },
  kicker: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: label,
    marginBottom: 8,
  },
  name: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: navy, marginBottom: 2 },
  sub: { fontSize: 8, color: muted, marginBottom: 6 },
  line: { fontSize: 9, color: '#374151', lineHeight: 1.45 },
  tableHead: {
    flexDirection: 'row',
    backgroundColor: navy,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  tableHeadText: { color: '#fff', fontSize: 8, fontFamily: 'Helvetica-Bold', letterSpacing: 1.2 },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E8ECF3',
  },
  itemTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: navy, marginBottom: 3 },
  itemMeta: { fontSize: 8, color: muted, lineHeight: 1.4, maxWidth: 360 },
  itemAmt: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: navy },
  totals: { marginTop: 16, alignItems: 'flex-end' },
  totalRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 6, width: 240 },
  totalLabel: { width: 120, textAlign: 'right', color: muted, fontSize: 9, paddingRight: 16 },
  totalValue: { width: 100, textAlign: 'right', color: muted, fontSize: 9 },
  totalBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: 240,
    marginTop: 4,
    backgroundColor: navy,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  totalBarLabel: { color: '#fff', fontSize: 10 },
  totalBarValue: { color: '#fff', fontSize: 16, fontFamily: 'Times-Bold' },
  bank: { backgroundColor: box, borderRadius: 10, padding: 14, marginTop: 28 },
  bankCols: { flexDirection: 'row', marginTop: 10 },
  bankCol: { flex: 1, paddingRight: 8 },
  bankValue: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: navy, marginTop: 3 },
  bankAccent: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: accent, marginTop: 3 },
  disclaimer: { fontSize: 8, color: muted, marginTop: 16 },
  footerRule: { height: 1, backgroundColor: '#E8ECF3', marginTop: 14, marginBottom: 8 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  footerText: { fontSize: 7, color: muted },
});

function splitLines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function tradingLine(settings: Settings) {
  return [settings.tradingAs ? `trading as ${settings.tradingAs}` : '', settings.legalStatus]
    .filter(Boolean)
    .join(' · ');
}

export function InvoicePdf({
  invoice,
  project,
  settings,
}: {
  invoice: Invoice;
  project: Project;
  settings: Settings;
}) {
  const totals = invoiceTotals(invoice);
  const vatCharged = invoice.vatPercent > 0;
  const hasBank = Boolean(settings.bankAccountNumber || settings.bankSortCode || settings.paymentDetails);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.mark}>
              <Text style={styles.markText}>SW</Text>
            </View>
            <View>
              <Text style={styles.brandName}>{(settings.tradingAs || 'SW INC').toUpperCase()}</Text>
              <Text style={styles.brandSub}>
                {settings.name}
                {settings.legalStatus ? ` · ${settings.legalStatus}` : ''}
              </Text>
            </View>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>Invoice</Text>
            <Text style={styles.invoiceNumber}>{invoice.number}</Text>
            <Text style={styles.invoiceDate}>{formatInvoiceDate(invoice.issuedOn)}</Text>
          </View>
        </View>

        <View style={styles.cards}>
          <View style={styles.card}>
            <Text style={styles.kicker}>From</Text>
            <Text style={styles.name}>{settings.name}</Text>
            {tradingLine(settings) ? <Text style={styles.sub}>{tradingLine(settings)}</Text> : null}
            {splitLines(settings.address).map((line) => (
              <Text key={line} style={styles.line}>
                {line}
              </Text>
            ))}
            {settings.website ? <Text style={styles.line}>{settings.website}</Text> : null}
          </View>
          <View style={styles.cardGap} />
          <View style={styles.card}>
            <Text style={styles.kicker}>Bill to</Text>
            <Text style={styles.name}>{project.clientName}</Text>
            {project.clientCompanyNumber ? (
              <Text style={styles.sub}>Company number {project.clientCompanyNumber}</Text>
            ) : (
              <Text style={styles.sub}>{project.name}</Text>
            )}
            {splitLines(project.clientAddress).map((line) => (
              <Text key={line} style={styles.line}>
                {line}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.tableHead}>
          <Text style={[styles.tableHeadText, { flex: 1 }]}>Description</Text>
          <Text style={styles.tableHeadText}>Amount</Text>
        </View>
        {invoice.lines.map((line) => (
          <View key={line.id} style={styles.item} wrap={false}>
            <View style={{ flex: 1, paddingRight: 16 }}>
              <Text style={styles.itemTitle}>{line.description}</Text>
              <Text style={styles.itemMeta}>
                {[line.date ? formatInvoiceDate(line.date) : null, formatMinutes(line.minutes)]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            </View>
            <Text style={styles.itemAmt}>{formatMoney(line.amountPence, project.currency)}</Text>
          </View>
        ))}
        {invoice.notes ? (
          <View style={{ paddingHorizontal: 12, paddingTop: 10 }}>
            <Text style={styles.itemMeta}>{invoice.notes}</Text>
          </View>
        ) : null}

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatMoney(totals.net, project.currency)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>VAT</Text>
            <Text style={styles.totalValue}>
              {vatCharged ? formatMoney(totals.vat, project.currency) : 'Not applicable'}
            </Text>
          </View>
          <View style={styles.totalBar}>
            <Text style={styles.totalBarLabel}>Total</Text>
            <Text style={styles.totalBarValue}>{formatMoney(totals.gross, project.currency)}</Text>
          </View>
        </View>

        {hasBank ? (
          <View style={styles.bank} wrap={false}>
            <Text style={styles.kicker}>Bank details</Text>
            {settings.bankTransferLabel ? <Text style={styles.line}>{settings.bankTransferLabel}</Text> : null}
            {settings.bankAccountNumber || settings.bankSortCode ? (
              <View style={styles.bankCols}>
                <View style={styles.bankCol}>
                  <Text style={styles.kicker}>Beneficiary</Text>
                  <Text style={styles.bankValue}>{settings.bankBeneficiary || settings.name}</Text>
                </View>
                <View style={styles.bankCol}>
                  <Text style={styles.kicker}>Sort code</Text>
                  <Text style={styles.bankAccent}>{settings.bankSortCode}</Text>
                </View>
                <View style={styles.bankCol}>
                  <Text style={styles.kicker}>Account no.</Text>
                  <Text style={styles.bankAccent}>{settings.bankAccountNumber}</Text>
                </View>
                <View style={styles.bankCol}>
                  <Text style={styles.kicker}>Bank</Text>
                  <Text style={styles.bankValue}>{settings.bankName}</Text>
                  {splitLines(settings.bankAddress).map((line) => (
                    <Text key={line} style={styles.line}>
                      {line}
                    </Text>
                  ))}
                </View>
              </View>
            ) : (
              <Text style={[styles.line, { marginTop: 8 }]}>{settings.paymentDetails}</Text>
            )}
          </View>
        ) : null}

        <Text style={styles.disclaimer}>
          {vatCharged
            ? settings.vatNumber
              ? `VAT number ${settings.vatNumber}.`
              : ''
            : `VAT is not charged. ${settings.name}${settings.tradingAs ? ` trading as ${settings.tradingAs}` : ''} is not registered for VAT.`}
        </Text>
        <View style={styles.footerRule} />
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {settings.name}
            {settings.tradingAs ? ` trading as ${settings.tradingAs}` : ''}
            {splitLines(settings.address)[0] ? ` · ${splitLines(settings.address)[0]}` : ''}
          </Text>
          <Text style={styles.footerText}>
            {invoice.number} · {formatMoney(totals.gross, project.currency)}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
