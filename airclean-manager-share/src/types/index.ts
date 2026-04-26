export type Role = 'owner' | 'cleaner' | 'admin'
export type CleanStatus = 'scheduled' | 'reminded' | 'in_progress' | 'complete'
export type InvoiceStatus = 'unpaid' | 'paid' | 'overdue'
export type RateType = 'hourly' | 'fixed'
export type PropertyCleanerStatus = 'pending' | 'approved' | 'declined'
export type NotificationChannel = 'email' | 'inapp' | 'sms'
export type PreferredContact = 'sms' | 'email' | 'app'

export interface Profile {
  id: string
  role: Role
  full_name: string
  email: string
  mobile: string | null
  created_at: string
}

export interface Owner {
  id: string
  invoicing_name: string
}

export interface Cleaner {
  id: string
  business_name: string
  abn: string | null
  address: string | null
  preferred_contact: PreferredContact | null
  stripe_link: string | null
  paypal_link: string | null
  zai_link: string | null
  bank_bsb: string | null
  bank_account: string | null
}

export interface Property {
  id: string
  owner_id: string
  nickname: string
  address: string
  airbnb_url: string | null
  ical_url: string
  last_synced_at: string | null
  sync_error: string | null
  created_at: string
}

export interface ExtraCharge {
  label: string
  amount: number
}

export interface PropertyCleaner {
  id: string
  property_id: string
  cleaner_id: string
  status: PropertyCleanerStatus
  rate_type: RateType | null
  rate_amount: number | null
  linen_included: boolean
  linen_fee: number | null
  extra_charges: ExtraCharge[]
  created_at: string
}

export interface Booking {
  id: string
  property_id: string
  guest_name: string | null
  checkin_date: string
  checkout_date: string
  source: string
  raw_uid: string | null
  created_at: string
}

export interface CleanReport {
  cleanliness_rating: 1 | 2 | 3 | 4 | 5
  bins_taken_out: boolean
  dishes_status: 'yes' | 'no' | 'na'
  property_tidy: boolean
  breakages_reported: boolean
  breakages_notes: string
  additional_notes: string
}

export interface Clean {
  id: string
  booking_id: string | null
  property_id: string
  cleaner_id: string
  status: CleanStatus
  report: CleanReport | null
  arrival_time: string | null
  departure_time: string | null
  photos: string[]
  created_at: string
}

export interface LineItem {
  description: string
  amount: number
}

export interface Invoice {
  id: string
  invoice_number: number
  clean_id: string
  owner_id: string
  cleaner_id: string
  amount: number
  line_items: LineItem[]
  status: InvoiceStatus
  pdf_url: string | null
  due_date: string | null
  paid_at: string | null
  created_at: string
}

export interface Notification {
  id: string
  recipient_id: string
  type: string
  message: string
  read: boolean
  sent_at: string
  channel: NotificationChannel
}

export interface Invite {
  id: string
  property_id: string
  invited_by: string
  email: string
  token: string
  used: boolean
  created_at: string
}

// Joined/enriched types used in UI

export interface PropertyWithOwner extends Property {
  owners: Owner & { profiles: Profile }
}

export interface CleanWithDetails extends Clean {
  properties: Property
  cleaners: Cleaner & { profiles: Profile }
  bookings: Booking | null
}

export interface InvoiceWithDetails extends Invoice {
  cleans: CleanWithDetails
  owners: Owner & { profiles: Profile }
  cleaners: Cleaner & { profiles: Profile }
}
