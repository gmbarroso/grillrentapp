import { useEffect, useState } from "react"
import { fetchWithAuthHandling, getApiBaseUrl } from "../../utils/api"
import LegalAcceptance from "../../components/LegalAcceptance/LegalAcceptance"
import type { LegalDocument } from "../../utils/reservationPayments"
export default function ContractCopies() {
  const [copies, setCopies] = useState<
    {
      id: string
      purpose: string
      document: LegalDocument
      acceptedAt: string
    }[]
  >([])
  useEffect(() => {
    let active = true
    void fetchWithAuthHandling(`${getApiBaseUrl()}/legal/copies`, {
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) return
        const data = await r.json()
        if (active) setCopies(data.copies || [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])
  if (!copies.length) return null
  return (
    <section className="tw:mt-6 tw:space-y-4 tw:rounded-xl tw:border tw:bg-card tw:p-5">
      <h2 className="tw:text-lg tw:font-semibold">
        Contratos e condições aceitas
      </h2>
      {copies.map((copy) => (
        <article key={copy.id} className="tw:space-y-2">
          <p className="tw:text-sm">
            Aceite registrado em{" "}
            {new Date(copy.acceptedAt).toLocaleString("pt-BR")}
          </p>
          <LegalAcceptance
            document={copy.document}
            accepted
            disabled
            onChange={() => {}}
            label={
              copy.purpose === "receiving"
                ? "Condições de recebimentos aceitas pelo representante"
                : "Termos do serviço aceitos pelo representante"
            }
          />
        </article>
      ))}
    </section>
  )
}
