import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { formatLongDate, formatMinutes } from '@/lib/timesheet/dates';
import { formatMoney } from '@/lib/timesheet/money';
import { invoiceTotals, type Invoice, type Project, type Settings } from '@/lib/timesheet/store';

const styles = StyleSheet.create({
  page: {
    padding: 48,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#0a0a09',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 24 },
  brand: { fontSize: 18, fontFamily: 'Helvetica-Bold', letterSpacing: -0.4 },
  label: { fontSize: 8, letterSpacing: 1.2, textTransform: 'uppercase', color: '#6b6b64', marginBottom: 6 },
  muted: { color: '#3d3d38' },
  rule: { height: 1, backgroundColor: '#0a0a0930', marginVertical: 18 },
  tableHead: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#0a0a0930', paddingBottom: 6, marginBottom: 8 },
  tableRow: { flexDirection: 'row', paddingVertical: 5 },
  colDesc: { width: '46%' },
  colHours: { width: '18%', textAlign: 'right' },
  colRate: { width: '18%', textAlign: 'right' },
  colAmt: { width: '18%', textAlign: 'right' },
  totals: { marginTop: 16, alignItems: 'flex-end' },
  totalLine: { flexDirection: 'row', gap: 24, marginBottom: 4 },
  totalValue: { width: 90, textAlign: 'right' },
  flame: { color: '#ff3b00' },
});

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

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.row}>
          <View>
            <Text style={styles.label}>From</Text>
            <Text style={styles.brand}>{settings.name}</Text>
            <Text style={styles.muted}>{settings.email}</Text>
            {settings.phone ? <Text style={styles.muted}>{settings.phone}</Text> : null}
            {settings.address ? <Text style={styles.muted}>{settings.address}</Text> : null}
            {settings.vatNumber ? <Text style={styles.muted}>VAT {settings.vatNumber}</Text> : null}
          </View>
          <View>
            <Text style={[styles.brand, { textAlign: 'right' }]}>Invoice</Text>
            <Text style={{ textAlign: 'right', marginTop: 8 }}>{invoice.number}</Text>
            <Text style={{ textAlign: 'right', marginTop: 4 }}>Issued {formatLongDate(invoice.issuedOn)}</Text>
            <Text style={{ textAlign: 'right' }}>Due {formatLongDate(invoice.dueOn)}</Text>
          </View>
        </View>

        <View style={styles.rule} />

        <View>
          <Text style={styles.label}>Bill to</Text>
          <Text>{project.clientName}</Text>
          {project.clientEmail ? <Text style={styles.muted}>{project.clientEmail}</Text> : null}
          {project.clientAddress ? <Text style={styles.muted}>{project.clientAddress}</Text> : null}
          <Text style={{ marginTop: 8 }}>{project.name}</Text>
        </View>

        <View style={styles.rule} />

        <View style={styles.tableHead}>
          <Text style={styles.colDesc}>Description</Text>
          <Text style={styles.colHours}>Hours</Text>
          <Text style={styles.colRate}>Rate</Text>
          <Text style={styles.colAmt}>Amount</Text>
        </View>
        {invoice.lines.map((line) => (
          <View key={line.id} style={styles.tableRow}>
            <Text style={styles.colDesc}>{line.description}</Text>
            <Text style={styles.colHours}>{formatMinutes(line.minutes)}</Text>
            <Text style={styles.colRate}>{formatMoney(line.ratePence, project.currency)}</Text>
            <Text style={styles.colAmt}>{formatMoney(line.amountPence, project.currency)}</Text>
          </View>
        ))}

        <View style={styles.totals}>
          <View style={styles.totalLine}>
            <Text>Subtotal</Text>
            <Text style={styles.totalValue}>{formatMoney(totals.net, project.currency)}</Text>
          </View>
          {invoice.vatPercent > 0 ? (
            <View style={styles.totalLine}>
              <Text>VAT {invoice.vatPercent}%</Text>
              <Text style={styles.totalValue}>{formatMoney(totals.vat, project.currency)}</Text>
            </View>
          ) : null}
          <View style={styles.totalLine}>
            <Text style={{ fontFamily: 'Helvetica-Bold' }}>Total due</Text>
            <Text style={[styles.totalValue, { fontFamily: 'Helvetica-Bold' }]}>
              {formatMoney(totals.gross, project.currency)}
            </Text>
          </View>
        </View>

        {invoice.notes ? (
          <View style={{ marginTop: 28 }}>
            <Text style={styles.label}>Notes</Text>
            <Text>{invoice.notes}</Text>
          </View>
        ) : null}

        {settings.paymentDetails ? (
          <View style={{ marginTop: 28 }}>
            <Text style={styles.label}>Payment</Text>
            <Text>{settings.paymentDetails}</Text>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
