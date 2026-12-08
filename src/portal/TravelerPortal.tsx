import { type FormEvent, useMemo, useState } from "react"
import { formatUsd, isPaymentOverdue } from "./csv"
import {
  INSURANCE_PRICES,
  MERCH_PRICE_USD,
  OPTIONAL_ACTIVITY_PRICE_USD,
} from "./mockData"
import type {
  DocStatus,
  InsuranceTier,
  TeacherGroup,
  Traveler,
  Trip,
} from "./types"

type TravelerPortalProps = {
  mode: "parent" | "adult"
  trips: Trip[]
  groups: TeacherGroup[]
  travelers: Traveler[]
  travefyBridgeMode: boolean
  onRegisterTraveler: (traveler: Traveler) => void
  onMakeStripeDemoPayment: (travelerId: string, amountUsd: number) => void
  onMarkDocSubmitted: (
    travelerId: string,
    docKey: "passport" | "medicalRelease" | "behavioralContract",
  ) => void
}

const DOC_BADGE: Record<DocStatus, string> = {
  verified: "bg-emerald-100 text-emerald-900",
  submitted: "bg-amber-100 text-amber-900",
  missing: "bg-rose-100 text-rose-900",
}

export default function TravelerPortal({
  mode,
  trips,
  groups,
  travelers,
  travefyBridgeMode,
  onRegisterTraveler,
  onMakeStripeDemoPayment,
  onMarkDocSubmitted,
}: TravelerPortalProps) {
  const [subTab, setSubTab] = useState<"dashboard" | "register">("dashboard")
  const [banner, setBanner] = useState<string | null>(null)

  const eligibleTrips = useMemo(
    () =>
      trips.filter((t) =>
        mode === "parent" ? t.audience === "youth" : t.audience === "adult",
      ),
    [trips, mode],
  )

  const myTravelers = useMemo(
    () =>
      travelers.filter((t) =>
        mode === "parent" ? t.type === "student" : t.type === "adult",
      ),
    [travelers, mode],
  )

  // Registration form state
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    groups[0]?.id || "",
  )
  const [selectedTripId, setSelectedTripId] = useState<string>(
    eligibleTrips[0]?.id || "",
  )

  const activeGroup =
    mode === "parent"
      ? groups.find((g) => g.id === selectedGroupId) || groups[0]
      : undefined
  const activeTrip = useMemo(() => {
    if (mode === "parent" && activeGroup) {
      return trips.find((t) => t.id === activeGroup.tripId) || eligibleTrips[0]
    }
    return trips.find((t) => t.id === selectedTripId) || eligibleTrips[0]
  }, [mode, activeGroup, trips, selectedTripId, eligibleTrips])

  const [departureCity, setDepartureCity] = useState<string>(
    activeTrip?.cityPricing[0]?.city || "San Francisco (SFO)",
  )
  const [insuranceTier, setInsuranceTier] = useState<InsuranceTier>("basic")
  const [addOnMerch, setAddOnMerch] = useState(false)
  const [addOnActivity, setAddOnActivity] = useState(false)
  const [payOption, setPayOption] = useState<"deposit" | "full">("deposit")

  // Traveler fields
  const [firstName, setFirstName] = useState("")
  const [middleName, setMiddleName] = useState("")
  const [lastName, setLastName] = useState("")
  const [gender, setGender] = useState("Female")
  const [dob, setDob] = useState(mode === "parent" ? "2010-08-15" : "1974-05-12")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")

  // Parent/Guardian fields (youth only)
  const [guardianRelation, setGuardianRelation] = useState("Mother")
  const [guardianFirst, setGuardianFirst] = useState("")
  const [guardianLast, setGuardianLast] = useState("")
  const [guardianEmail, setGuardianEmail] = useState("")
  const [guardianPhone, setGuardianPhone] = useState("")

  const currentCityPrice = useMemo(() => {
    if (!activeTrip) return 0
    const found = activeTrip.cityPricing.find((c) => c.city === departureCity)
    return found ? found.priceUsd : activeTrip.cityPricing[0]?.priceUsd || 0
  }, [activeTrip, departureCity])

  const totalPrice =
    currentCityPrice +
    INSURANCE_PRICES[insuranceTier].priceUsd +
    (addOnMerch ? MERCH_PRICE_USD : 0) +
    (addOnActivity ? OPTIONAL_ACTIVITY_PRICE_USD : 0)

  const dueToday =
    payOption === "full" ? totalPrice : activeTrip?.depositUsd || 500

  const handleSubmitRegistration = (e: FormEvent) => {
    e.preventDefault()
    if (!activeTrip || !firstName.trim() || !lastName.trim()) return

    const chosenCity =
      activeTrip.cityPricing.find((c) => c.city === departureCity)?.city ||
      activeTrip.cityPricing[0]?.city ||
      "San Francisco (SFO)"

    const nextDue =
      payOption === "full"
        ? "Paid in full"
        : activeTrip.milestones[1]?.dueDate || "2027-04-01"

    const newTraveler: Traveler = {
      id: `trav-${Date.now()}`,
      tripId: activeTrip.id,
      groupId: mode === "parent" ? activeGroup?.id : undefined,
      type: mode === "parent" ? "student" : "adult",
      firstName: firstName.trim(),
      middleName: middleName.trim(),
      lastName: lastName.trim(),
      gender,
      dob,
      email:
        email.trim() ||
        `${firstName.trim().toLowerCase()}.${lastName.trim().toLowerCase()}@example.com`,
      phone: phone.trim() || "(831) 555-0148",
      departureCity: chosenCity,
      totalPriceUsd: totalPrice,
      amountPaidUsd: dueToday,
      nextDueDate: nextDue,
      insuranceTier,
      addOnMerch,
      addOnActivity,
      docs: {
        passport: "missing",
        medicalRelease: "missing",
        behavioralContract: "missing",
      },
      guardian:
        mode === "parent"
          ? {
              relation: guardianRelation,
              firstName: guardianFirst.trim() || "Parent",
              middleName: "",
              lastName: guardianLast.trim() || lastName.trim(),
              email: guardianEmail.trim() || "parent@example.com",
              phone: guardianPhone.trim() || "(831) 555-0149",
            }
          : undefined,
      schoolName: mode === "parent" ? activeGroup?.schoolName : undefined,
      teacherName:
        mode === "parent" && activeGroup
          ? `${activeGroup.teacherFirstName} ${activeGroup.teacherLastName}`
          : undefined,
      registeredAt: new Date().toISOString().slice(0, 10),
    }

    onRegisterTraveler(newTraveler)
    setFirstName("")
    setMiddleName("")
    setLastName("")
    setEmail("")
    setPhone("")
    setGuardianFirst("")
    setGuardianLast("")
    setGuardianEmail("")
    setGuardianPhone("")
    setSubTab("dashboard")
    setBanner(
      `Stripe Demo Payment of ${formatUsd(dueToday)} succeeded! ${newTraveler.firstName} ${newTraveler.lastName} is now registered — check the SE Admin Panel, Reports, and Teacher Portal to see the live update.`,
    )
  }

  const tripMap = useMemo(
    () => new Map(trips.map((t) => [t.id, t])),
    [trips],
  )

  return (
    <div className="space-y-6">
      {banner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          {banner}
        </div>
      )}

      {/* Portal Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e5ebe8] bg-white p-5">
        <div>
          <div className="text-xs font-extrabold tracking-wider text-[#d95d39] uppercase">
            {mode === "parent"
              ? "Parent & Guardian Portal (Youth Travel)"
              : "Adult Traveler Portal"}
          </div>
          <div className="mt-1 text-lg font-bold text-[#14251c]">
            {mode === "parent"
              ? "Register Your Child, Track Milestones & Complete Forms"
              : "Join an Adult Expedition & Manage Your Trip"}
          </div>
          <p className="pt-0.5 mb-0 text-xs text-[#52655b]">
            Payments run securely through Stripe Checkout (Cards, Google Pay, PayPal).{" "}
            {travefyBridgeMode
              ? "Itineraries & sensitive intake forms link directly to your Travefy workspace during Year 1."
              : "Itineraries and private encrypted document uploads run directly inside SE Portal."}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            className={`cursor-pointer rounded-md px-4 py-2 text-sm font-bold transition ${
              subTab === "dashboard"
                ? "bg-[#14251c] text-white"
                : "border border-[#cdd7d1] bg-white text-[#14251c]"
            }`}
            onClick={() => setSubTab("dashboard")}
            type="button"
          >
            {mode === "parent"
              ? `My Students (${myTravelers.length})`
              : `My Trips (${myTravelers.length})`}
          </button>
          <button
            className={`cursor-pointer rounded-md px-4 py-2 text-sm font-bold transition ${
              subTab === "register"
                ? "bg-[#d95d39] text-white"
                : "border border-[#d95d39] bg-[#fff7f4] text-[#b44424]"
            }`}
            onClick={() => setSubTab("register")}
            type="button"
          >
            {mode === "parent" ? "+ Sign Up a Kid" : "+ Join an Adult Trip"}
          </button>
        </div>
      </div>

      {/* DASHBOARD VIEW */}
      {subTab === "dashboard" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {myTravelers.map((t) => {
            const trip = tripMap.get(t.tripId)
            const balance = Math.max(0, t.totalPriceUsd - t.amountPaidUsd)
            const overdue = isPaymentOverdue(t.nextDueDate, balance)
            const nextInstallment = Math.min(balance, 750)
            return (
              <div
                className="rounded-xl border border-[#e5ebe8] bg-white p-5"
                key={t.id}
              >
                <div className="flex items-start justify-between gap-3 border-b border-[#eef2ef] pb-3.5">
                  <div>
                    <div className="text-base font-extrabold text-[#14251c]">
                      {t.firstName} {t.lastName}
                    </div>
                    <div className="text-xs font-semibold text-[#246b3b]">
                      {trip?.title}
                    </div>
                    <div className="mt-0.5 text-xs text-[#52655b]">
                      {t.departureCity} • {trip?.startDate} to {trip?.endDate}
                      {t.schoolName ? ` • ${t.schoolName}` : ""}
                    </div>
                  </div>
                  {trip && travefyBridgeMode ? (
                    <a
                      className="shrink-0 rounded-md border border-[#14251c] px-3 py-1.5 text-xs font-bold text-[#14251c] hover:bg-[#f2f5f3]"
                      href={trip.travefyItineraryUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Travefy Itinerary ↗
                    </a>
                  ) : (
                    <span className="shrink-0 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900">
                      Built-In Itinerary
                    </span>
                  )}
                </div>

                {/* Payment Progress */}
                <div className="mt-4 rounded-lg bg-[#fafbf9] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#14251c]">
                      Payment Milestones
                    </span>
                    <span className="font-bold text-[#246b3b]">
                      {formatUsd(t.amountPaidUsd)} / {formatUsd(t.totalPriceUsd)} paid
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e5ebe8]">
                    <div
                      className="h-full rounded-full bg-[#246b3b]"
                      style={{
                        width: `${Math.min(100, Math.round((t.amountPaidUsd / Math.max(1, t.totalPriceUsd)) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    {balance <= 0 ? (
                      <span className="font-bold text-emerald-700">
                        Paid in full — no further balance due!
                      </span>
                    ) : (
                      <>
                        <span
                          className={
                            overdue
                              ? "font-bold text-rose-700"
                              : "text-[#52655b]"
                          }
                        >
                          {overdue ? "Overdue: " : "Remaining: "}
                          <strong>{formatUsd(balance)}</strong> (Next due:{" "}
                          {t.nextDueDate})
                        </span>
                        <button
                          className="cursor-pointer rounded-md bg-[#14251c] px-3 py-1.5 font-bold text-white hover:bg-[#233d2f]"
                          onClick={() => {
                            onMakeStripeDemoPayment(t.id, nextInstallment)
                            setBanner(
                              `Stripe Checkout Demo: Paid ${formatUsd(nextInstallment)} toward ${t.firstName}'s trip!`,
                            )
                          }}
                          type="button"
                        >
                          Pay {formatUsd(nextInstallment)} via Stripe (Demo)
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Document Checklist */}
                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#14251c]">
                      Required Travel Documentation
                    </span>
                    <span className="text-[11px] text-[#52655b]">
                      {travefyBridgeMode
                        ? "Secured via Travefy Forms (Year 1)"
                        : "Secured via Private Encrypted Vault"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(
                      [
                        { key: "passport", label: "Passport Information / Scan" },
                        { key: "medicalRelease", label: "Medical Release Form" },
                        { key: "behavioralContract", label: "Behavioral Contract" },
                      ] as const
                    ).map((doc) => (
                      <div
                        className="flex items-center justify-between rounded-lg border border-[#eef2ef] px-3 py-2 text-xs"
                        key={doc.key}
                      >
                        <span className="font-semibold text-[#14251c]">
                          {doc.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-bold capitalize ${DOC_BADGE[t.docs[doc.key]]}`}
                          >
                            {t.docs[doc.key]}
                          </span>
                          {t.docs[doc.key] === "missing" && (
                            <button
                              className="cursor-pointer rounded border border-[#d95d39] px-2 py-0.5 font-bold text-[#d95d39] hover:bg-[#fff7f4]"
                              onClick={() => {
                                onMarkDocSubmitted(t.id, doc.key)
                                setBanner(
                                  `Marked ${doc.label} as Submitted for ${t.firstName}. SE Admin can now verify it in 1 click.`,
                                )
                              }}
                              type="button"
                            >
                              {travefyBridgeMode
                                ? "Submit via Travefy (Demo)"
                                : "Upload / Sign (Demo)"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* REGISTRATION FORM VIEW */}
      {subTab === "register" && activeTrip && (
        <form
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          onSubmit={handleSubmitRegistration}
        >
          <div className="space-y-5 rounded-xl border border-[#e5ebe8] bg-white p-5 lg:col-span-8">
            <div className="text-base font-bold text-[#14251c]">
              {mode === "parent"
                ? "Step 1: Select School Group & Student Details"
                : "Step 1: Choose Adult Program & Traveler Details"}
            </div>

            {mode === "parent" ? (
              <label className="block text-xs font-bold text-[#14251c]">
                Select Teacher / School Group (or enter Group Code)
                <select
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                  onChange={(e) => {
                    const nextGroupId = e.target.value
                    setSelectedGroupId(nextGroupId)
                    const g = groups.find((item) => item.id === nextGroupId)
                    const nextTrip = g ? trips.find((t) => t.id === g.tripId) : undefined
                    if (nextTrip?.cityPricing[0]) {
                      setDepartureCity(nextTrip.cityPricing[0].city)
                    }
                  }}
                  value={activeGroup?.id || ""}
                >
                  {groups.map((g) => {
                    const tr = tripMap.get(g.tripId)
                    return (
                      <option key={g.id} value={g.id}>
                        [{g.groupCode}] {g.schoolName} — {g.teacherFirstName}{" "}
                        {g.teacherLastName} ({tr?.title})
                      </option>
                    )
                  })}
                </select>
              </label>
            ) : (
              <label className="block text-xs font-bold text-[#14251c]">
                Choose Adult Expedition
                <select
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                  onChange={(e) => {
                    const nextTripId = e.target.value
                    setSelectedTripId(nextTripId)
                    const nextTrip = trips.find((t) => t.id === nextTripId)
                    if (nextTrip?.cityPricing[0]) {
                      setDepartureCity(nextTrip.cityPricing[0].city)
                    }
                  }}
                  value={activeTrip.id}
                >
                  {eligibleTrips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.startDate} to {t.endDate})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <label className="block text-xs font-bold text-[#14251c]">
                {mode === "parent" ? "Student First Name" : "First Name"}
                <input
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  required
                  value={firstName}
                />
              </label>
              <label className="block text-xs font-bold text-[#14251c]">
                Middle Name
                <input
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                  onChange={(e) => setMiddleName(e.target.value)}
                  placeholder="Optional"
                  value={middleName}
                />
              </label>
              <label className="block text-xs font-bold text-[#14251c]">
                Last Name
                <input
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  required
                  value={lastName}
                />
              </label>
              <label className="block text-xs font-bold text-[#14251c]">
                Date of Birth
                <input
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                  onChange={(e) => setDob(e.target.value)}
                  required
                  type="date"
                  value={dob}
                />
              </label>
              <label className="block text-xs font-bold text-[#14251c]">
                Gender
                <select
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                  onChange={(e) => setGender(e.target.value)}
                  value={gender}
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>
              <label className="block text-xs font-bold text-[#14251c]">
                Departure City (USD Pricing)
                <select
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                  onChange={(e) => setDepartureCity(e.target.value)}
                  value={departureCity}
                >
                  {activeTrip.cityPricing.map((cp) => (
                    <option key={cp.city} value={cp.city}>
                      {cp.city} — {formatUsd(cp.priceUsd)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold text-[#14251c] sm:col-span-2">
                {mode === "parent" ? "Student Email (optional)" : "Email Address"}
                <input
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required={mode === "adult"}
                  type="email"
                  value={email}
                />
              </label>
              <label className="block text-xs font-bold text-[#14251c]">
                Phone
                <input
                  className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(831) 555-0100"
                  value={phone}
                />
              </label>
            </div>

            {/* Parent / Guardian Section (Dynamically shown only for youth!) */}
            {mode === "parent" && (
              <div className="border-t border-[#e5ebe8] pt-4">
                <div className="mb-3 text-sm font-bold text-[#14251c]">
                  Step 2: Parent / Guardian Information
                </div>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <label className="block text-xs font-bold text-[#14251c]">
                    Relationship
                    <select
                      className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                      onChange={(e) => setGuardianRelation(e.target.value)}
                      value={guardianRelation}
                    >
                      <option value="Mother">Mother</option>
                      <option value="Father">Father</option>
                      <option value="Legal Guardian">Legal Guardian</option>
                    </select>
                  </label>
                  <label className="block text-xs font-bold text-[#14251c]">
                    Guardian First Name
                    <input
                      className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                      onChange={(e) => setGuardianFirst(e.target.value)}
                      required
                      value={guardianFirst}
                    />
                  </label>
                  <label className="block text-xs font-bold text-[#14251c]">
                    Guardian Last Name
                    <input
                      className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                      onChange={(e) => setGuardianLast(e.target.value)}
                      required
                      value={guardianLast}
                    />
                  </label>
                  <label className="block text-xs font-bold text-[#14251c] sm:col-span-2">
                    Guardian Email (receives receipts &amp; payment reminders)
                    <input
                      className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                      onChange={(e) => setGuardianEmail(e.target.value)}
                      required
                      type="email"
                      value={guardianEmail}
                    />
                  </label>
                  <label className="block text-xs font-bold text-[#14251c]">
                    Guardian Phone
                    <input
                      className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                      onChange={(e) => setGuardianPhone(e.target.value)}
                      required
                      value={guardianPhone}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Optional Protection & Add-ons */}
            <div className="border-t border-[#e5ebe8] pt-4">
              <div className="mb-2 text-sm font-bold text-[#14251c]">
                Optional Travel Protection &amp; Expedition Add-Ons
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {(["none", "basic", "cfar"] as const).map((tier) => (
                  <label
                    className={`cursor-pointer rounded-lg border p-3 text-xs transition ${
                      insuranceTier === tier
                        ? "border-[#14251c] bg-[#f4faf6]"
                        : "border-[#e5ebe8] bg-white"
                    }`}
                    key={tier}
                  >
                    <input
                      checked={insuranceTier === tier}
                      className="mr-2"
                      name="insuranceTier"
                      onChange={() => setInsuranceTier(tier)}
                      type="radio"
                    />
                    <strong>{INSURANCE_PRICES[tier].label}</strong> (
                    {formatUsd(INSURANCE_PRICES[tier].priceUsd)})
                    <div className="mt-1 text-[11px] text-[#52655b]">
                      {INSURANCE_PRICES[tier].summary}
                    </div>
                  </label>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#14251c]">
                  <input
                    checked={addOnMerch}
                    onChange={(e) => setAddOnMerch(e.target.checked)}
                    type="checkbox"
                  />
                  Add SE Expedition T-Shirt (+{formatUsd(MERCH_PRICE_USD)})
                </label>
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#14251c]">
                  <input
                    checked={addOnActivity}
                    onChange={(e) => setAddOnActivity(e.target.checked)}
                    type="checkbox"
                  />
                  Add Optional Field Excursion (+{formatUsd(OPTIONAL_ACTIVITY_PRICE_USD)})
                </label>
              </div>
            </div>
          </div>

          {/* Checkout Summary Sidebar */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-[#14251c] bg-white p-5">
              <div className="text-xs font-extrabold tracking-wider text-[#d95d39] uppercase">
                Payment Summary
              </div>
              <div className="mt-1 text-base font-bold text-[#14251c]">
                {activeTrip.title}
              </div>

              <div className="mt-4 space-y-2 border-y border-[#eef2ef] py-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#52655b]">Program ({departureCity})</span>
                  <strong>{formatUsd(currentCityPrice)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52655b]">
                    {INSURANCE_PRICES[insuranceTier].label}
                  </span>
                  <strong>{formatUsd(INSURANCE_PRICES[insuranceTier].priceUsd)}</strong>
                </div>
                {addOnMerch && (
                  <div className="flex justify-between">
                    <span className="text-[#52655b]">SE Expedition T-Shirt</span>
                    <strong>{formatUsd(MERCH_PRICE_USD)}</strong>
                  </div>
                )}
                {addOnActivity && (
                  <div className="flex justify-between">
                    <span className="text-[#52655b]">Optional Field Excursion</span>
                    <strong>{formatUsd(OPTIONAL_ACTIVITY_PRICE_USD)}</strong>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#eef2ef] pt-2 text-sm font-extrabold text-[#14251c]">
                  <span>Total Trip Cost</span>
                  <span>{formatUsd(totalPrice)}</span>
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="font-bold text-[#14251c]">Payment Option</div>
                <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#cdd7d1] px-3 py-2">
                  <span>
                    <input
                      checked={payOption === "deposit"}
                      className="mr-2"
                      name="payOption"
                      onChange={() => setPayOption("deposit")}
                      type="radio"
                    />
                    Pay Deposit + Milestone Plan
                  </span>
                  <strong>{formatUsd(activeTrip.depositUsd)}</strong>
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#cdd7d1] px-3 py-2">
                  <span>
                    <input
                      checked={payOption === "full"}
                      className="mr-2"
                      name="payOption"
                      onChange={() => setPayOption("full")}
                      type="radio"
                    />
                    Pay Complete Trip Now
                  </span>
                  <strong>{formatUsd(totalPrice)}</strong>
                </label>
              </div>

              <button
                className="mt-5 w-full cursor-pointer rounded-md bg-[#d95d39] px-4 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#c34e2c]"
                type="submit"
              >
                Pay {formatUsd(dueToday)} via Stripe Checkout (Demo)
              </button>
              <div className="mt-2.5 text-center text-[11px] text-[#52655b]">
                Supports Credit Card, Google Pay &amp; PayPal via Stripe — zero card data stored on SE servers.
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}
