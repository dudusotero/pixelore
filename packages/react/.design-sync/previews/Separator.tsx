import { Separator } from '@pixelore/react'

export const Horizontal = () => (
  <div className="w-full max-w-sm font-body text-po-fg">
    <p>Inventory</p>
    <Separator className="my-3" />
    <p>Equipment</p>
  </div>
)

export const Vertical = () => (
  <div className="flex h-8 items-center gap-3 font-body text-po-fg">
    <span>ATK 12</span>
    <Separator orientation="vertical" />
    <span>DEF 8</span>
    <Separator orientation="vertical" />
    <span>SPD 6</span>
  </div>
)
