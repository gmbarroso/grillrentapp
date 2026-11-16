import type { CSSProperties } from "react"
import { Skeleton as UiSkeleton } from "../ui/skeleton"
interface SkeletonProps { width?: number | string; height?: number | string; borderRadius?: number | string; className?: string }
export default function Skeleton({ width, height, borderRadius, className }: SkeletonProps) {
  const style: CSSProperties = { width, height, borderRadius }
  return <UiSkeleton className={className} style={style} aria-hidden="true" />
}
