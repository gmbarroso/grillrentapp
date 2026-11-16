import type { ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog"

interface ModalProps { isOpen: boolean; onClose: () => void; children: ReactNode; wide?: boolean; className?: string }
export default function Modal({ isOpen, onClose, children, wide = false, className }: ModalProps) {
  return <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
    <DialogContent className={cn("modal-content tw:max-h-[85dvh] tw:overflow-y-auto", wide && "tw:sm:max-w-4xl", className)}>
      <DialogTitle className="tw:sr-only">Detalhes</DialogTitle>
      <DialogDescription className="tw:sr-only">Consulte as informações e ações disponíveis nesta janela.</DialogDescription>
      {children}
    </DialogContent>
  </Dialog>
}
