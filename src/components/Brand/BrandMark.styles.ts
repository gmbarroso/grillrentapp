import { createStyles } from "../../lib/styles"

// Receitas de layout e estados; os componentes compartilhados definem a aparência dos controles.
export const styles = createStyles({
  "brand-mark": "tw:flex tw:flex-col tw:items-center tw:gap-[0.2rem]",
  "brand-avatar": "tw:w-[min(40%,_260px)] tw:max-w-[260px] tw:[&_img]:w-full tw:[&_img]:h-auto tw:[&_img]:block",
  "brand-wordmark": [
    "tw:flex tw:items-baseline tw:[letter-spacing:-0.025em] tw:[line-height:1] tw:text-[clamp(1.5rem,_5vw,_2.5rem)]",
    "tw:font-extrabold",
  ],
  "brand-wordmark-seu": "tw:[color:var(--color-navy)] tw:dark:[color:#dce8ff]",
  "brand-wordmark-ze": "tw:[color:var(--color-green)] tw:dark:[color:#6fe09f]",
  "brand-tagline": [
    "tw:m-0 tw:flex tw:items-center tw:gap-[0.65rem] tw:text-[clamp(0.65rem,_1.2vw,_0.95rem)] tw:[color:#0b2a66]",
    "tw:font-semibold tw:dark:[color:#c5d4ef]",
  ],
  "brand-tagline-line": [
    "tw:w-[clamp(1.9rem,_8vw,_3rem)] tw:h-[4px] tw:rounded-full tw:[background:#56c87a]",
    "tw:dark:[background:#6fe09f]",
  ],
  "brand-mark-compact": "tw:[&_.brand-avatar]:w-[44px] tw:gap-[0.15rem] tw:[&_.brand-wordmark]:text-xl tw:[&_.brand-tagline]:hidden",
})
