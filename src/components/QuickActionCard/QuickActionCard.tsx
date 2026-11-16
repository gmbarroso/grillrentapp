import { ArrowUpRight, type LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Card } from "../ui/card"
import { cn } from "../../lib/utils"

interface QuickActionCardProps {
  title: string
  subtitle: string
  to: string
  icon: LucideIcon
  tone?: "blue" | "yellow"
}

export default function QuickActionCard({ title, subtitle, to, icon: Icon, tone = "blue" }: QuickActionCardProps) {
  return (
    <Link to={to} className="tw:group tw:block tw:h-full tw:rounded-xl tw:no-underline tw:outline-none tw:focus-visible:ring-[3px] tw:focus-visible:ring-ring/50">
      <Card className="tw:h-full tw:flex-row tw:items-center tw:gap-4 tw:p-5 tw:transition-[border-color,box-shadow] tw:group-hover:border-ring/50 tw:group-hover:shadow-md">
        <div className={cn("tw:flex tw:size-12 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-lg", tone === "blue" ? "tw:bg-primary/10 tw:text-primary" : "tw:bg-warning/15 tw:text-foreground")}>
          <Icon size={22} aria-hidden="true" />
        </div>
        <div className="tw:min-w-0 tw:flex-1 tw:space-y-1">
          <strong className="tw:block tw:text-base tw:font-semibold">{title}</strong>
          <span className="tw:block tw:text-sm tw:text-muted-foreground">{subtitle}</span>
        </div>
        <ArrowUpRight className="tw:size-5 tw:shrink-0 tw:text-muted-foreground tw:transition-colors tw:group-hover:text-primary" aria-hidden="true" />
      </Card>
    </Link>
  )
}
