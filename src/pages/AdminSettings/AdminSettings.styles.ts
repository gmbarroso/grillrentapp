import { createStyles } from "../../lib/styles"

export const styles = createStyles({
  "admin-settings-page": "tw:flex tw:flex-col tw:gap-4",
  "admin-page-heading": "tw:[&_h2]:text-2xl tw:[&_h2]:font-semibold tw:[&_p]:mt-1 tw:[&_p]:text-muted-foreground",
  "admin-settings-grid": "tw:grid tw:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] tw:items-stretch tw:gap-3",
  "settings-card": "tw:gap-0 tw:p-3.5 tw:shadow-sm tw:[&.disabled]:opacity-60 tw:[&_h3]:text-base tw:[&_h3]:font-semibold tw:[&_p]:mt-1 tw:[&_p]:mb-3 tw:[&_p]:text-sm tw:[&_p]:text-muted-foreground",
  "settings-card-head": "tw:mb-2 tw:flex tw:items-center tw:justify-between tw:gap-2",
  "settings-icon": [
    "tw:inline-flex tw:size-8 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-lg",
    "tw:[&.blue]:bg-primary/10 tw:[&.blue]:text-primary tw:[&.green]:bg-success/10 tw:[&.green]:text-success",
    "tw:[&.yellow]:bg-warning/10 tw:[&.yellow]:text-warning tw:[&.cyan]:bg-cyan-500/10 tw:[&.cyan]:text-cyan-700 tw:dark:[&.cyan]:text-cyan-300",
    "tw:[&.red]:bg-destructive/10 tw:[&.red]:text-destructive",
  ],
  "status-chip": [
    "tw:rounded-full tw:border tw:border-border tw:px-2 tw:py-0.5 tw:text-xs tw:font-medium",
    "tw:[&.connected]:border-success/20 tw:[&.connected]:bg-success/10 tw:[&.connected]:text-success",
    "tw:[&.disconnected]:border-destructive/20 tw:[&.disconnected]:bg-destructive/10 tw:[&.disconnected]:text-destructive",
    "tw:[&.soon]:text-muted-foreground tw:[&.loading]:text-muted-foreground",
    "tw:[&.warning]:border-warning/30 tw:[&.warning]:bg-warning/10 tw:[&.warning]:text-warning",
    "tw:[&.unconfigured]:border-warning/30 tw:[&.unconfigured]:bg-warning/10 tw:[&.unconfigured]:text-warning",
    "tw:[&.unavailable]:border-destructive/20 tw:[&.unavailable]:bg-destructive/10 tw:[&.unavailable]:text-destructive",
  ],
  "settings-link": "tw:mt-auto tw:inline-flex tw:items-center tw:gap-1 tw:font-semibold tw:text-primary tw:no-underline tw:transition-colors tw:hover:text-primary/80 tw:hover:underline tw:focus-visible:outline-2 tw:focus-visible:outline-ring",
})
