import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "dashboard-layout": [
    "tw:min-h-dvh tw:bg-background tw:[&.sidebar-collapsed_.dashboard-main]:ml-[var(--sidebar-width-collapsed)]",
    "tw:max-[760.02px]:[&.sidebar-collapsed_.dashboard-main]:ml-0 tw:max-[760.02px]:h-auto tw:max-[760.02px]:min-h-dvh tw:max-[760.02px]:overflow-visible",
  ],
  "dashboard-main": [
    "tw:ml-[var(--sidebar-width-expanded)] tw:min-w-0 tw:h-dvh tw:flex tw:flex-col tw:overflow-hidden",
    "tw:transition-all tw:duration-200 tw:max-[760.02px]:ml-0 tw:max-[760.02px]:h-auto tw:max-[760.02px]:min-h-0",
    "tw:max-[760.02px]:overflow-visible tw:max-[760.02px]:transition-all tw:max-[760.02px]:duration-200",
  ],
  "dashboard-shell-topbar": [
    "tw:h-[var(--topbar-height)] tw:border-b tw:border-solid tw:border-border tw:bg-card tw:p-[0_1rem] tw:flex",
    "tw:justify-between tw:items-center tw:gap-[0.85rem] tw:max-[760.02px]:p-[0_0.75rem]",
  ],
  "dashboard-shell-topbar-left": [
    "tw:flex tw:items-center tw:gap-[0.7rem] tw:min-w-0 tw:[&_h1]:m-0 tw:[&_h1]:text-base tw:[&_h1]:font-bold",
    "tw:[&_h1]:text-foreground tw:[&_h1]:overflow-hidden tw:[&_h1]:[text-overflow:ellipsis]",
    "tw:[&_h1]:whitespace-nowrap",
  ],
  "dashboard-shell-sidebar-toggle": [
    "tw:border tw:border-solid tw:border-border tw:bg-secondary tw:text-foreground tw:w-[31px] tw:h-[31px]",
    "tw:rounded-md tw:inline-flex tw:items-center tw:justify-center tw:shrink-0 tw:cursor-pointer",
    "tw:[&:hover]:bg-muted",
  ],
  "dashboard-shell-topbar-meta": [
    "tw:flex tw:items-center tw:gap-[0.8rem] tw:text-muted-foreground tw:text-sm tw:whitespace-nowrap",
    "tw:[&_b]:text-primary tw:[&_b]:border tw:[&_b]:border-solid tw:[&_b]:border-border tw:[&_b]:bg-secondary",
    "tw:[&_b]:rounded-md tw:[&_b]:p-[0.1rem_0.45rem] tw:[&_b]:text-xs tw:max-[760.02px]:text-xs",
    "tw:max-[760.02px]:gap-[0.55rem] tw:max-[760.02px]:[&_span]:hidden",
  ],
  "dashboard-main-content": "tw:flex-1 tw:min-h-0 tw:overflow-auto tw:p-5 tw:max-[760.02px]:overflow-visible tw:max-[760.02px]:p-[0.85rem]",
})
