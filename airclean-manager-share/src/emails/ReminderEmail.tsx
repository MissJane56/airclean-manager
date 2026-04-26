import { Html, Head, Body, Container, Section, Text, Heading, Hr } from '@react-email/components'

interface ReminderEmailProps {
  cleanerName: string
  propertyNickname: string
  propertyAddress: string
  checkoutDate: string
  ownerName: string
  ownerMobile: string
  reminderType: 'day_before' | 'checkout_day'
}

export function ReminderEmail({
  cleanerName,
  propertyNickname,
  propertyAddress,
  checkoutDate,
  ownerName,
  ownerMobile,
  reminderType,
}: ReminderEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: '-apple-system, sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: '32px 16px' }}>
          <Section style={{ backgroundColor: '#ffffff', borderRadius: 16, padding: 32, border: '1px solid #e5e7eb' }}>
            <Heading style={{ color: '#0f766e', fontSize: 22, margin: '0 0 20px' }}>
              {reminderType === 'day_before' ? '🗓️ Clean reminder for tomorrow' : '🧹 Your clean is now active'}
            </Heading>
            <Text style={{ color: '#374151', marginBottom: 16 }}>Hi {cleanerName},</Text>

            {reminderType === 'day_before' ? (
              <Text style={{ color: '#374151', lineHeight: 1.6 }}>
                Reminder: You have a clean scheduled <strong>tomorrow</strong> at{' '}
                <strong>{propertyNickname}</strong>, {propertyAddress}. Checkout is at{' '}
                <strong>10 AM</strong>. If you have any issues with availability, please contact the
                owner immediately:{' '}
                <strong>{ownerName}</strong> — <strong>{ownerMobile}</strong>.
              </Text>
            ) : (
              <Text style={{ color: '#374151', lineHeight: 1.6 }}>
                Your clean is now active at <strong>{propertyNickname}</strong>,{' '}
                {propertyAddress}. Please open AirClean Manager to log your clean report.
              </Text>
            )}

            <Hr style={{ borderColor: '#e5e7eb', margin: '24px 0' }} />

            <Section style={{ backgroundColor: '#f0fdf9', borderRadius: 8, padding: 16 }}>
              <Text style={{ fontWeight: 'bold', color: '#0f766e', margin: '0 0 8px' }}>Property details</Text>
              <Text style={{ color: '#374151', margin: '0 0 4px' }}><strong>{propertyNickname}</strong></Text>
              <Text style={{ color: '#6b7280', margin: '0 0 4px' }}>{propertyAddress}</Text>
              <Text style={{ color: '#374151', margin: '0 0 4px' }}>Checkout: <strong>{checkoutDate}</strong></Text>
              <Text style={{ color: '#374151', margin: 0 }}>Owner: {ownerName} · {ownerMobile}</Text>
            </Section>
          </Section>
          <Text style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12, marginTop: 24 }}>
            AirClean Manager
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
