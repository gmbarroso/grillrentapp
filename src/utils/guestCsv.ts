export interface GuestInput {
  name: string
  document?: string
}

export interface CsvParseResult {
  guests: GuestInput[]
  duplicates: number
  invalid: number
}

export const MAX_GUESTS = 500
export const MAX_NAME_LENGTH = 120
const HEADER_PATTERN = /^(nome|name|convidado|convidados)$/i

export const normalizeName = (value: string): string =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toLowerCase()

const detectDelimiter = (line: string): string => {
  const candidates = [";", ",", "\t"]
  return candidates.reduce((best, current) => (line.split(current).length > line.split(best).length ? current : best), ",")
}

const splitCsvLine = (line: string, delimiter: string): string[] => {
  const cells: string[] = []
  let current = ""
  let inQuotes = false
  for (let index = 0; index < line.length; index++) {
    const char = line[index]
    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"'
        index++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === delimiter && !inQuotes) {
      cells.push(current)
      current = ""
    } else {
      current += char
    }
  }
  cells.push(current)
  return cells.map((cell) => cell.trim())
}

export function parseGuestCsv(text: string, existingNames: Iterable<string> = []): CsvParseResult {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim().length > 0)
  if (lines.length === 0) return { guests: [], duplicates: 0, invalid: 0 }

  const delimiter = detectDelimiter(lines[0])
  const seen = new Set(Array.from(existingNames, normalizeName))
  const guests: GuestInput[] = []
  let duplicates = 0
  let invalid = 0

  lines.forEach((line, index) => {
    const [rawName = "", rawDocument = ""] = splitCsvLine(line, delimiter)
    if (index === 0 && HEADER_PATTERN.test(rawName)) return

    const name = rawName.replace(/\s+/g, " ").trim()
    if (!name || name.length > MAX_NAME_LENGTH) {
      invalid++
      return
    }
    const key = normalizeName(name)
    if (seen.has(key)) {
      duplicates++
      return
    }
    seen.add(key)
    guests.push(rawDocument ? { name, document: rawDocument.slice(0, 40) } : { name })
  })

  return { guests, duplicates, invalid }
}
