import { Progress } from '@pixelore/react'

export const Default = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Progress value={64} />
    <Progress value={32} />
    <Progress value={100} />
  </div>
)

export const Labeled = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <div className="flex items-center justify-between font-display text-[10px] uppercase tracking-widest text-po-fg-muted">
      <span>Loading dungeon</span>
      <span>78%</span>
    </div>
    <Progress value={78} />
  </div>
)

export const CustomMax = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <span className="font-display text-[10px] uppercase tracking-widest text-po-fg-muted">
      XP · 12 / 30
    </span>
    <Progress value={12} max={30} />
  </div>
)

export const Smooth = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <span className="font-display text-[10px] uppercase tracking-widest text-po-fg-muted">
      Mana
    </span>
    <Progress value={45} stepped={false} />
  </div>
)
