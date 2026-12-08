import { type FormEvent, useMemo, useState } from "react"
import { isPaymentOverdue } from "./csv"
import type { DocStatus, TeacherGroup, Traveler, Trip } from "./types"

type TeacherPortalProps = {
  trips: Trip[]
  groups: TeacherGroup[]
  travelers: Traveler[]
  travefyBridgeMode: boolean
  onCreateGroup: (group: TeacherGroup) => void
}

const DOC_BADGE: Record<DocStatus, string> = {
  verified: "bg-emerald-100 text-emerald-900",
  submitted: "bg-amber-100 text-amber-900",
  missing: "bg-rose-100 text-rose-900",
}

export default function TeacherPortal({
  trips,
  groups,
  travelers,
  travefyBridgeMode,
  onCreateGroup,
}: TeacherPortalProps) {
  const youthTrips = useMemo(
    () => trips.filter((t) => t.audience === "youth"),
    [trips],
  )
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    groups[0]?.id || "",
  )
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [schoolName, setSchoolName] = useState("")
  const [teacherFirst, setTeacherFirst] = useState("")
  const [teacherLast, setTeacherLast] = useState("")
  const [teacherEmail, setTeacherEmail] = useState("")
  const [teacherPhone, setTeacherPhone] = useState("")
  const [tripId, setTripId] = useState(youthTrips[0]?.id || "")
  const [targetSpots, setTargetSpots] = useState("15")
  const [notice, setNotice] = useState<string | null>(null)

  const activeGroup =
    groups.find((g) => g.id === selectedGroupId) || groups[0] || null
  const activeTrip = activeGroup
    ? trips.find((t) => t.id === activeGroup.tripId) || null
    : null
  const groupStudents = useMemo(
    () =>
      activeGroup
        ? travelers.filter((t) => t.groupId === activeGroup.id)
        : [],
    [travelers, activeGroup],
  )

  const handleCreateGroup = (e: FormEvent) => {
    e.preventDefault()
    if (!schoolName.trim() || !teacherLast.trim() || !tripId) return

    const prefix = schoolName
      .replace(/[^A-Za-z]/g, "")
      .slice(0, 4)
      .toUpperCase()
      .padEnd(3, "X")
    const randomNum = Math.floor(10 + Math.random() * 89)
    const code = `${prefix}-SE${randomNum}`

    const newGroup: TeacherGroup = {
      id: `grp-${Date.now()}`,
      tripId,
      groupCode: code,
      schoolName: schoolName.trim(),
      teacherFirstName: teacherFirst.trim() || "Teacher",
      teacherLastName: teacherLast.trim(),
      teacherEmail: teacherEmail.trim() || "teacher@school.edu",
      teacherPhone: teacherPhone.trim() || "(555) 555-0199",
      targetSpots: Math.max(5, Number(targetSpots) || 15),
      createdAt: new Date().toISOString().slice(0, 10),
    }

    onCreateGroup(newGroup)
    setSelectedGroupId(newGroup.id)
    setShowCreateForm(false)
    setSchoolName("")
    setTeacherFirst("")
    setTeacherLast("")
    setTeacherEmail("")
    setTeacherPhone("")
    setNotice(
      `Group created! Share code "${code}" with parents — you can test it right now in the Parent Portal tab.`,
    )
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          {notice}
        </div>
      )}

      {/* Header & Group Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e5ebe8] bg-white p-5">
        <div>
          <div className="text-xs font-extrabold tracking-wider text-[#d95d39] uppercase">
            Teacher / Group Leader Workspace
          </div>
          <div className="mt-1 text-lg font-bold text-[#14251c]">
            Lead a Youth Group &amp; Track Student Readiness
          </div>
          <p className="pt-0.5 mb-0 text-xs text-[#52655b]">
            Teachers see who is signed up, whether forms are complete, and whether payments are on track — without exposing private family credit card details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {groups.length > 0 && (
            <select
              className="rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-semibold text-[#14251c]"
              onChange={(e) => setSelectedGroupId(e.target.value)}
              value={activeGroup?.id || ""}
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.schoolName} ({g.teacherFirstName} {g.teacherLastName})
                </option>
              ))}
            </select>
          )}
          <button
            className="cursor-pointer rounded-md bg-[#d95d39] px-4 py-2 text-sm font-bold text-white hover:bg-[#c34e2c]"
            onClick={() => setShowCreateForm((v) => !v)}
            type="button"
          >
            {showCreateForm ? "Cancel" : "+ Create New Youth Group"}
          </button>
        </div>
      </div>

      {/* Create New Group Form */}
      {showCreateForm && (
        <form
          className="rounded-xl border border-[#d95d39]/40 bg-white p-5 shadow-xs"
          onSubmit={handleCreateGroup}
        >
          <div className="mb-1 text-base font-bold text-[#14251c]">
            Register to Lead a Youth Program
          </div>
          <p className="mb-4 text-xs text-[#52655b]">
            Creates a dedicated school group and generates a unique join code for parents.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block text-xs font-bold text-[#14251c] md:col-span-2">
              Choose Youth Program
              <select
                className="mt-1 w-full rounded-md border border-[#cdd7d1] bg-white px-3 py-2 text-sm font-normal"
                onChange={(e) => setTripId(e.target.value)}
                value={tripId}
              >
                {youthTrips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.startDate})
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-bold text-[#14251c]">
              Target Student Spots
              <input
                className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                min={5}
                onChange={(e) => setTargetSpots(e.target.value)}
                type="number"
                value={targetSpots}
              />
            </label>
            <label className="block text-xs font-bold text-[#14251c]">
              School / Organization Name
              <input
                className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g., Pacific Coast High School"
                required
                value={schoolName}
              />
            </label>
            <label className="block text-xs font-bold text-[#14251c]">
              Teacher First Name
              <input
                className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                onChange={(e) => setTeacherFirst(e.target.value)}
                placeholder="e.g., Jordan"
                required
                value={teacherFirst}
              />
            </label>
            <label className="block text-xs font-bold text-[#14251c]">
              Teacher Last Name
              <input
                className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                onChange={(e) => setTeacherLast(e.target.value)}
                placeholder="e.g., Morales"
                required
                value={teacherLast}
              />
            </label>
            <label className="block text-xs font-bold text-[#14251c]">
              Teacher Email
              <input
                className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                onChange={(e) => setTeacherEmail(e.target.value)}
                placeholder="jmorales@school.edu"
                required
                type="email"
                value={teacherEmail}
              />
            </label>
            <label className="block text-xs font-bold text-[#14251c]">
              Teacher Phone
              <input
                className="mt-1 w-full rounded-md border border-[#cdd7d1] px-3 py-2 text-sm font-normal"
                onChange={(e) => setTeacherPhone(e.target.value)}
                placeholder="(831) 555-0199"
                required
                value={teacherPhone}
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <button
              className="cursor-pointer rounded-md border border-[#cdd7d1] px-4 py-2 text-sm font-semibold"
              onClick={() => setShowCreateForm(false)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="cursor-pointer rounded-md bg-[#14251c] px-4 py-2 text-sm font-bold text-white"
              type="submit"
            >
              Create Group &amp; Generate Parent Join Code
            </button>
          </div>
        </form>
      )}

      {/* Active Group Overview */}
      {activeGroup && activeTrip && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-[#e5ebe8] bg-white p-5 lg:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900 uppercase">
                    {activeTrip.theme} • {activeTrip.durationLabel}
                  </span>
                  <div className="mt-1.5 text-lg font-extrabold text-[#14251c]">
                    {activeTrip.title}
                  </div>
                  <div className="text-xs text-[#52655b]">
                    {activeGroup.schoolName} • Led by{" "}
                    <strong>
                      {activeGroup.teacherFirstName} {activeGroup.teacherLastName}
                    </strong>{" "}
                    • Dates: {activeTrip.startDate} to {activeTrip.endDate}
                  </div>
                </div>
                {travefyBridgeMode ? (
                  <a
                    className="rounded-md border border-[#14251c] px-3.5 py-2 text-xs font-bold text-[#14251c] hover:bg-[#f2f5f3]"
                    href={activeTrip.travefyItineraryUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open Travefy Itinerary ↗
                  </a>
                ) : (
                  <span className="rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
                    Built-In Itinerary Ready
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-[#fafbf9] p-3">
                  <div className="text-[11px] font-bold text-[#52655b] uppercase">
                    Enrolled Students
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-[#14251c]">
                    {groupStudents.length}{" "}
                    <span className="text-sm font-normal text-[#52655b]">
                      / {activeGroup.targetSpots}
                    </span>
                  </div>
                </div>
                <div className="rounded-lg bg-[#fafbf9] p-3">
                  <div className="text-[11px] font-bold text-[#52655b] uppercase">
                    All Forms Verified
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-[#246b3b]">
                    {
                      groupStudents.filter(
                        (s) =>
                          s.docs.passport === "verified" &&
                          s.docs.medicalRelease === "verified" &&
                          s.docs.behavioralContract === "verified",
                      ).length
                    }{" "}
                    <span className="text-sm font-normal text-[#52655b]">
                      / {groupStudents.length}
                    </span>
                  </div>
                </div>
                <div className="rounded-lg bg-[#fafbf9] p-3">
                  <div className="text-[11px] font-bold text-[#52655b] uppercase">
                    Payments On Track
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-[#14251c]">
                    {
                      groupStudents.filter(
                        (s) =>
                          !isPaymentOverdue(
                            s.nextDueDate,
                            s.totalPriceUsd - s.amountPaidUsd,
                          ),
                      ).length
                    }{" "}
                    <span className="text-sm font-normal text-[#52655b]">
                      / {groupStudents.length}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Shareable Parent Join Code Box */}
            <div className="flex flex-col justify-between rounded-xl border border-[#14251c] bg-[#14251c] p-5 text-white">
              <div>
                <div className="text-xs font-bold tracking-wider text-[#f7a88e] uppercase">
                  Share With Parents
                </div>
                <div className="mt-1 text-sm text-white/80">
                  Parents enter this code when registering so their child is automatically placed on your trip roster:
                </div>
                <div className="mt-4 rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-center font-mono text-2xl font-extrabold tracking-widest">
                  {activeGroup.groupCode}
                </div>
              </div>
              <button
                className="mt-4 w-full cursor-pointer rounded-md bg-[#d95d39] px-3 py-2 text-xs font-bold text-white hover:bg-[#c34e2c]"
                onClick={() => {
                  navigator.clipboard?.writeText(activeGroup.groupCode)
                  setNotice(
                    `Copied join code ${activeGroup.groupCode} to clipboard!`,
                  )
                }}
                type="button"
              >
                Copy Group Join Code
              </button>
            </div>
          </div>

          {/* Student Roster Table */}
          <div className="overflow-x-auto rounded-xl border border-[#e5ebe8] bg-white">
            <div className="flex items-center justify-between border-b border-[#e5ebe8] px-5 py-3.5">
              <div className="text-sm font-bold text-[#14251c]">
                Live Student Roster — {activeGroup.schoolName}
              </div>
              <span className="text-xs text-[#52655b]">
                Updates automatically when parents register or SE verifies forms
              </span>
            </div>
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e5ebe8] bg-[#fafbf9] text-xs font-bold text-[#52655b] uppercase">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Parent / Guardian</th>
                  <th className="px-4 py-3">Departure</th>
                  <th className="px-4 py-3">Passport</th>
                  <th className="px-4 py-3">Medical</th>
                  <th className="px-4 py-3">Contract</th>
                  <th className="px-4 py-3">Payment Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2ef]">
                {groupStudents.map((s) => {
                  const balance = s.totalPriceUsd - s.amountPaidUsd
                  const overdue = isPaymentOverdue(s.nextDueDate, balance)
                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-bold text-[#14251c]">
                        {s.firstName} {s.lastName}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#33463c]">
                        <div className="font-semibold">
                          {s.guardian
                            ? `${s.guardian.firstName} ${s.guardian.lastName}`
                            : "-"}
                        </div>
                        <div className="text-[#52655b]">
                          {s.guardian?.email} • {s.guardian?.phone}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">{s.departureCity}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${DOC_BADGE[s.docs.passport]}`}
                        >
                          {s.docs.passport}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${DOC_BADGE[s.docs.medicalRelease]}`}
                        >
                          {s.docs.medicalRelease}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${DOC_BADGE[s.docs.behavioralContract]}`}
                        >
                          {s.docs.behavioralContract}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {balance <= 0 ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                            Paid in Full
                          </span>
                        ) : overdue ? (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                            Milestone Overdue
                          </span>
                        ) : (
                          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-900">
                            On Track
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {groupStudents.length === 0 && (
                  <tr>
                    <td
                      className="px-4 py-8 text-center text-sm text-[#52655b]"
                      colSpan={7}
                    >
                      No students enrolled in this group yet. Switch to the{" "}
                      <strong>Parent Portal</strong> tab and register a student using code{" "}
                      <strong className="font-mono">{activeGroup.groupCode}</strong> to see them appear here instantly!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
