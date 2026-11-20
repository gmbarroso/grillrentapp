import { useState } from "react"
import type { LegalDocument } from "../../utils/reservationPayments"

export default function LegalAcceptance({
  document,
  accepted,
  onChange,
  label,
  disabled = false,
}: {
  document: LegalDocument
  accepted: boolean
  onChange: (accepted: boolean) => void
  label: string
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="tw:space-y-3">
      <button
        type="button"
        className="tw:text-primary tw:underline"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {open ? "Fechar" : "Ler"} {document.title}
      </button>
      {open && (
        <section
          className="tw:max-h-80 tw:overflow-y-auto tw:rounded-xl tw:border tw:p-4"
          aria-label={document.title}
        >
          <p className="tw:mb-3 tw:text-sm tw:text-muted-foreground">
            Versão {document.version}
          </p>
          <div className="tw:whitespace-pre-wrap tw:break-words tw:text-sm tw:leading-relaxed">
            {document.text}
          </div>
          <button
            type="button"
            className="tw:mt-3 tw:text-primary tw:underline"
            onClick={() => {
              const href = URL.createObjectURL(
                new Blob([document.text], { type: "text/plain;charset=utf-8" }),
              )
              const link = window.document.createElement("a")
              link.href = href
              link.download = `termos-${document.version}.txt`
              link.click()
              URL.revokeObjectURL(href)
            }}
          >
            Baixar uma cópia
          </button>
        </section>
      )}
      <label className="tw:flex tw:items-start tw:gap-3 tw:text-sm tw:leading-relaxed">
        <input
          type="checkbox"
          className="tw:mt-1"
          checked={accepted}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          required
        />
        {label}
      </label>
    </div>
  )
}
