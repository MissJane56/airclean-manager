import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { LineItem } from '@/types'

const styles = StyleSheet.create({
  page: { padding: 48, fontFamily: 'Helvetica', fontSize: 11, color: '#1a1a1a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  title: { fontSize: 28, fontFamily: 'Helvetica-Bold', color: '#0f766e' },
  subtitle: { fontSize: 11, color: '#6b7280', marginTop: 4 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  label: { color: '#6b7280' },
  value: { fontFamily: 'Helvetica-Bold' },
  divider: { borderBottom: 1, borderColor: '#e5e7eb', marginVertical: 12 },
  lineItemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTop: 2, borderColor: '#0f766e', marginTop: 4 },
  totalLabel: { fontSize: 13, fontFamily: 'Helvetica-Bold' },
  totalValue: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: '#0f766e' },
  paymentBox: { backgroundColor: '#f0fdf9', padding: 16, borderRadius: 8, marginTop: 20 },
  paymentTitle: { fontFamily: 'Helvetica-Bold', marginBottom: 6 },
  footer: { position: 'absolute', bottom: 32, left: 48, right: 48, textAlign: 'center', fontSize: 9, color: '#9ca3af' },
})

interface InvoicePDFProps {
  invoiceNumber: number
  dateOfClean: string
  propertyAddress: string
  propertyNickname: string
  cleanerBusinessName: string
  cleanerAbn: string | null
  ownerInvoicingName: string
  lineItems: LineItem[]
  total: number
  dueDate: string
  paymentOptions: {
    stripeLink?: string | null
    paypalLink?: string | null
    zaiLink?: string | null
    bankBsb?: string | null
    bankAccount?: string | null
  }
}

export function InvoicePDF({
  invoiceNumber,
  dateOfClean,
  propertyAddress,
  propertyNickname,
  cleanerBusinessName,
  cleanerAbn,
  ownerInvoicingName,
  lineItems,
  total,
  dueDate,
  paymentOptions,
}: InvoicePDFProps) {
  const hasBankTransfer = paymentOptions.bankBsb && paymentOptions.bankAccount

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>INVOICE</Text>
            <Text style={styles.subtitle}>#{invoiceNumber}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 12 }}>AirClean Manager</Text>
            <Text style={styles.subtitle}>Date: {dateOfClean}</Text>
            <Text style={styles.subtitle}>Due: {dueDate}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Parties */}
        <View style={{ flexDirection: 'row', gap: 32, marginBottom: 24 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>From</Text>
            <Text style={{ fontFamily: 'Helvetica-Bold' }}>{cleanerBusinessName}</Text>
            {cleanerAbn && <Text style={styles.label}>ABN: {cleanerAbn}</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>To</Text>
            <Text style={{ fontFamily: 'Helvetica-Bold' }}>{ownerInvoicingName}</Text>
          </View>
        </View>

        {/* Property */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Property</Text>
          <Text style={{ fontFamily: 'Helvetica-Bold' }}>{propertyNickname}</Text>
          <Text style={styles.label}>{propertyAddress}</Text>
        </View>

        <View style={styles.divider} />

        {/* Line items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Charges</Text>
          {lineItems.map((item, i) => (
            <View key={i} style={styles.lineItemRow}>
              <Text style={{ flex: 1 }}>{item.description}</Text>
              <Text style={{ fontFamily: 'Helvetica-Bold' }}>${item.amount.toFixed(2)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Due (AUD)</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Payment */}
        <View style={styles.paymentBox}>
          <Text style={styles.paymentTitle}>Payment options</Text>
          {paymentOptions.stripeLink && (
            <Text style={styles.label}>Stripe: {paymentOptions.stripeLink}</Text>
          )}
          {paymentOptions.paypalLink && (
            <Text style={styles.label}>PayPal: {paymentOptions.paypalLink}</Text>
          )}
          {paymentOptions.zaiLink && (
            <Text style={styles.label}>Zai: {paymentOptions.zaiLink}</Text>
          )}
          {hasBankTransfer && (
            <Text style={styles.label}>
              Bank transfer — BSB: {paymentOptions.bankBsb} · Account: {paymentOptions.bankAccount}
            </Text>
          )}
          {!paymentOptions.stripeLink && !paymentOptions.paypalLink && !paymentOptions.zaiLink && !hasBankTransfer && (
            <Text style={styles.label}>Contact your cleaner for payment details.</Text>
          )}
        </View>

        <Text style={styles.footer}>
          Generated by AirClean Manager · Payment due {dueDate} · Thank you for your business
        </Text>
      </Page>
    </Document>
  )
}
