import type { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
interface AuthCardProps { title: string; subtitle?: string; children: ReactNode }
export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return <Card className="auth-card tw:w-full tw:max-w-[420px]">
    <CardHeader className="tw:text-center">
      <CardTitle><h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">{title}</h2></CardTitle>
      {subtitle && <CardDescription>{subtitle}</CardDescription>}
    </CardHeader>
    <CardContent className="auth-card-content tw:flex tw:flex-col tw:gap-4">{children}</CardContent>
  </Card>
}
