import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Row, Column, Heading,
} from '@react-email/components'

interface InvoiceEmailProps {
  ownerName: string
  cleanerName: string
  propertyNickname: string
  dateOfClean: string
  invoiceNumber: number
  amount: string
  lineItems: { description: string; amount: number }[]
  payNowUrl: string | null
  pdfUrl: string | null
  bankBsb?: string | null
  bankAccount?: string | null
}

export function InvoiceEmail({
  ownerName,
  cleanerName,
  propertyNickname,
  dateOfClean,
  invoiceNumber,
  amount,
  lineItems,
  payNowUrl,
  pdfUrl,
  bankBsb,
  bankAccount,
}: InvoiceEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: '-apple-system, sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: '32px 16px' }}>
          <Section style={{ backgroundColor: '#ffffff', borderRadius: 16, padding: 32, border: '1px solid #e5e7eb' }}>
            <Heading style={{ color: '#0f766e', fontSize: 24, margin: '0 0 8px' }}>
              Invoice #{invoiceNumber}
            </Heading>
            <Text style={{ color: '#6b7280', margin: '0 0 24px' }}>
              Clean at <strong>{propertyNickname}</strong> on {dateOfClean}
            </Text>

            <Hr style={{ borderColor: '#e5e7eb', margin: '0 0 24px' }} />

            <Text style={{ color: '#374151', margin: '0 0 4px' }}>Hi {ownerName},</Text>
            <Text style={{ color: '#374151', margin: '0 0 24px' }}>
              {cleanerName} has completed a clean and submitted their invoice.
            </Text>

            {/* Line items */}
            <Section style={{ backgroundColor: '#f9fafb', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              {lineItems.map((item, i) => (
                <Row key={i} style={{ marginBottom: 8 }}>
                  <Column style={{ color: '#6b7280' }}>{item.description}</Column>
                  <Column style={{ textAlign: 'right', fontWeight: 'bold' }}>${item.amount.toFixed(2)}</Column>
                </Row>
              ))}
              <Hr style={{ borderColor: '#d1fae5', margin: '12px 0 8px' }} />
              <Row>
                <Column style={{ fontWeight: 'bold', color: '#111827' }}>Total due (AUD)</Column>
                <Column style={{ textAlign: 'right', fontWeight: 'bold', fontSize: 18, color: '#0f766e' }}>
                  {amount}
                </Column>
              </Row>
            </Section>

            {payNowUrl && (
              <Section style={{ textAlign: 'center', marginBottom: 16 }}>
                <Button
                  href={payNowUrl}
                  style={{
                    backgroundColor: '#14b8a6',
                    color: '#fff',
                    padding: '14px 32px',
                    borderRadius: 12,
                    fontWeight: 'bold',
                    fontSize: 16,
                    textDecoration: 'none',
                  }}
                >
                  Pay Now
                </Button>
              </Section>
            )}

            {bankBsb && bankAccount && (
              <Section style={{ backgroundColor: '#f0fdf9', borderRadius: 8, padding: 12, marginBottom: 16 }}>
                <Text style={{ color: '#374151', fontWeight: 'bold', margin: '0 0 4px' }}>Bank transfer</Text>
                <Text style={{ color: '#6b7280', margin: 0 }}>BSB: {bankBsb} · Account: {bankAccount}</Text>
              </Section>
            )}

            {pdfUrl && (
              <Text style={{ color: '#6b7280', fontSize: 13, textAlign: 'center', margin: '16px 0 0' }}>
                <a href={pdfUrl} style={{ color: '#0f766e' }}>Download invoice PDF</a>
              </Text>
            )}
          </Section>

          <Text style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12, marginTop: 24 }}>
            AirClean Manager &middot; You&apos;re receiving this because you&apos;re registered as a property owner.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
