import { Skeleton } from '@pixelore/react'

export const Default = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <Skeleton className="h-6 w-40" />
    <Skeleton className="h-4 w-64" />
    <Skeleton className="h-4 w-56" />
  </div>
)

export const CardPlaceholder = () => (
  <div className="flex w-full max-w-md items-center gap-3">
    <Skeleton className="h-10 w-10" />
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-3 w-20" />
    </div>
  </div>
)

export const PartyRoster = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    {[0, 1, 2].map((i) => (
      <div key={i} className="flex items-center gap-3">
        <Skeleton className="h-12 w-12" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ))}
  </div>
)
