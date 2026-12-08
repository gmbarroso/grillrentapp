import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "../../components/ui/button"
import { DoormanView } from "./DoormanView"
import { ResidentBookingView } from "./ResidentBookingView"
import { PrototypeProvider, usePrototype } from "./prototypeStore"

type View = "resident" | "doorman"

function PrototypeShell() {
  const [view, setView] = useState<View>("resident")
  const { reset } = usePrototype()

  return (
    <div className="tw:flex tw:min-h-dvh tw:flex-col tw:bg-background">
      <header className="tw:border-b tw:border-border tw:bg-card">
        <div className="tw:mx-auto tw:flex tw:w-full tw:max-w-3xl tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:py-3">
          <p className="tw:text-xs tw:text-muted-foreground">
            <span className="tw:font-semibold tw:text-foreground">Protótipo</span> · dados de exemplo, sem login, só em desenvolvimento
          </p>
          <div className="tw:flex tw:items-center tw:gap-2">
            <div role="tablist" aria-label="Escolha a visão" className="tw:flex tw:gap-1 tw:rounded-lg tw:bg-muted tw:p-1">
              {(["resident", "doorman"] as View[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={view === option}
                  onClick={() => setView(option)}
                  className={`tw:h-8 tw:rounded-md tw:px-3 tw:text-sm tw:font-medium ${view === option ? "tw:bg-background tw:text-foreground tw:shadow-xs" : "tw:text-muted-foreground"}`}
                >
                  {option === "resident" ? "Morador" : "Porteiro"}
                </button>
              ))}
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={reset} aria-label="Recomeçar o protótipo">
              <RotateCcw aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>
      <main className="tw:mx-auto tw:w-full tw:max-w-3xl tw:px-4 tw:py-6">
        {view === "resident" ? <ResidentBookingView onOpenDoorman={() => setView("doorman")} /> : <DoormanView />}
      </main>
    </div>
  )
}

export default function GuestListPrototype() {
  return (
    <PrototypeProvider>
      <PrototypeShell />
    </PrototypeProvider>
  )
}
