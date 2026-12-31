export const isDate = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v)
}

export const isMonth = (v) => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)

// Money is stored in paise (whole numbers) to avoid rounding errors. Returns null if invalid.
export const toPaise = (v) => {
  const n = Math.round(Number(v) * 100)
  return Number.isSafeInteger(n) && n > 0 && n <= 1e11 ? n : null
}
