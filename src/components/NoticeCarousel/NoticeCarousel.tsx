import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import type { Notice } from "../../types"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { cn } from "../../lib/utils"

interface NoticeCarouselProps {
  notices: Notice[]
  unreadNoticeIds?: Set<string>
}

const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" })

export default function NoticeCarousel({ notices, unreadNoticeIds }: NoticeCarouselProps) {
  const { t } = useTranslation()
  const [activeIndex, setActiveIndex] = useState(0)
  const hasManyNotices = notices.length > 1

  useEffect(() => {
    setActiveIndex(0)
  }, [notices.length])

  useEffect(() => {
    if (!hasManyNotices) return

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % notices.length)
    }, 6000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [hasManyNotices, notices.length])

  const activeNotice = useMemo(() => notices[activeIndex], [activeIndex, notices])

  if (!activeNotice) {
    return null
  }

  const changeNotice = (nextIndex: number) => {
    if (nextIndex < 0) {
      setActiveIndex(notices.length - 1)
      return
    }

    if (nextIndex >= notices.length) {
      setActiveIndex(0)
      return
    }

    setActiveIndex(nextIndex)
  }

  return (
    <Card className="tw:gap-4 tw:bg-background/50 tw:p-5 tw:shadow-none" role="region" aria-label="Avisos recentes" aria-roledescription="carrossel">
      <header className="tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-3">
        <div className="tw:flex tw:min-w-0 tw:flex-wrap tw:items-center tw:gap-2">
          <h4 className="tw:break-words tw:text-base tw:font-semibold">{activeNotice.title}</h4>
          {unreadNoticeIds?.has(activeNotice.id) && <Badge variant="outline" className="tw:border-warning/30 tw:bg-warning/10 tw:text-foreground">Novo</Badge>}
        </div>
        <time dateTime={activeNotice.createdAt} className="tw:text-xs tw:text-muted-foreground">{shortDateFormatter.format(new Date(activeNotice.createdAt))}</time>
      </header>
      <div className="tw:min-w-0 tw:space-y-2 tw:break-words tw:text-sm tw:text-muted-foreground">
        <p className="tw:font-medium">{activeNotice.subtitle}</p>
        <p className="tw:line-clamp-3 tw:leading-relaxed">{activeNotice.content}</p>
      </div>
      {hasManyNotices && (
        <footer className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-t tw:border-border tw:pt-3">
          <div className="tw:flex tw:gap-2">
            <Button variant="outline" size="icon-sm" type="button" onClick={() => changeNotice(activeIndex - 1)} aria-label={t("NoticeCarousel.PreviousAriaLabel")}><ArrowLeft aria-hidden="true" /></Button>
            <Button variant="outline" size="icon-sm" type="button" onClick={() => changeNotice(activeIndex + 1)} aria-label={t("NoticeCarousel.NextAriaLabel")}><ArrowRight aria-hidden="true" /></Button>
          </div>
          <div className="tw:flex tw:items-center" aria-label={t("NoticeCarousel.SelectorAriaLabel")}>
            {notices.map((notice, index) => (
              <Button
                key={notice.id}
                variant="ghost"
                size="icon-sm"
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={t("NoticeCarousel.GoToNoticeAriaLabel", { index: index + 1 })}
                aria-current={index === activeIndex ? "true" : undefined}
              >
                <span aria-hidden="true" className={cn("tw:size-2 tw:rounded-full", index === activeIndex ? "tw:bg-primary" : "tw:bg-border")} />
              </Button>
            ))}
          </div>
        </footer>
      )}
    </Card>
  )
}
