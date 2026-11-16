import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"
interface TooltipProps { content: string; iconText?: string }
export default function Tooltip({ content, iconText = "?" }: TooltipProps) {
  return <TooltipProvider><UiTooltip><TooltipTrigger asChild>
    <button type="button" aria-label={content} className="tw:inline-flex tw:size-5 tw:shrink-0 tw:items-center tw:justify-center tw:rounded-full tw:border tw:border-border tw:bg-muted tw:text-xs tw:font-semibold tw:text-muted-foreground tw:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-ring">{iconText}</button>
  </TooltipTrigger><TooltipContent className="tw:max-w-64 tw:border tw:border-border tw:shadow-md">{content}</TooltipContent></UiTooltip></TooltipProvider>
}
