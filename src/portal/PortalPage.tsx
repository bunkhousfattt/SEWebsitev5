import { useState } from "react"
import { SiteFooter, SiteHeader } from "../SiteChrome"
import AdminPanel from "./AdminPanel"
import {
  INITIAL_AUTOMATIONS,
  INITIAL_EMAIL_LOGS,
  INITIAL_GROUPS,
  INITIAL_TRAVELERS,
  INITIAL_TRIPS,
} from "./mockData"
import TeacherPortal from "./TeacherPortal"
import TravelerPortal from "./TravelerPortal"
import type {
  DocStatus,
  EmailAutomation,
  EmailLog,
  PortalRole,
  TeacherGroup,
  Traveler,
  Trip,
} from "./types"

const NEXT_DOC_STATUS: Record<DocStatus, DocStatus> = {
  missing: "submitted",
  submitted: "verified",
  verified: "missing",
}

export default function PortalPage() {
  const [role, setRole] = useState<PortalRole>("admin")
  const [travefyBridgeMode, setTravefyBridgeMode] = useState(true)

  // Shared live prototype state across all 4 user views
  const [trips, setTrips] = useState<Trip[]>(INITIAL_TRIPS)
  const [groups, setGroups] = useState<TeacherGroup[]>(INITIAL_GROUPS)
  const [travelers, setTravelers] = useState<Traveler[]>(INITIAL_TRAVELERS)
  const [automations, setAutomations] =
    useState<EmailAutomation[]>(INITIAL_AUTOMATIONS)
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>(INITIAL_EMAIL_LOGS)

  const handleCycleDocStatus = (
    travelerId: string,
    docKey: "passport" | "medicalRelease" | "behavioralContract",
  ) => {
    setTravelers((prev) =>
      prev.map((t) =>
        t.id === travelerId
          ? {
              ...t,
              docs: {
                ...t.docs,
                [docKey]: NEXT_DOC_STATUS[t.docs[docKey]],
              },
            }
          : t,
      ),
    )
  }

  const handleMarkDocSubmitted = (
    travelerId: string,
    docKey: "passport" | "medicalRelease" | "behavioralContract",
  ) => {
    setTravelers((prev) =>
      prev.map((t) =>
        t.id === travelerId
          ? {
              ...t,
              docs: {
                ...t.docs,
                [docKey]: "submitted",
              },
            }
          : t,
      ),
    )
  }

  const handleRecordPayment = (travelerId: string, amountUsd: number) => {
    setTravelers((prev) =>
      prev.map((t) => {
        if (t.id !== travelerId) return t
        const updatedPaid = Math.min(t.totalPriceUsd, t.amountPaidUsd + amountUsd)
        const paidInFull = updatedPaid >= t.totalPriceUsd
        return {
          ...t,
          amountPaidUsd: updatedPaid,
          nextDueDate: paidInFull ? "Paid in full" : "2027-05-15",
        }
      }),
    )
  }

  const handleAddTrip = (trip: Trip) => {
    setTrips((prev) => [trip, ...prev])
  }

  const handleCreateGroup = (group: TeacherGroup) => {
    setGroups((prev) => [group, ...prev])
  }

  const handleRegisterTraveler = (traveler: Traveler) => {
    setTravelers((prev) => [traveler, ...prev])
  }

  const handleToggleAutomation = (automationId: string) => {
    setAutomations((prev) =>
      prev.map((a) =>
        a.id === automationId
          ? {
              ...a,
              enabled: !a.enabled,
              lastRunAt: !a.enabled ? "Scheduled" : "Paused",
            }
          : a,
      ),
    )
  }

  const handleSendManualEmail = (log: EmailLog) => {
    setEmailLogs((prev) => [log, ...prev])
  }

  const roleCards: { id: PortalRole; label: string; subtitle: string }[] = [
    {
      id: "admin",
      label: "SE Admin Panel",
      subtitle: "Staff dashboard, emails & 6 CSV manifests",
    },
    {
      id: "teacher",
      label: "Teacher / Group Leader",
      subtitle: "Create youth group & view student roster",
    },
    {
      id: "parent",
      label: "Parent Portal",
      subtitle: "Sign up a kid, milestones & forms",
    },
    {
      id: "adult",
      label: "Adult Traveler",
      subtitle: "Join adult trips & manage payments",
    },
  ]

  return (
    <main className="min-h-screen bg-[#fdfbf7]">
      <SiteHeader active="portal" />

      {/* Interactive Demo Switcher Header */}
      <section className="border-b border-[#e5ebe8] bg-[#14251c] text-white">
        <div className="mx-auto max-w-7xl px-6 py-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-[#d95d39] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
                Interactive Frontend Prototype — Ready for Supabase &amp; Stripe
              </span>
              <h1
                className="font-extrabold tracking-tight text-white"
                style={{
                  maxWidth: "none",
                  margin: "10px 0 4px",
                  fontSize: "clamp(24px, 3vw, 32px)",
                  lineHeight: 1.15,
                  textTransform: "none",
                }}
              >
                Scholastic Expeditions Operations &amp; Traveler Portal
              </h1>
              <p className="mb-0 max-w-3xl text-sm text-white/75">
                Switch between all 4 user roles below to test the live end-to-end flow. Creating a school group, signing up a student, paying a milestone, or toggling form status updates every view and CSV manifest immediately.
              </p>
            </div>
            <a
              className="rounded-md border border-white/25 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/10"
              href="#home"
            >
              ← Back to Public Website
            </a>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {roleCards.map((card) => (
              <button
                className={`cursor-pointer rounded-lg border px-4 py-3 text-left transition ${
                  role === card.id
                    ? "border-[#d95d39] bg-white text-[#14251c] shadow-sm"
                    : "border-white/15 bg-white/5 text-white hover:bg-white/10"
                }`}
                key={card.id}
                onClick={() => setRole(card.id)}
                type="button"
              >
                <div className="text-sm font-extrabold">{card.label}</div>
                <div
                  className={`mt-0.5 text-xs ${
                    role === card.id ? "text-[#52655b]" : "text-white/70"
                  }`}
                >
                  {card.subtitle}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Active Role Content */}
      <section className="mx-auto max-w-7xl px-6 py-8">
        {role === "admin" && (
          <AdminPanel
            automations={automations}
            emailLogs={emailLogs}
            groups={groups}
            onAddTrip={handleAddTrip}
            onCycleDocStatus={handleCycleDocStatus}
            onRecordPayment={handleRecordPayment}
            onSendManualEmail={handleSendManualEmail}
            onToggleAutomation={handleToggleAutomation}
            onToggleTravefyBridge={() => setTravefyBridgeMode((v) => !v)}
            travefyBridgeMode={travefyBridgeMode}
            travelers={travelers}
            trips={trips}
          />
        )}

        {role === "teacher" && (
          <TeacherPortal
            groups={groups}
            onCreateGroup={handleCreateGroup}
            travefyBridgeMode={travefyBridgeMode}
            travelers={travelers}
            trips={trips}
          />
        )}

        {role === "parent" && (
          <TravelerPortal
            groups={groups}
            key="parent"
            mode="parent"
            onMakeStripeDemoPayment={handleRecordPayment}
            onMarkDocSubmitted={handleMarkDocSubmitted}
            onRegisterTraveler={handleRegisterTraveler}
            travefyBridgeMode={travefyBridgeMode}
            travelers={travelers}
            trips={trips}
          />
        )}

        {role === "adult" && (
          <TravelerPortal
            groups={groups}
            key="adult"
            mode="adult"
            onMakeStripeDemoPayment={handleRecordPayment}
            onMarkDocSubmitted={handleMarkDocSubmitted}
            onRegisterTraveler={handleRegisterTraveler}
            travefyBridgeMode={travefyBridgeMode}
            travelers={travelers}
            trips={trips}
          />
        )}
      </section>

      <SiteFooter />
    </main>
  )
}
