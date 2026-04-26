import { Html, Head, Body, Container, Section, Text, Heading, Hr } from '@react-email/components'

interface ReceiptEmailProps {
  recipientName: string
  invoiceNumber: number
  amount: string
  propertyNickname: string
  dateOfClean: string
  paidAt: string
  isOwner: boolean
  otherPartyName: string
}

export function ReceiptEmail({
  recipientName, invoiceNumber, amount, propertyNickname,
  dateOfClean, paidAt, isOwner, otherPartyName,
}: ReceiptEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: '-apple-system, sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: '32px 16px' }}>
          <Section style={{ backgroundColor: '#ffffff', borderRadius: 16, padding: 32, border: '1px solid #e5e7eb' }}>
            <Heading style={{ color: '#16a34a', fontSize: 22, margin: '0 0 16px' }}>
              ✅ Payment confirmed
            </Heading>
            <Text style={{ color: '#374151', marginBottom: 16 }}>Hi {recipientName},</Text>
            <Text style={{ color: '#374151', lineHeight: 1.6 }}>
              {isOwner
                ? `Payment of ${amount} to ${otherPartyName} has been recorded.`
                : `${otherPartyName} has confirmed payment of ${amount} for your invoice.`}
            </Text>
            <Hr style={{ borderColor: '#e5e7eb', margin: '20px 0' }} />
            <Section style={{ backgroundColor: '#f0fdf9', borderRadius: 8, padding: 16 }}>
              <Text style={{ color: '#374151', margin: '0 0 4px' }}>Invoice <strong>#{invoiceNumber}</strong></Text>
              <Text style={{ color: '#374151', margin: '0 0 4px' }}>Property: {propertyNickname}</Text>
              <Text style={{ color: '#374151', margin: '0 0 4px' }}>Date of clean: {dateOfClean}</Text>
              <Text style={{ color: '#374151', margin: '0 0 4px' }}>Amount: <strong>{amount}</strong></Text>
              <Text style={{ color: '#6b7280', margin: 0, fontSize: 12 }}>Paid at: {paidAt}</Text>
            </Section>
          </Section>
          <Text style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12, marginTop: 24 }}>AirClean Manager</Text>
        </Container>
      </Body>
    </Html>
  )
}
