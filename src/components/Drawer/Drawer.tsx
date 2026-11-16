import type { ReactNode } from "react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog"
import { cn } from "../../lib/utils"

interface DrawerProps { isOpen: boolean; onClose: () => void; children: ReactNode; closeButton?: boolean; side?: "right" | "left" }
export default function Drawer({ isOpen, onClose, children, closeButton = true, side = "right" }: DrawerProps) {
  return <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
    <DialogContent showCloseButton={closeButton} className={cn("drawer-panel tw:inset-y-0 tw:top-0 tw:flex tw:flex-col tw:gap-0 tw:border-0 tw:p-0 tw:h-dvh tw:max-h-dvh tw:w-[min(100vw,540px)] tw:max-w-none tw:translate-x-0 tw:translate-y-0 tw:overflow-hidden tw:rounded-none tw:sm:max-w-none", side === "right" ? "tw:left-auto tw:right-0" : "tw:left-0 tw:right-auto")}>
      <DialogTitle className="tw:sr-only">Detalhes</DialogTitle>
      <DialogDescription className="tw:sr-only">Consulte as informações e ações disponíveis no painel.</DialogDescription>
      {children}
    </DialogContent>
  </Dialog>
}
