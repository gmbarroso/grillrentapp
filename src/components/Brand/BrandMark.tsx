import { styles as uiStyles } from "./BrandMark.styles"

interface BrandMarkProps {
  compact?: boolean
  showTagline?: boolean
  className?: string
}

export default function BrandMark({ compact = false, showTagline = true, className = "" }: BrandMarkProps) {
  return (
    <div className={uiStyles(`brand-mark ${compact ? "brand-mark-compact" : ""} ${className}`.trim())}>
      <div className={uiStyles("brand-avatar")} aria-hidden="true">
        <img src="/images/seu-ze-mascot.png" alt="" />
      </div>
      <div className={uiStyles("brand-wordmark")} aria-label="Seu.Zé">
        <span className={uiStyles("brand-wordmark-seu")}>Seu.</span>
        <span className={uiStyles("brand-wordmark-ze")}>Zé</span>
      </div>
      {showTagline && (
        <p className={uiStyles("brand-tagline")}>
          <span className={uiStyles("brand-tagline-line")} aria-hidden="true" />
          O zelador digital
          <span className={uiStyles("brand-tagline-line")} aria-hidden="true" />
        </p>
      )}
    </div>
  )
}
