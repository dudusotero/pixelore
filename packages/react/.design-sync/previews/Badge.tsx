import { Badge } from '@pixelore/react'

export const Variants = () => (
  <div className="flex flex-wrap items-center justify-center gap-2">
    <Badge variant="primary">Quest</Badge>
    <Badge variant="secondary">Info</Badge>
    <Badge variant="accent">NEW</Badge>
    <Badge variant="success">+200 XP</Badge>
    <Badge variant="warning">Low HP</Badge>
    <Badge variant="danger">Boss</Badge>
    <Badge variant="neutral">NPC</Badge>
  </div>
)

export const Sizes = () => (
  <div className="flex flex-wrap items-center justify-center gap-2">
    <Badge variant="primary" size="sm">
      Lvl 1
    </Badge>
    <Badge variant="primary" size="md">
      Lvl 50
    </Badge>
    <Badge variant="primary" size="lg">
      Lvl 99
    </Badge>
  </div>
)

export const WithIcon = () => (
  <div className="flex flex-wrap items-center justify-center gap-2">
    <Badge variant="success">
      <span aria-hidden="true">✓</span> Saved
    </Badge>
    <Badge variant="warning">
      <span aria-hidden="true">!</span> Unsaved
    </Badge>
  </div>
)
