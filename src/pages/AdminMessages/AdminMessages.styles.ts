import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "admin-messages-page": "tw:flex tw:flex-col tw:gap-4",
  "admin-messages-header": [
    "tw:[&_h2]:m-0 tw:[&_h2]:text-[2rem] tw:[&_h2]:text-foreground tw:[&_p]:m-[0.4rem_0_0]",
    "tw:[&_p]:text-muted-foreground",
  ],
  "admin-messages-stats": [
    "tw:grid tw:grid-cols-[repeat(4,_minmax(0,_1fr))] tw:gap-[0.8rem] tw:[&_article]:border",
    "tw:[&_article]:border-solid tw:[&_article]:border-border tw:[&_article]:rounded-xl tw:[&_article]:p-4",
    "tw:[&_article]:bg-card tw:[&_article]:flex tw:[&_article]:flex-col tw:[&_article]:gap-1 tw:[&_strong]:text-2xl",
    "tw:[&_strong]:text-foreground tw:[&_span]:text-muted-foreground tw:[&_span]:font-semibold",
    "tw:max-[960.02px]:grid-cols-[1fr_1fr] tw:max-[640.02px]:grid-cols-[1fr]",
  ],
  "admin-messages-tabs": [
    "tw:grid tw:grid-cols-[repeat(4,_minmax(0,_1fr))] tw:border tw:border-solid tw:border-border tw:rounded-xl",
    "tw:overflow-hidden tw:[&_button]:border-0 tw:[&_button]:bg-secondary tw:[&_button]:text-foreground",
    "tw:[&_button]:font-bold tw:[&_button]:p-3 tw:[&_button]:cursor-pointer tw:[&_button.active]:bg-card",
    "tw:max-[960.02px]:grid-cols-[1fr_1fr] tw:max-[640.02px]:grid-cols-[1fr]",
  ],
  "admin-messages-list": "tw:flex tw:flex-col tw:gap-[0.8rem]",
  "admin-messages-skeleton-list": "tw:flex tw:flex-col tw:gap-[0.8rem]",
  "admin-messages-skeleton-meta": "tw:mt-[0.55rem] tw:flex tw:flex-wrap tw:gap-[0.45rem]",
  "admin-message-card": [
    "tw:relative tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:p-4",
    "tw:[&.expanded]:bg-secondary tw:[&.expanded]:border-border",
  ],
  "admin-message-summary": "tw:w-full tw:border-0 tw:bg-transparent tw:text-left tw:cursor-pointer tw:pr-8",
  "admin-message-topline": [
    "tw:flex tw:items-center tw:justify-between tw:gap-3 tw:[&_h3]:m-0 tw:[&_h3]:text-foreground tw:[&_h3]:text-lg",
    "tw:[&_span]:text-muted-foreground tw:[&_span]:text-sm tw:max-[640.02px]:flex-col tw:max-[640.02px]:items-start",
  ],
  "admin-message-meta": "tw:mt-[0.6rem] tw:flex tw:flex-wrap tw:gap-2 tw:items-center tw:text-muted-foreground",
  "admin-message-delete-trigger": [
    "tw:ml-auto tw:inline-flex tw:items-center tw:justify-center tw:w-[1.9rem] tw:h-[1.9rem] tw:border-0",
    "tw:rounded-full tw:bg-transparent tw:text-destructive tw:cursor-pointer",
    "tw:[&:hover]:[background:rgba(239,_68,_68,_0.14)]",
  ],
  "category-chip": [
    "tw:inline-flex tw:items-center tw:gap-[0.28rem] tw:rounded-full tw:p-[0.2rem_0.55rem] tw:text-xs tw:font-bold",
    "tw:[&.suggestion]:bg-primary/10 tw:[&.suggestion]:text-success tw:[&.complaint]:bg-card",
    "tw:[&.complaint]:text-destructive tw:[&.question]:bg-primary/10 tw:[&.question]:text-primary",
    "tw:dark:[&.suggestion]:bg-secondary tw:dark:[&.suggestion]:text-foreground tw:dark:[&.complaint]:bg-secondary",
    "tw:dark:[&.complaint]:text-foreground tw:dark:[&.question]:bg-secondary tw:dark:[&.question]:text-foreground",
  ],
  "status-chip": [
    "tw:inline-flex tw:items-center tw:gap-[0.28rem] tw:rounded-full tw:p-[0.2rem_0.55rem] tw:text-xs tw:font-bold",
    "tw:[&.unread]:bg-card tw:[&.unread]:text-destructive tw:[&.read]:bg-card tw:[&.read]:text-muted-foreground",
    "tw:[&.replied]:bg-primary/10 tw:[&.replied]:text-success tw:dark:[&.unread]:bg-secondary",
    "tw:dark:[&.unread]:text-foreground tw:dark:[&.read]:bg-secondary tw:dark:[&.read]:text-muted-foreground",
    "tw:dark:[&.replied]:bg-secondary tw:dark:[&.replied]:text-foreground",
  ],
  "admin-message-body": "tw:mt-4 tw:pt-4 tw:border-t tw:border-solid tw:border-border tw:flex tw:flex-col tw:gap-4",
  "admin-message-content": "tw:m-0 tw:[white-space:pre-wrap] tw:text-foreground",
  "admin-message-attachments": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-card tw:p-[0.85rem] tw:[&_h4]:m-[0_0_0.6rem]",
    "tw:[&_h4]:text-sm tw:[&_h4]:text-muted-foreground tw:[&_h4]:uppercase",
  ],
  "admin-message-attachments-grid": "tw:grid tw:grid-cols-[repeat(auto-fill,_minmax(110px,_1fr))] tw:gap-[0.55rem]",
  "admin-message-attachment-item": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:overflow-hidden tw:bg-secondary tw:block",
    "tw:min-h-[90px] tw:[&_img]:w-full tw:[&_img]:h-full tw:[&_img]:min-h-[90px] tw:[&_img]:object-cover",
    "tw:[&_img]:block",
  ],
  "admin-message-replies": [
    "tw:border tw:border-solid tw:border-border tw:rounded-xl tw:bg-secondary tw:p-[0.85rem]",
    "tw:[&_h4]:m-[0_0_0.6rem] tw:[&_h4]:text-sm tw:[&_h4]:text-muted-foreground tw:[&_h4]:uppercase",
  ],
  "admin-message-reply-item": "tw:p-[0.55rem_0] tw:border-b tw:border-solid tw:border-border tw:[&:last-child]:border-b-0 tw:[&_p]:m-0",
  "admin-message-reply-header": [
    "tw:flex tw:flex-wrap tw:gap-2 tw:items-center tw:mb-[0.3rem] tw:[&_span]:text-muted-foreground",
    "tw:[&_span]:text-xs tw:[&_small]:text-muted-foreground tw:[&_small]:text-xs",
  ],
  "admin-message-expand-button": [
    "tw:absolute tw:right-[0.85rem] tw:top-[0.95rem] tw:border-0 tw:bg-transparent tw:text-muted-foreground",
    "tw:cursor-pointer",
  ],
  "admin-messages-empty": "tw:m-0 tw:text-muted-foreground tw:text-center tw:p-6",
  "admin-message-modal-actions": "tw:mt-4 tw:flex tw:justify-end tw:gap-2",
})
