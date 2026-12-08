export type PortalRole = "admin" | "teacher" | "parent" | "adult"

export type DocStatus = "missing" | "submitted" | "verified"

export type InsuranceTier = "none" | "basic" | "cfar"

export type DepartureCityPrice = {
  city: string
  priceUsd: number
}

export type PaymentMilestone = {
  id: string
  label: string
  dueDate: string
  amountUsd: number
}

export type Trip = {
  id: string
  title: string
  audience: "youth" | "adult"
  theme: string
  startDate: string
  endDate: string
  durationLabel: string
  depositUsd: number
  cityPricing: DepartureCityPrice[]
  milestones: PaymentMilestone[]
  travefyItineraryUrl: string
  travefyFormUrl: string
  status: "open" | "waitlist" | "closed"
}

export type TeacherGroup = {
  id: string
  tripId: string
  groupCode: string
  schoolName: string
  teacherFirstName: string
  teacherLastName: string
  teacherEmail: string
  teacherPhone: string
  targetSpots: number
  createdAt: string
}

export type GuardianInfo = {
  relation: string
  firstName: string
  middleName: string
  lastName: string
  email: string
  phone: string
}

export type TravelerDocs = {
  passport: DocStatus
  medicalRelease: DocStatus
  behavioralContract: DocStatus
}

export type Traveler = {
  id: string
  tripId: string
  groupId?: string
  type: "student" | "adult"
  firstName: string
  middleName: string
  lastName: string
  gender: string
  dob: string
  email: string
  phone: string
  departureCity: string
  totalPriceUsd: number
  amountPaidUsd: number
  nextDueDate: string
  insuranceTier: InsuranceTier
  addOnMerch: boolean
  addOnActivity: boolean
  docs: TravelerDocs
  guardian?: GuardianInfo
  schoolName?: string
  teacherName?: string
  registeredAt: string
}

export type EmailAutomation = {
  id: string
  name: string
  description: string
  triggerLabel: string
  category: "payment" | "docs" | "insurance" | "trip_prep"
  enabled: boolean
  lastRunAt: string
  sentCount: number
  templateSubject: string
  templateBody: string
}

export type EmailLog = {
  id: string
  sentAt: string
  subject: string
  audienceLabel: string
  recipientCount: number
  tripTitle: string
  type: "automated" | "manual"
}
