import { Card, CardContent, CardHeader } from "../ui/card"
import { Skeleton } from "../ui/skeleton"

export default function DashboardHomeSkeleton() {
  return (
    <div className="shadcn-pilot tw:flex tw:flex-col tw:gap-6" role="status" aria-label="Carregando painel" aria-busy="true">
      <div className="tw:space-y-2" aria-hidden="true">
        <Skeleton className="tw:h-8 tw:w-2/3 tw:max-w-80" />
        <Skeleton className="tw:h-4 tw:w-1/3 tw:max-w-48" />
      </div>
      <div className="tw:grid tw:grid-cols-1 tw:gap-4 tw:min-[901px]:grid-cols-2" aria-hidden="true">
        <Skeleton className="tw:h-24 tw:rounded-xl" />
        <Skeleton className="tw:h-24 tw:rounded-xl" />
      </div>
      <Card aria-hidden="true">
        <CardHeader><Skeleton className="tw:h-6 tw:w-2/3 tw:max-w-64" /></CardHeader>
        <CardContent className="tw:grid tw:grid-cols-1 tw:gap-4 tw:min-[1100px]:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="tw:h-40" />)}
        </CardContent>
      </Card>
      <Card aria-hidden="true">
        <CardHeader><Skeleton className="tw:h-6 tw:w-1/2 tw:max-w-48" /></CardHeader>
        <CardContent><Skeleton className="tw:h-36" /></CardContent>
      </Card>
    </div>
  )
}
