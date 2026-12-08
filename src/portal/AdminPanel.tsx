import { type FormEvent, useMemo, useState } from "react"
import { downloadCsv, formatUsd, isPaymentOverdue } from "./csv"
import { INSURANCE_PRICES } from "./mockData"
import type {
  DocStatus,
  EmailAutomation,
  EmailLog,
  TeacherGroup,
  Traveler,
  Trip,
} from "./types"

type AdminTab = "overview" | "trips" | "travelers" | "emails" | "reports"

type ReportType =
  | "program"
  | "travel"
  | "insurance"
  | "payments"
  | "students"
  | "email_list"

type AdminPanelProps = {
  trips: Trip[]
  groups: TeacherGroup[]
  travelers: Traveler[]
  automations: EmailAutomation[]
  emailLogs: EmailLog[]
  travefyBridgeMode: boolean
  onToggleTravefyBridge: () => void
  onCycleDocStatus: (
    travelerId: string,
    docKey: "passport" | "medicalRelease" | "behavioralContract",
  ) => void
  onRecordPayment: (travelerId: string, amountUsd: number) => void
  onAddTrip: (trip: Trip) => void
  onToggleAutomation: (automationId: string) => void
  onSendManualEmail: (log: EmailLog) => void
}

const DOC_STYLE: Record<DocStatus, string> = {
  verified: "bg-emerald-100 text-emerald-900 border-emerald-200",
  submitted: "bg-amber-100 text-amber-900 border-amber-200",
  missing: "bg-rose-100 text-rose-900 border-rose-200",
}

const DOC_LABEL: Record<DocStatus, string> = {
  verified: "Verified",
  submitted: "Submitted",
  missing: "Missing",
}

