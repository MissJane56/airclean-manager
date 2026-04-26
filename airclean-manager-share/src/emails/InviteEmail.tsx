import { Html, Head, Body, Container, Section, Text, Button, Heading } from '@react-email/components'

interface InviteEmailProps {
  propertyNickname: string
  ownerName: string
  inviteUrl: string
}

export function InviteEmail({ propertyNickname, ownerName, inviteUrl }: InviteEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f9fafb', fontFamily: '-apple-system, sans-serif' }}>
        <Container style={{ maxWidth: 600, margin: '0 auto', padding: '32px 16px' }}>
          <Section style={{ backgroundColor: '#ffffff', borderRadius: 16, padding: 32, border: '1px solid #e5e7eb' }}>
            <Heading style={{ color: '#0f766e', fontSize: 22, margin: '0 0 16px' }}>
              You&apos;ve been invited to clean a property!
            </Heading>
            <Text style={{ color: '#374151', lineHeight: 1.6, marginBottom: 24 }}>
              <strong>{ownerName}</strong> has invited you to clean{' '}
              <strong>{propertyNickname}</strong> using AirClean Manager.
            </Text>
            <Text style={{ color: '#6b7280', marginBottom: 24 }}>
              Click the button below to create your account and set your rates.
            </Text>
            <Section style={{ textAlign: 'center' }}>
              <Button
                href={inviteUrl}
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
                Accept invite & register
              </Button>
            </Section>
            <Text style={{ color: '#9ca3af', fontSize: 12, textAlign: 'center', marginTop: 24 }}>
              This link expires after use. If you didn&apos;t expect this, you can safely ignore it.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
