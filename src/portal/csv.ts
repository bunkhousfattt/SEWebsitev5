export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | undefined | null)[][],
) {
  const escapeCell = (value: string | number | boolean | undefined | null) => {
    const str = value == null ? "" : String(value)
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const lines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ]

  const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function isPaymentOverdue(nextDueDate: string, balanceDue: number) {
  if (balanceDue <= 0 || nextDueDate === "Paid in full") return false
  const parsed = Date.parse(nextDueDate)
  if (Number.isNaN(parsed)) return false
  return parsed < Date.now()
}
