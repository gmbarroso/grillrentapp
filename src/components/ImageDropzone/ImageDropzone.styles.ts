import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "image-dropzone-wrap": "tw:flex tw:gap-[0.8rem]",
  "image-dropzone": [
    "tw:w-[64px] tw:h-[64px] tw:border tw:border-dashed tw:border-border tw:rounded-xl tw:inline-flex",
    "tw:items-center tw:justify-center tw:text-primary tw:font-bold tw:bg-secondary tw:overflow-hidden",
    "tw:transition-all tw:duration-200 tw:[&.drag-active]:border-primary tw:[&.drag-active]:bg-card",
    "tw:[&.disabled]:opacity-70 tw:[&_img]:w-full tw:[&_img]:h-full tw:[&_img]:object-cover tw:[&_img]:block",
    "tw:dark:[&.drag-active]:bg-secondary tw:dark:[&.drag-active]:border-border",
  ],
  "image-dropzone-actions": [
    "tw:flex tw:flex-col tw:gap-[0.28rem] tw:[&_button]:border tw:[&_button]:border-solid",
    "tw:[&_button]:border-border tw:[&_button]:rounded-md tw:[&_button]:p-[0.4rem_0.6rem] tw:[&_button]:bg-card",
    "tw:[&_button]:text-foreground tw:[&_button]:inline-flex tw:[&_button]:items-center tw:[&_button]:gap-[0.3rem]",
    "tw:[&_button]:w-[fit-content] tw:[&_button]:cursor-pointer tw:[&_button:disabled]:opacity-55",
    "tw:[&_button:disabled]:cursor-not-allowed tw:[&_button.danger]:text-destructive",
    "tw:[&_small]:text-muted-foreground",
  ],
  "image-dropzone-input": "tw:hidden",
})