export default function AdminPanel({
  trips,
  groups,
  travelers,
  automations,
  emailLogs,
  travefyBridgeMode,
  onToggleTravefyBridge,
  onCycleDocStatus,
  onRecordPayment,
  onAddTrip,
  onToggleAutomation,
  onSendManualEmail,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview")
  const [tripFilter, setTripFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<
    "all" | "overdue" | "missing_docs" | "students" | "adults"
  >("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTravelerId, setSelectedTravelerId] = useState<string | null>(
    null,
  )
  const [toast, setToast] = useState<string | null>(null)

  // New trip quick-create state
  const [showNewTripForm, setShowNewTripForm] = useState(false)
  const [newTripTitle, setNewTripTitle] = useState("")
  const [newTripAudience, setNewTripAudience] = useState<"youth" | "adult">(
    "youth",
  )
  const [newTripTheme, setNewTripTheme] = useState("Environment")
  const [newTripStart, setNewTripStart] = useState("2027-07-15")
  const [newTripEnd, setNewTripEnd] = useState("2027-07-23")
  const [newTripPrice, setNewTripPrice] = useState("3500")
  const [newTripDeposit, setNewTripDeposit] = useState("500")
  const [newTripTravefyUrl, setNewTripTravefyUrl] = useState("")

  // Filtered email composer state
  const [blastAudience, setBlastAudience] = useState<
    "parents" | "teachers" | "adults" | "overdue" | "missing_docs"
  >("parents")
  const [blastTripId, setBlastTripId] = useState<string>("all")
  const [blastSubject, setBlastSubject] = useState(
    "Important Update for Your Upcoming Scholastic Expeditions Trip",
  )
  const [blastMessage, setBlastMessage] = useState(
    "Hello! Please log in to your portal to review your upcoming payment milestone and travel forms. Reply to this email anytime if you have questions.",
  )
  const [expandedAutoId, setExpandedAutoId] = useState<string | null>(
    "auto-payment-due",
  )

  // Reports state
  const [activeReport, setActiveReport] = useState<ReportType>("program")
  const [reportTripFilter, setReportTripFilter] = useState<string>("all")
  const [emailListFilter, setEmailListFilter] = useState<
    "all" | "parents" | "teachers" | "adults" | "overdue" | "missing_docs"
  >("parents")

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current))
    }, 3400)
  }

  const tripMap = useMemo(
    () => new Map(trips.map((t) => [t.id, t])),
    [trips],
  )

  const metrics = useMemo(() => {
    const totalCollected = travelers.reduce((s, t) => s + t.amountPaidUsd, 0)
    const totalExpected = travelers.reduce((s, t) => s + t.totalPriceUsd, 0)
    const overdueCount = travelers.filter((t) =>
      isPaymentOverdue(t.nextDueDate, t.totalPriceUsd - t.amountPaidUsd),
    ).length
    const missingDocsCount = travelers.filter(
      (t) =>
        t.docs.passport === "missing" ||
        t.docs.medicalRelease === "missing" ||
        t.docs.behavioralContract === "missing",
    ).length
    return {
      totalTravelers: travelers.length,
      totalCollected,
      totalBalance: totalExpected - totalCollected,
      overdueCount,
      missingDocsCount,
    }
  }, [travelers])

  const filteredTravelers = useMemo(() => {
    return travelers.filter((t) => {
      if (tripFilter !== "all" && t.tripId !== tripFilter) return false
      const balance = t.totalPriceUsd - t.amountPaidUsd
      if (statusFilter === "overdue" && !isPaymentOverdue(t.nextDueDate, balance)) {
        return false
      }
      if (
        statusFilter === "missing_docs" &&
        t.docs.passport !== "missing" &&
        t.docs.medicalRelease !== "missing" &&
        t.docs.behavioralContract !== "missing"
      ) {
        return false
      }
      if (statusFilter === "students" && t.type !== "student") return false
      if (statusFilter === "adults" && t.type !== "adult") return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const hay = `${t.firstName} ${t.lastName} ${t.email} ${t.schoolName || ""} ${t.teacherName || ""} ${t.guardian?.firstName || ""} ${t.guardian?.lastName || ""}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [travelers, tripFilter, statusFilter, searchQuery])

  const selectedTraveler = useMemo(
    () => travelers.find((t) => t.id === selectedTravelerId) || null,
    [travelers, selectedTravelerId],
  )

  const getRecipientsForFilter = (
    audience: "all" | "parents" | "teachers" | "adults" | "overdue" | "missing_docs",
    tFilter: string,
  ) => {
    const scopedTravelers =
      tFilter === "all"
        ? travelers
        : travelers.filter((t) => t.tripId === tFilter)
    const scopedGroups =
      tFilter === "all"
        ? groups
        : groups.filter((g) => g.tripId === tFilter)

    const list: { name: string; email: string; role: string; trip: string }[] = []
    const seen = new Set<string>()

    const pushUnique = (item: {
      name: string
      email: string
      role: string
      trip: string
    }) => {
      if (!item.email || seen.has(item.email.toLowerCase())) return
      seen.add(item.email.toLowerCase())
      list.push(item)
    }

    if (audience === "teachers" || audience === "all") {
      scopedGroups.forEach((g) =>
        pushUnique({
          name: `${g.teacherFirstName} ${g.teacherLastName}`,
          email: g.teacherEmail,
          role: `Teacher (${g.schoolName})`,
          trip: tripMap.get(g.tripId)?.title || g.tripId,
        }),
      )
    }

    if (audience === "parents" || audience === "all") {
      scopedTravelers
        .filter((t) => t.type === "student" && t.guardian)
        .forEach((t) =>
          pushUnique({
            name: `${t.guardian!.firstName} ${t.guardian!.lastName}`,
            email: t.guardian!.email,
            role: `Parent of ${t.firstName} ${t.lastName}`,
            trip: tripMap.get(t.tripId)?.title || t.tripId,
          }),
        )
    }

    if (audience === "adults" || audience === "all") {
      scopedTravelers
        .filter((t) => t.type === "adult")
        .forEach((t) =>
          pushUnique({
            name: `${t.firstName} ${t.lastName}`,
            email: t.email,
            role: "Adult Traveler",
            trip: tripMap.get(t.tripId)?.title || t.tripId,
          }),
        )
    }

    if (audience === "overdue") {
      scopedTravelers
        .filter((t) =>
          isPaymentOverdue(t.nextDueDate, t.totalPriceUsd - t.amountPaidUsd),
        )
        .forEach((t) => {
          const email = t.type === "student" && t.guardian ? t.guardian.email : t.email
          const name =
            t.type === "student" && t.guardian
              ? `${t.guardian.firstName} ${t.guardian.lastName} (for ${t.firstName})`
              : `${t.firstName} ${t.lastName}`
          pushUnique({
            name,
            email,
            role: "Overdue Payment",
            trip: tripMap.get(t.tripId)?.title || t.tripId,
          })
        })
    }

    if (audience === "missing_docs") {
      scopedTravelers
        .filter(
          (t) =>
            t.docs.passport === "missing" ||
            t.docs.medicalRelease === "missing" ||
            t.docs.behavioralContract === "missing",
        )
        .forEach((t) => {
          const email = t.type === "student" && t.guardian ? t.guardian.email : t.email
          const name =
            t.type === "student" && t.guardian
              ? `${t.guardian.firstName} ${t.guardian.lastName} (for ${t.firstName})`
              : `${t.firstName} ${t.lastName}`
          pushUnique({
            name,
            email,
            role: "Missing Forms",
            trip: tripMap.get(t.tripId)?.title || t.tripId,
          })
        })
    }

    return list
  }

  const blastRecipients = useMemo(
    () => getRecipientsForFilter(blastAudience, blastTripId),
    [blastAudience, blastTripId, travelers, groups, tripMap],
  )

  const reportEmailRecipients = useMemo(
    () => getRecipientsForFilter(emailListFilter, reportTripFilter),
    [emailListFilter, reportTripFilter, travelers, groups, tripMap],
  )

  const reportTravelers = useMemo(
    () =>
      reportTripFilter === "all"
        ? travelers
        : travelers.filter((t) => t.tripId === reportTripFilter),
    [travelers, reportTripFilter],
  )

  const handleCreateTrip = (e: FormEvent) => {
    e.preventDefault()
    if (!newTripTitle.trim()) return
    const base = Math.max(500, Number(newTripPrice) || 3500)
    const dep = Math.max(100, Number(newTripDeposit) || 500)
    const remainder = Math.max(0, base - dep)
    const half = Math.round(remainder / 2)

    const created: Trip = {
      id: `trip-custom-${Date.now()}`,
      title: newTripTitle.trim(),
      audience: newTripAudience,
      theme: newTripTheme,
      startDate: newTripStart,
      endDate: newTripEnd,
      durationLabel: "Custom Duration",
      depositUsd: dep,
      cityPricing: [
        { city: "San Francisco (SFO)", priceUsd: base },
        { city: "Los Angeles (LAX)", priceUsd: base + 50 },
        { city: "New York (JFK)", priceUsd: base + 140 },
        { city: "Chicago (ORD)", priceUsd: base + 120 },
      ],
      milestones: [
        { id: `m-${Date.now()}-1`, label: "Registration Deposit", dueDate: "2027-02-01", amountUsd: dep },
        { id: `m-${Date.now()}-2`, label: "Second Payment", dueDate: "2027-04-01", amountUsd: half },
        { id: `m-${Date.now()}-3`, label: "Final Balance", dueDate: "2027-06-01", amountUsd: remainder - half },
      ],
      travefyItineraryUrl:
        newTripTravefyUrl.trim() || "https://travefy.com/trip/demo-itinerary",
      travefyFormUrl: "https://travefy.com/forms/demo-intake",
      status: "open",
    }

    onAddTrip(created)
    setNewTripTitle("")
    setNewTripTravefyUrl("")
    setShowNewTripForm(false)
    showToast(`Added "${created.title}" — now available across Teacher, Parent & Adult portals!`)
  }

  const handleSendBlast = (e: FormEvent) => {
    e.preventDefault()
    if (blastRecipients.length === 0) {
      showToast("No recipients match this filter right now.")
      return
    }
    const audienceNames: Record<typeof blastAudience, string> = {
      parents: "Parents Only",
      teachers: "Teachers Only",
      adults: "Adult Travelers Only",
      overdue: "Overdue Payments Only",
      missing_docs: "Missing Forms Only",
    }
    onSendManualEmail({
      id: `log-${Date.now()}`,
      sentAt: "Just now",
      subject: blastSubject,
      audienceLabel: audienceNames[blastAudience],
      recipientCount: blastRecipients.length,
      tripTitle:
        blastTripId === "all"
          ? "All Active Trips"
          : tripMap.get(blastTripId)?.title || "Selected Trip",
      type: "manual",
    })
    showToast(`Queued demo email to ${blastRecipients.length} recipient(s) via Resend!`)
  }

  const handleDownloadReport = () => {
    const dateStamp = new Date().toISOString().slice(0, 10)
    if (activeReport === "program") {
      downloadCsv(
        `SE-program-manifest-${dateStamp}.csv`,
        ["Program", "Traveler", "Type", "School / Group", "Teacher", "Departure City", "Paid", "Balance Due", "Forms Complete"],
        reportTravelers.map((t) => [
          tripMap.get(t.tripId)?.title || t.tripId,
          `${t.firstName} ${t.lastName}`,
          t.type,
          t.schoolName || "Independent Adult",
          t.teacherName || "-",
          t.departureCity,
          t.amountPaidUsd,
          t.totalPriceUsd - t.amountPaidUsd,
          t.docs.passport === "verified" &&
          t.docs.medicalRelease === "verified" &&
          t.docs.behavioralContract === "verified"
            ? "Yes"
            : "Incomplete",
        ]),
      )
    } else if (activeReport === "travel") {
      downloadCsv(
        `SE-travel-manifest-${dateStamp}.csv`,
        ["Program", "Legal First", "Middle", "Legal Last", "Gender", "Date of Birth", "Departure City", "Passport Status", "Phone"],
        reportTravelers.map((t) => [
          tripMap.get(t.tripId)?.title || t.tripId,
          t.firstName,
          t.middleName,
          t.lastName,
          t.gender,
          t.dob,
          t.departureCity,
          DOC_LABEL[t.docs.passport],
          t.phone,
        ]),
      )
    } else if (activeReport === "insurance") {
      downloadCsv(
        `SE-insurance-manifest-${dateStamp}.csv`,
        ["Program", "Trip Dates", "Traveler", "DOB", "Protection Plan", "Plan Cost (USD)", "Email"],
        reportTravelers.map((t) => {
          const trip = tripMap.get(t.tripId)
          return [
            trip?.title || t.tripId,
            trip ? `${trip.startDate} to ${trip.endDate}` : "",
            `${t.firstName} ${t.lastName}`,
            t.dob,
            INSURANCE_PRICES[t.insuranceTier].label,
            INSURANCE_PRICES[t.insuranceTier].priceUsd,
            t.type === "student" && t.guardian ? t.guardian.email : t.email,
          ]
        }),
      )
    } else if (activeReport === "payments") {
      const scopedTrips =
        reportTripFilter === "all"
          ? trips
          : trips.filter((tr) => tr.id === reportTripFilter)
      downloadCsv(
        `SE-payments-by-program-${dateStamp}.csv`,
        ["Program", "Audience", "Enrolled", "Total Expected (USD)", "Collected (USD)", "Remaining Balance (USD)", "Overdue Accounts"],
        scopedTrips.map((tr) => {
          const enrolled = travelers.filter((t) => t.tripId === tr.id)
          const expected = enrolled.reduce((s, t) => s + t.totalPriceUsd, 0)
          const collected = enrolled.reduce((s, t) => s + t.amountPaidUsd, 0)
          const overdue = enrolled.filter((t) =>
            isPaymentOverdue(t.nextDueDate, t.totalPriceUsd - t.amountPaidUsd),
          ).length
          return [tr.title, tr.audience, enrolled.length, expected, collected, expected - collected, overdue]
        }),
      )
    } else if (activeReport === "students") {
      const students = reportTravelers.filter((t) => t.type === "student")
      downloadCsv(
        `SE-student-list-${dateStamp}.csv`,
        ["Program", "Student Name", "School", "Teacher", "Guardian Name", "Relation", "Guardian Email", "Guardian Phone", "Medical Release", "Behavioral Contract"],
        students.map((t) => [
          tripMap.get(t.tripId)?.title || t.tripId,
          `${t.firstName} ${t.lastName}`,
          t.schoolName || "",
          t.teacherName || "",
          t.guardian ? `${t.guardian.firstName} ${t.guardian.lastName}` : "",
          t.guardian?.relation || "",
          t.guardian?.email || "",
          t.guardian?.phone || "",
          DOC_LABEL[t.docs.medicalRelease],
          DOC_LABEL[t.docs.behavioralContract],
        ]),
      )
    } else {
      downloadCsv(
        `SE-email-list-${emailListFilter}-${dateStamp}.csv`,
        ["Name", "Email", "Role / Reason", "Program"],
        reportEmailRecipients.map((r) => [r.name, r.email, r.role, r.trip]),
      )
    }
    showToast("CSV downloaded — ready to open in Excel or Google Sheets.")
  }

  const tabs: { id: AdminTab; label: string; badge?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "trips", label: "Trips & Groups", badge: trips.length },
    {
      id: "travelers",
      label: "Travelers & Forms",
      badge: metrics.missingDocsCount + metrics.overdueCount,
    },
    { id: "emails", label: "Automated Emails" },
    { id: "reports", label: "6 Reports & Manifests" },
  ]

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 rounded-lg border border-[#14251c]/20 bg-[#14251c] px-4 py-3 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Admin Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5ebe8] pb-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              className={`cursor-pointer rounded-md px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-[#14251c] text-white shadow-xs"
                  : "border border-[#e5ebe8] bg-white text-[#14251c] hover:bg-[#f2f5f3]"
              }`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              type="button"
            >
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-xs font-bold ${
                    activeTab === tab.id
                      ? "bg-[#d95d39] text-white"
                      : "bg-[#f3ece8] text-[#b44424]"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <button
          className="cursor-pointer rounded-md border border-[#d95d39]/40 bg-[#fff7f4] px-3.5 py-2 text-xs font-bold text-[#b44424] transition hover:bg-[#ffede6]"
          onClick={onToggleTravefyBridge}
          type="button"
        >
          {travefyBridgeMode
            ? "Mode: Year 1 Travefy Bridge (Click to preview Year 2 Standalone)"
            : "Mode: Year 2 Standalone — Zero Travefy (Click to switch back)"}
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Travefy transition explainer banner */}
          <div className="rounded-xl border border-[#d7e5dc] bg-[#f4faf6] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <p className="mb-1 text-xs font-extrabold tracking-wider text-[#246b3b] uppercase">
                  {travefyBridgeMode
                    ? "Year 1 Transition Mode — Keep What You Paid For"
                    : "Year 2 Standalone Mode — Travefy Replaced"}
                </p>
                <div className="text-base font-bold text-[#14251c]">
                  {travefyBridgeMode
                    ? "Travefy handles interactive itineraries & optional intake forms right now. This panel handles everything Travefy cannot: teacher groups, payment milestones, automated role emails, and 1-click manifests."
                    : "All itineraries, document storage, payments, automated emails, and manifests run inside Scholastic Expeditions with no Travefy subscription required."}
                </div>
              </div>
              <button
                className="cursor-pointer rounded-md bg-[#14251c] px-4 py-2 text-xs font-bold text-white hover:bg-[#233d2f]"
                onClick={onToggleTravefyBridge}
                type="button"
              >
                {travefyBridgeMode
                  ? "Preview Year 2 (No Travefy)"
                  : "Switch Back to Year 1 Bridge"}
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#e5ebe8] bg-white p-5">
              <div className="text-xs font-semibold tracking-wide text-[#52655b] uppercase">
                Registered Travelers
              </div>
              <div className="mt-2 text-3xl font-extrabold text-[#14251c]">
                {metrics.totalTravelers}
              </div>
              <div className="mt-1 text-xs text-[#52655b]">
                Across {trips.length} programs &amp; {groups.length} school groups
              </div>
            </div>

            <div className="rounded-xl border border-[#e5ebe8] bg-white p-5">
              <div className="text-xs font-semibold tracking-wide text-[#52655b] uppercase">
                Collected via Stripe
              </div>
              <div className="mt-2 text-3xl font-extrabold text-[#246b3b]">
                {formatUsd(metrics.totalCollected)}
              </div>
              <div className="mt-1 text-xs text-[#52655b]">
                {formatUsd(metrics.totalBalance)} remaining on payment schedules
              </div>
            </div>

            <button
              className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50/70 p-5 text-left transition hover:bg-rose-50"
              onClick={() => {
                setStatusFilter("overdue")
                setActiveTab("travelers")
              }}
              type="button"
            >
              <div className="text-xs font-semibold tracking-wide text-rose-800 uppercase">
                Overdue Milestones
              </div>
              <div className="mt-2 text-3xl font-extrabold text-rose-700">
                {metrics.overdueCount}
              </div>
              <div className="mt-1 text-xs font-semibold text-rose-700">
                Click to view &amp; send reminder →
              </div>
            </button>

            <button
              className="cursor-pointer rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-left transition hover:bg-amber-50"
              onClick={() => {
                setStatusFilter("missing_docs")
                setActiveTab("travelers")
              }}
              type="button"
            >
              <div className="text-xs font-semibold tracking-wide text-amber-900 uppercase">
                Travelers Missing Forms
              </div>
              <div className="mt-2 text-3xl font-extrabold text-amber-800">
                {metrics.missingDocsCount}
              </div>
              <div className="mt-1 text-xs font-semibold text-amber-800">
                Click to check off or nudge →
              </div>
            </button>
          </div>

          {/* Quick Actions for Non-Tech-Savvy Client */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#e5ebe8] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-base font-bold text-[#14251c]">
                  What Needs Attention Today
                </div>
                <span className="rounded-full bg-[#f2f5f3] px-2.5 py-1 text-xs font-semibold text-[#52655b]">
                  Auto-updated
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-rose-200 bg-rose-50/50 p-3.5">
                  <div>
                    <div className="text-sm font-bold text-[#14251c]">
                      {metrics.overdueCount} traveler(s) past a payment due date
                    </div>
                    <div className="text-xs text-[#52655b]">
                      Auto-reminder emails are ON, or send a one-click nudge now.
                    </div>
                  </div>
                  <button
                    className="cursor-pointer rounded-md bg-[#d95d39] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c34e2c]"
                    onClick={() => {
                      setBlastAudience("overdue")
                      setActiveTab("emails")
                    }}
                    type="button"
                  >
                    Email Overdue
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/50 p-3.5">
                  <div>
                    <div className="text-sm font-bold text-[#14251c]">
                      {metrics.missingDocsCount} traveler(s) missing Passport, Medical, or Contract
                    </div>
                    <div className="text-xs text-[#52655b]">
                      Check off forms as they arrive in Travefy or send missing-doc reminders.
                    </div>
                  </div>
                  <button
                    className="cursor-pointer rounded-md border border-[#14251c] bg-white px-3 py-1.5 text-xs font-bold text-[#14251c] hover:bg-[#f2f5f3]"
                    onClick={() => {
                      setStatusFilter("missing_docs")
                      setActiveTab("travelers")
                    }}
                    type="button"
                  >
                    Review Forms
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-[#e5ebe8] bg-[#fafbf9] p-3.5">
                  <div>
                    <div className="text-sm font-bold text-[#14251c]">
                      Export manifests for airlines, schools, or insurance broker
                    </div>
                    <div className="text-xs text-[#52655b]">
                      All 6 required manifests generate live from this database.
                    </div>
                  </div>
                  <button
                    className="cursor-pointer rounded-md border border-[#14251c] bg-white px-3 py-1.5 text-xs font-bold text-[#14251c] hover:bg-[#f2f5f3]"
                    onClick={() => setActiveTab("reports")}
                    type="button"
                  >
                    Open Reports
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#e5ebe8] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-base font-bold text-[#14251c]">
                  Recent Automated &amp; Sent Emails
                </div>
                <button
                  className="cursor-pointer text-xs font-bold text-[#d95d39] hover:underline"
                  onClick={() => setActiveTab("emails")}
                  type="button"
                >
                  Manage Automations →
                </button>
              </div>
              <div className="divide-y divide-[#eef2ef]">
                {emailLogs.slice(0, 4).map((log) => (
                  <div
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    key={log.id}
                  >
                    <div>
                      <div className="text-sm font-bold text-[#14251c]">
                        {log.subject}
                      </div>
                      <div className="text-xs text-[#52655b]">
                        {log.audienceLabel} • {log.tripTitle} ({log.recipientCount}{" "}
                        sent)
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        log.type === "automated"
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {log.sentAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRIPS & GROUPS TAB */}
      {activeTab === "trips" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-lg font-bold text-[#14251c]">
                Active Programs, Pricing &amp; Teacher Groups
              </div>
              <p className="mb-0 text-sm text-[#52655b]">
                Add trips in plain English, paste your Travefy itinerary link, and share Teacher Group Codes.
              </p>
            </div>
            <button
              className="cursor-pointer rounded-md bg-[#d95d39] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#c34e2c]"
              onClick={() => setShowNewTripForm((v) => !v)}
              type="button"
            >
              {showNewTripForm ? "Cancel" : "+ Create New Program"}
            </button>
          </div>

          {showNewTripForm && (
            <form
              className="rounded-xl border border-[#d95d39]/40 bg-white p-5 shadow-xs"
              onSubmit={handleCreateTrip}
            >
              <div className="mb-4 text-base font-bold text-[#14251c]">
                Create a New Trip Program (Prototype)
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <label className="block text-xs font-bold text-[#14251c]">
                  Program Name
                  <input
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                    onChange={(e) => setNewTripTitle(e.target.value)}
                    placeholder="e.g., Galapagos Marine Biology Expedition"
                    required
                    value={newTripTitle}
                  />
                </label>
                <label className="block text-xs font-bold text-[#14251c]">
                  Traveler Type
                  <select
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                    onChange={(e) =>
                      setNewTripAudience(e.target.value as "youth" | "adult")
                    }
                    value={newTripAudience}
                  >
                    <option value="youth">Youth / Student Group</option>
                    <option value="adult">Adult Travelers</option>
                  </select>
                </label>
                <label className="block text-xs font-bold text-[#14251c]">
                  Theme
                  <input
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                    onChange={(e) => setNewTripTheme(e.target.value)}
                    value={newTripTheme}
                  />
                </label>
                <label className="block text-xs font-bold text-[#14251c]">
                  Start Date
                  <input
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                    onChange={(e) => setNewTripStart(e.target.value)}
                    type="date"
                    value={newTripStart}
                  />
                </label>
                <label className="block text-xs font-bold text-[#14251c]">
                  End Date
                  <input
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                    onChange={(e) => setNewTripEnd(e.target.value)}
                    type="date"
                    value={newTripEnd}
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs font-bold text-[#14251c]">
                    SF Base Price ($)
                    <input
                      className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                      onChange={(e) => setNewTripPrice(e.target.value)}
                      type="number"
                      value={newTripPrice}
                    />
                  </label>
                  <label className="block text-xs font-bold text-[#14251c]">
                    Deposit ($)
                    <input
                      className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                      onChange={(e) => setNewTripDeposit(e.target.value)}
                      type="number"
                      value={newTripDeposit}
                    />
                  </label>
                </div>
                <label className="block text-xs font-bold text-[#14251c] md:col-span-3">
                  Travefy Itinerary Link (Optional — Year 1 Bridge)
                  <input
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                    onChange={(e) => setNewTripTravefyUrl(e.target.value)}
                    placeholder="https://travefy.com/trip/..."
                    value={newTripTravefyUrl}
                  />
                </label>
              </div>
              <div className="mt-4 flex justify-end gap-3">
                <button
                  className="cursor-pointer rounded-md border border-[#cdd7d1] px-4 py-2 text-sm font-semibold text-[#14251c]"
                  onClick={() => setShowNewTripForm(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="cursor-pointer rounded-md bg-[#14251c] px-4 py-2 text-sm font-bold text-white hover:bg-[#233d2f]"
                  type="submit"
                >
                  Save Program to Prototype
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {trips.map((trip) => {
              const enrolled = travelers.filter((t) => t.tripId === trip.id)
              const tripGroups = groups.filter((g) => g.tripId === trip.id)
              const collected = enrolled.reduce((s, t) => s + t.amountPaidUsd, 0)
              return (
                <div
                  className="rounded-xl border border-[#e5ebe8] bg-white p-5"
                  key={trip.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          trip.audience === "youth"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-sky-100 text-sky-900"
                        }`}
                      >
                        {trip.audience === "youth" ? "Youth Program" : "Adult Program"} •{" "}
                        {trip.theme}
                      </span>
                      <div className="mt-1.5 text-base font-bold text-[#14251c]">
                        {trip.title}
                      </div>
                      <div className="text-xs text-[#52655b]">
                        {trip.startDate} to {trip.endDate} ({trip.durationLabel})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold text-[#14251c]">
                        {enrolled.length} enrolled
                      </div>
                      <div className="text-xs font-semibold text-[#246b3b]">
                        {formatUsd(collected)} collected
                      </div>
                    </div>
                  </div>

                  {/* Departure city pricing */}
                  <div className="mt-4 rounded-lg bg-[#fafbf9] p-3">
                    <div className="mb-1.5 text-[11px] font-bold tracking-wide text-[#52655b] uppercase">
                      Departure City Pricing (USD) &amp; Milestones
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {trip.cityPricing.map((cp) => (
                        <span
                          className="rounded border border-[#e5ebe8] bg-white px-2 py-0.5 text-xs font-semibold text-[#14251c]"
                          key={cp.city}
                        >
                          {cp.city}: {formatUsd(cp.priceUsd)}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-[#52655b]">
                      {trip.milestones.map((m) => (
                        <span key={m.id}>
                          <strong>{m.label}:</strong> {formatUsd(m.amountUsd)} (due{" "}
                          {m.dueDate})
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* School groups on youth trips */}
                  {trip.audience === "youth" && (
                    <div className="mt-3">
                      <div className="mb-1.5 text-[11px] font-bold tracking-wide text-[#52655b] uppercase">
                        Active Teacher Groups
                      </div>
                      {tripGroups.length === 0 ? (
                        <div className="text-xs text-[#52655b]">
                          No teacher groups created yet — teachers can create one in the Teacher Portal.
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          {tripGroups.map((g) => {
                            const count = travelers.filter(
                              (t) => t.groupId === g.id,
                            ).length
                            return (
                              <div
                                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#e5ebe8] px-3 py-2 text-xs"
                                key={g.id}
                              >
                                <div>
                                  <strong className="text-[#14251c]">
                                    {g.schoolName}
                                  </strong>{" "}
                                  — {g.teacherFirstName} {g.teacherLastName} ({count}/
                                  {g.targetSpots} spots)
                                </div>
                                <span className="rounded bg-[#14251c] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                                  Code: {g.groupCode}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Travefy link indicator */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2ef] pt-3 text-xs">
                    {travefyBridgeMode ? (
                      <a
                        className="font-semibold text-[#246b3b] underline"
                        href={trip.travefyItineraryUrl}
                        rel="noreferrer"
                        target="_blank"
                      >
                        Linked Travefy Itinerary ↗
                      </a>
                    ) : (
                      <span className="font-semibold text-[#246b3b]">
                        Built-in SE Itinerary Active (No Travefy)
                      </span>
                    )}
                    <button
                      className="cursor-pointer font-bold text-[#d95d39] hover:underline"
                      onClick={() => {
                        setTripFilter(trip.id)
                        setStatusFilter("all")
                        setActiveTab("travelers")
                      }}
                      type="button"
                    >
                      View Roster →
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TRAVELERS & FORMS TAB */}
      {activeTab === "travelers" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5ebe8] bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                className="w-60 rounded-md border border-[#cdd7d1] px-3 py-2 text-sm"
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search traveler, parent, school..."
                value={searchQuery}
              />
              <select
                className="rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm"
                onChange={(e) => setTripFilter(e.target.value)}
                value={tripFilter}
              >
                <option value="all">All Programs</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <select
                className="rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm"
                onChange={(e) =>
                  setStatusFilter(e.target.value as typeof statusFilter)
                }
                value={statusFilter}
              >
                <option value="all">All Travelers</option>
                <option value="overdue">Overdue Payments</option>
                <option value="missing_docs">Missing Forms</option>
                <option value="students">Youth Students Only</option>
                <option value="adults">Adults Only</option>
              </select>
            </div>
            <div className="text-xs font-semibold text-[#52655b]">
              Tip: Click any Passport / Medical / Contract badge to update its status live.
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#e5ebe8] bg-white">
            <table className="w-full min-w-[880px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] text-xs font-bold tracking-wide text-[#52655b] uppercase">
                  <th className="px-4 py-3">Traveler &amp; Group</th>
                  <th className="px-4 py-3">Program &amp; Departure</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3">Passport</th>
                  <th className="px-4 py-3">Medical</th>
                  <th className="px-4 py-3">Contract</th>
                  <th className="px-4 py-3">Protection</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2ef]">
                {filteredTravelers.map((t) => {
                  const balance = t.totalPriceUsd - t.amountPaidUsd
                  const overdue = isPaymentOverdue(t.nextDueDate, balance)
                  return (
                    <tr className="hover:bg-[#fdfbf7]" key={t.id}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#14251c]">
                          {t.firstName} {t.lastName}
                        </div>
                        <div className="text-xs text-[#52655b]">
                          {t.type === "student"
                            ? `${t.schoolName || "Student"} • Parent: ${t.guardian?.firstName} ${t.guardian?.lastName}`
                            : "Adult Traveler"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#14251c]">
                          {tripMap.get(t.tripId)?.title}
                        </div>
                        <div className="text-xs text-[#52655b]">
                          {t.departureCity}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#14251c]">
                          {formatUsd(t.amountPaidUsd)}{" "}
                          <span className="font-normal text-[#52655b]">
                            / {formatUsd(t.totalPriceUsd)}
                          </span>
                        </div>
                        {balance <= 0 ? (
                          <span className="text-xs font-bold text-emerald-700">
                            Paid in full
                          </span>
                        ) : overdue ? (
                          <span className="text-xs font-bold text-rose-700">
                            Overdue (due {t.nextDueDate})
                          </span>
                        ) : (
                          <span className="text-xs text-[#52655b]">
                            {formatUsd(balance)} due {t.nextDueDate}
                          </span>
                        )}
                      </td>
                      {(["passport", "medicalRelease", "behavioralContract"] as const).map(
                        (docKey) => (
                          <td className="px-4 py-3" key={docKey}>
                            <button
                              className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-bold transition hover:opacity-80 ${DOC_STYLE[t.docs[docKey]]}`}
                              onClick={() => {
                                onCycleDocStatus(t.id, docKey)
                                showToast(
                                  `Updated ${t.firstName}'s form status (syncs immediately with Teacher Portal & Reports).`,
                                )
                              }}
                              title="Click to cycle: Missing -> Submitted -> Verified"
                              type="button"
                            >
                              {DOC_LABEL[t.docs[docKey]]}
                            </button>
                          </td>
                        ),
                      )}
                      <td className="px-4 py-3 text-xs font-semibold text-[#14251c]">
                        {INSURANCE_PRICES[t.insuranceTier].label}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          className="cursor-pointer rounded-md border border-[#cdd7d1] px-2.5 py-1 text-xs font-bold text-[#14251c] hover:bg-[#f2f5f3]"
                          onClick={() => setSelectedTravelerId(t.id)}
                          type="button"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {filteredTravelers.length === 0 && (
                  <tr>
                    <td
                      className="px-4 py-8 text-center text-sm text-[#52655b]"
                      colSpan={8}
                    >
                      No travelers match your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Traveler Detail Panel */}
          {selectedTraveler && (
            <div className="rounded-xl border-2 border-[#14251c] bg-white p-5 shadow-md">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e5ebe8] pb-4">
                <div>
                  <span className="text-xs font-bold tracking-wider text-[#d95d39] uppercase">
                    Full Traveler Record (PDF Field Spec)
                  </span>
                  <div className="mt-1 text-xl font-extrabold text-[#14251c]">
                    {selectedTraveler.firstName} {selectedTraveler.middleName}{" "}
                    {selectedTraveler.lastName}
                  </div>
                  <div className="text-xs text-[#52655b]">
                    DOB: {selectedTraveler.dob} • Gender: {selectedTraveler.gender} •{" "}
                    {selectedTraveler.email} • {selectedTraveler.phone}
                  </div>
                </div>
                <button
                  className="cursor-pointer rounded-md border border-[#cdd7d1] px-3 py-1.5 text-xs font-bold text-[#14251c]"
                  onClick={() => setSelectedTravelerId(null)}
                  type="button"
                >
                  Close
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-lg bg-[#fafbf9] p-3.5 text-xs">
                  <div className="mb-1.5 font-bold text-[#14251c] uppercase">
                    School &amp; Guardian Info
                  </div>
                  {selectedTraveler.type === "student" ? (
                    <div className="space-y-1 text-[#33463c]">
                      <div>
                        <strong>School:</strong> {selectedTraveler.schoolName}
                      </div>
                      <div>
                        <strong>Teacher:</strong> {selectedTraveler.teacherName}
                      </div>
                      {selectedTraveler.guardian && (
                        <>
                          <div className="pt-1">
                            <strong>Guardian ({selectedTraveler.guardian.relation}):</strong>{" "}
                            {selectedTraveler.guardian.firstName}{" "}
                            {selectedTraveler.guardian.lastName}
                          </div>
                          <div>{selectedTraveler.guardian.email}</div>
                          <div>{selectedTraveler.guardian.phone}</div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="text-[#52655b]">
                      Adult traveler — guardian &amp; school fields automatically hidden.
                    </div>
                  )}
                </div>

                <div className="rounded-lg bg-[#fafbf9] p-3.5 text-xs">
                  <div className="mb-1.5 font-bold text-[#14251c] uppercase">
                    Add-ons &amp; Protection
                  </div>
                  <div className="space-y-1 text-[#33463c]">
                    <div>
                      <strong>Travel Protection:</strong>{" "}
                      {INSURANCE_PRICES[selectedTraveler.insuranceTier].label} (
                      {formatUsd(
                        INSURANCE_PRICES[selectedTraveler.insuranceTier].priceUsd,
                      )}
                      )
                    </div>
                    <div>
                      <strong>SE Expedition T-Shirt:</strong>{" "}
                      {selectedTraveler.addOnMerch ? "Yes ($35)" : "No"}
                    </div>
                    <div>
                      <strong>Optional Field Activity:</strong>{" "}
                      {selectedTraveler.addOnActivity ? "Yes ($190)" : "No"}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-[#fafbf9] p-3.5 text-xs">
                  <div className="mb-1.5 font-bold text-[#14251c] uppercase">
                    Quick Payment Action
                  </div>
                  <div className="text-[#33463c]">
                    Balance remaining:{" "}
                    <strong>
                      {formatUsd(
                        Math.max(
                          0,
                          selectedTraveler.totalPriceUsd -
                            selectedTraveler.amountPaidUsd,
                        ),
                      )}
                    </strong>
                  </div>
                  {selectedTraveler.totalPriceUsd - selectedTraveler.amountPaidUsd >
                    0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        className="cursor-pointer rounded bg-[#246b3b] px-3 py-1.5 font-bold text-white hover:bg-[#1b542e]"
                        onClick={() => {
                          onRecordPayment(selectedTraveler.id, 500)
                          showToast(
                            `Recorded $500 payment for ${selectedTraveler.firstName}.`,
                          )
                        }}
                        type="button"
                      >
                        + Record $500 Payment
                      </button>
                      <button
                        className="cursor-pointer rounded bg-[#14251c] px-3 py-1.5 font-bold text-white"
                        onClick={() => {
                          const rem =
                            selectedTraveler.totalPriceUsd -
                            selectedTraveler.amountPaidUsd
                          onRecordPayment(selectedTraveler.id, rem)
                          showToast(
                            `Marked ${selectedTraveler.firstName} as Paid in Full!`,
                          )
                        }}
                        type="button"
                      >
                        Mark Paid in Full
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AUTOMATED EMAILS TAB */}
      {activeTab === "emails" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Automation Rules */}
          <div className="space-y-4 lg:col-span-7">
            <div>
              <div className="text-lg font-bold text-[#14251c]">
                Always-On Automated Emails
              </div>
              <p className="mb-0 text-sm text-[#52655b]">
                Toggle reminders on or off. Unlike Travefy, these check each traveler&apos;s actual payment balance &amp; missing forms before sending.
              </p>
            </div>

            {automations.map((auto) => (
              <div
                className="rounded-xl border border-[#e5ebe8] bg-white p-4"
                key={auto.id}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#14251c]">
                        {auto.name}
                      </span>
                      <span className="rounded-full bg-[#f2f5f3] px-2.5 py-0.5 text-[11px] font-semibold text-[#52655b]">
                        {auto.triggerLabel}
                      </span>
                    </div>
                    <p className="mb-0 text-xs leading-relaxed text-[#52655b]">
                      {auto.description}
                    </p>
                    <div className="flex items-center gap-4 pt-1 text-[11px] font-semibold text-[#52655b]">
                      <span>Last run: {auto.lastRunAt}</span>
                      <span>Total sent: {auto.sentCount}</span>
                      <button
                        className="cursor-pointer text-[#d95d39] hover:underline"
                        onClick={() =>
                          setExpandedAutoId(
                            expandedAutoId === auto.id ? null : auto.id,
                          )
                        }
                        type="button"
                      >
                        {expandedAutoId === auto.id
                          ? "Hide template"
                          : "Preview email template"}
                      </button>
                    </div>
                  </div>

                  <button
                    aria-pressed={auto.enabled}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      auto.enabled
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                    }`}
                    onClick={() => {
                      onToggleAutomation(auto.id)
                      showToast(
                        `${auto.name} turned ${auto.enabled ? "OFF" : "ON"}.`,
                      )
                    }}
                    type="button"
                  >
                    {auto.enabled ? "ON" : "PAUSED"}
                  </button>
                </div>

                {expandedAutoId === auto.id && (
                  <div className="mt-3 rounded-lg border border-[#e5ebe8] bg-[#fafbf9] p-3 text-xs">
                    <div className="font-bold text-[#14251c]">
                      Subject: {auto.templateSubject}
                    </div>
                    <div className="mt-1 text-[#405248]">{auto.templateBody}</div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Filtered Manual Email Blast Composer */}
          <div className="space-y-4 lg:col-span-5">
            <form
              className="rounded-xl border border-[#e5ebe8] bg-white p-5"
              onSubmit={handleSendBlast}
            >
              <div className="text-base font-bold text-[#14251c]">
                Send Targeted Email Blast
              </div>
              <p className="pt-0.5 mb-4 text-xs text-[#52655b]">
                Filter by role or status — no manual copying from spreadsheets.
              </p>

              <div className="space-y-3">
                <label className="block text-xs font-bold text-[#14251c]">
                  Who should receive this?
                  <select
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                    onChange={(e) =>
                      setBlastAudience(e.target.value as typeof blastAudience)
                    }
                    value={blastAudience}
                  >
                    <option value="parents">Parents Only</option>
                    <option value="teachers">Teachers / Group Leaders Only</option>
                    <option value="adults">Adult Travelers Only</option>
                    <option value="overdue">Overdue Payments Only</option>
                    <option value="missing_docs">Missing Forms Only</option>
                  </select>
                </label>

                <label className="block text-xs font-bold text-[#14251c]">
                  Filter by Program
                  <select
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                    onChange={(e) => setBlastTripId(e.target.value)}
                    value={blastTripId}
                  >
                    <option value="all">All Active Programs</option>
                    {trips.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="rounded-lg bg-[#f4faf6] p-3 text-xs">
                  <div className="font-bold text-[#246b3b]">
                    Matches {blastRecipients.length} recipient(s):
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {blastRecipients.map((r) => (
                      <span
                        className="rounded border border-[#d7e5dc] bg-white px-2 py-0.5 text-[11px] text-[#14251c]"
                        key={r.email}
                      >
                        {r.name} ({r.email})
                      </span>
                    ))}
                    {blastRecipients.length === 0 && (
                      <span className="text-[#52655b]">
                        No matching recipients for this combination.
                      </span>
                    )}
                  </div>
                </div>

                <label className="block text-xs font-bold text-[#14251c]">
                  Subject Line
                  <input
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                    onChange={(e) => setBlastSubject(e.target.value)}
                    required
                    value={blastSubject}
                  />
                </label>

                <label className="block text-xs font-bold text-[#14251c]">
                  Message
                  <textarea
                    className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                    onChange={(e) => setBlastMessage(e.target.value)}
                    required
                    rows={4}
                    value={blastMessage}
                  />
                </label>

                <button
                  className="w-full cursor-pointer rounded-md bg-[#d95d39] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#c34e2c]"
                  type="submit"
                >
                  Send to {blastRecipients.length} Recipient(s) (Demo)
                </button>
              </div>
            </form>

            {/* Sent History */}
            <div className="rounded-xl border border-[#e5ebe8] bg-white p-5">
              <div className="mb-3 text-sm font-bold text-[#14251c]">
                Email Delivery Log
              </div>
              <div className="space-y-2.5">
                {emailLogs.map((log) => (
                  <div
                    className="rounded-lg border border-[#eef2ef] p-3 text-xs"
                    key={log.id}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-[#14251c]">{log.subject}</strong>
                      <span className="shrink-0 text-[#52655b]">{log.sentAt}</span>
                    </div>
                    <div className="mt-1 text-[#52655b]">
                      {log.audienceLabel} • {log.recipientCount} recipient(s) •{" "}
                      {log.tripTitle}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6 REPORTS & MANIFESTS TAB */}
      {activeTab === "reports" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-lg font-bold text-[#14251c]">
                Built-In Queries &amp; 1-Click CSV Manifests
              </div>
              <p className="mb-0 text-sm text-[#52655b]">
                Every report from the requirements document — live-updated and downloadable straight into Excel.
              </p>
            </div>
            <button
              className="cursor-pointer rounded-md bg-[#246b3b] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#1c562f]"
              onClick={handleDownloadReport}
              type="button"
            >
              ⬇ Download This Manifest (CSV)
            </button>
          </div>

          {/* 6 report selector buttons */}
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-6">
            {(
              [
                { id: "program", num: "1", title: "Program Manifest" },
                { id: "travel", num: "2", title: "Travel Manifest" },
                { id: "insurance", num: "3", title: "Insurance Manifest" },
                { id: "payments", num: "4", title: "Payments by Program" },
                { id: "students", num: "5", title: "Student List" },
                { id: "email_list", num: "6", title: "Filtered Email List" },
              ] as const
            ).map((r) => (
              <button
                className={`cursor-pointer rounded-lg border p-3 text-left transition ${
                  activeReport === r.id
                    ? "border-[#14251c] bg-[#14251c] text-white"
                    : "border-[#e5ebe8] bg-white text-[#14251c] hover:bg-[#f2f5f3]"
                }`}
                key={r.id}
                onClick={() => setActiveReport(r.id)}
                type="button"
              >
                <div
                  className={`text-[11px] font-bold uppercase ${
                    activeReport === r.id ? "text-[#f7a88e]" : "text-[#d95d39]"
                  }`}
                >
                  Report #{r.num}
                </div>
                <div className="mt-0.5 text-xs font-bold">{r.title}</div>
              </button>
            ))}
          </div>

          {/* Report Filters */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#e5ebe8] bg-white p-3.5">
            <label className="flex items-center gap-2 text-xs font-bold text-[#14251c]">
              Program:
              <select
                className="rounded-md border border-[#cdd7d1] bg-white px-2.5 py-1.5 text-xs font-normal"
                onChange={(e) => setReportTripFilter(e.target.value)}
                value={reportTripFilter}
              >
                <option value="all">All Programs</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>

            {activeReport === "email_list" && (
              <label className="flex items-center gap-2 text-xs font-bold text-[#14251c]">
                Audience Filter:
                <select
                  className="rounded-md border border-[#cdd7d1] bg-white px-2.5 py-1.5 text-xs font-normal"
                  onChange={(e) =>
                    setEmailListFilter(e.target.value as typeof emailListFilter)
                  }
                  value={emailListFilter}
                >
                  <option value="parents">Parents Only</option>
                  <option value="teachers">Teachers Only</option>
                  <option value="adults">Adult Travelers Only</option>
                  <option value="overdue">Overdue Payments Only</option>
                  <option value="missing_docs">Missing Forms Only</option>
                  <option value="all">Everyone Combined</option>
                </select>
              </label>
            )}
          </div>

          {/* Live Report Table Preview */}
          <div className="overflow-x-auto rounded-xl border border-[#e5ebe8] bg-white">
            {activeReport === "program" && (
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] font-bold text-[#52655b] uppercase">
                    <th className="px-4 py-3">Program</th>
                    <th className="px-4 py-3">Traveler</th>
                    <th className="px-4 py-3">Role / School</th>
                    <th className="px-4 py-3">Departure</th>
                    <th className="px-4 py-3">Paid / Total</th>
                    <th className="px-4 py-3">Forms Ready</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2ef]">
                  {reportTravelers.map((t) => {
                    const ready =
                      t.docs.passport === "verified" &&
                      t.docs.medicalRelease === "verified" &&
                      t.docs.behavioralContract === "verified"
                    return (
                      <tr key={t.id}>
                        <td className="px-4 py-2.5 font-semibold">
                          {tripMap.get(t.tripId)?.title}
                        </td>
                        <td className="px-4 py-2.5 font-bold">
                          {t.firstName} {t.lastName}
                        </td>
                        <td className="px-4 py-2.5">
                          {t.schoolName || "Adult Traveler"}
                        </td>
                        <td className="px-4 py-2.5">{t.departureCity}</td>
                        <td className="px-4 py-2.5">
                          {formatUsd(t.amountPaidUsd)} / {formatUsd(t.totalPriceUsd)}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 font-bold ${
                              ready
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {ready ? "Complete" : "Pending"}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}

            {activeReport === "travel" && (
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] font-bold text-[#52655b] uppercase">
                    <th className="px-4 py-3">Legal Full Name</th>
                    <th className="px-4 py-3">DOB</th>
                    <th className="px-4 py-3">Gender</th>
                    <th className="px-4 py-3">Departure City</th>
                    <th className="px-4 py-3">Passport</th>
                    <th className="px-4 py-3">Program</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2ef]">
                  {reportTravelers.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-2.5 font-bold">
                        {t.firstName} {t.middleName} {t.lastName}
                      </td>
                      <td className="px-4 py-2.5">{t.dob}</td>
                      <td className="px-4 py-2.5">{t.gender}</td>
                      <td className="px-4 py-2.5 font-semibold">
                        {t.departureCity}
                      </td>
                      <td className="px-4 py-2.5">{DOC_LABEL[t.docs.passport]}</td>
                      <td className="px-4 py-2.5">
                        {tripMap.get(t.tripId)?.title}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeReport === "insurance" && (
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] font-bold text-[#52655b] uppercase">
                    <th className="px-4 py-3">Traveler</th>
                    <th className="px-4 py-3">DOB</th>
                    <th className="px-4 py-3">Program &amp; Dates</th>
                    <th className="px-4 py-3">Protection Plan</th>
                    <th className="px-4 py-3">Plan Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2ef]">
                  {reportTravelers.map((t) => {
                    const trip = tripMap.get(t.tripId)
                    return (
                      <tr key={t.id}>
                        <td className="px-4 py-2.5 font-bold">
                          {t.firstName} {t.lastName}
                        </td>
                        <td className="px-4 py-2.5">{t.dob}</td>
                        <td className="px-4 py-2.5">
                          {trip?.title} ({trip?.startDate})
                        </td>
                        <td className="px-4 py-2.5 font-semibold">
                          {INSURANCE_PRICES[t.insuranceTier].label}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatUsd(INSURANCE_PRICES[t.insuranceTier].priceUsd)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}

            {activeReport === "payments" && (
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] font-bold text-[#52655b] uppercase">
                    <th className="px-4 py-3">Program</th>
                    <th className="px-4 py-3">Enrolled</th>
                    <th className="px-4 py-3">Expected Total</th>
                    <th className="px-4 py-3">Collected</th>
                    <th className="px-4 py-3">Remaining</th>
                    <th className="px-4 py-3">Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2ef]">
                  {(reportTripFilter === "all"
                    ? trips
                    : trips.filter((tr) => tr.id === reportTripFilter)
                  ).map((tr) => {
                    const list = travelers.filter((t) => t.tripId === tr.id)
                    const expected = list.reduce((s, t) => s + t.totalPriceUsd, 0)
                    const collected = list.reduce((s, t) => s + t.amountPaidUsd, 0)
                    const overdue = list.filter((t) =>
                      isPaymentOverdue(t.nextDueDate, t.totalPriceUsd - t.amountPaidUsd),
                    ).length
                    return (
                      <tr key={tr.id}>
                        <td className="px-4 py-2.5 font-bold">{tr.title}</td>
                        <td className="px-4 py-2.5">{list.length}</td>
                        <td className="px-4 py-2.5">{formatUsd(expected)}</td>
                        <td className="px-4 py-2.5 font-bold text-emerald-700">
                          {formatUsd(collected)}
                        </td>
                        <td className="px-4 py-2.5">
                          {formatUsd(expected - collected)}
                        </td>
                        <td className="px-4 py-2.5 font-bold text-rose-700">
                          {overdue}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}

            {activeReport === "students" && (
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] font-bold text-[#52655b] uppercase">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">School &amp; Teacher</th>
                    <th className="px-4 py-3">Parent / Guardian</th>
                    <th className="px-4 py-3">Guardian Contact</th>
                    <th className="px-4 py-3">Medical / Contract</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2ef]">
                  {reportTravelers
                    .filter((t) => t.type === "student")
                    .map((t) => (
                      <tr key={t.id}>
                        <td className="px-4 py-2.5 font-bold">
                          {t.firstName} {t.lastName}
                        </td>
                        <td className="px-4 py-2.5">
                          {t.schoolName} ({t.teacherName})
                        </td>
                        <td className="px-4 py-2.5">
                          {t.guardian
                            ? `${t.guardian.firstName} ${t.guardian.lastName} (${t.guardian.relation})`
                            : "-"}
                        </td>
                        <td className="px-4 py-2.5">
                          {t.guardian?.email} • {t.guardian?.phone}
                        </td>
                        <td className="px-4 py-2.5">
                          {DOC_LABEL[t.docs.medicalRelease]} /{" "}
                          {DOC_LABEL[t.docs.behavioralContract]}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}

            {activeReport === "email_list" && (
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] font-bold text-[#52655b] uppercase">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Program</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2ef]">
                  {reportEmailRecipients.map((r) => (
                    <tr key={r.email}>
                      <td className="px-4 py-2.5 font-bold">{r.name}</td>
                      <td className="px-4 py-2.5 font-mono">{r.email}</td>
                      <td className="px-4 py-2.5">{r.role}</td>
                      <td className="px-4 py-2.5">{r.trip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
