import { HeartBar } from '@pixelore/react'

export const Default = () => (
  <div className="flex flex-col items-start gap-3">
    <HeartBar value={3} max={3} />
    <HeartBar value={2} max={3} />
    <HeartBar value={1} max={3} />
    <HeartBar value={0} max={3} />
  </div>
)

export const CustomMax = () => (
  <div className="flex flex-col items-start gap-3">
    <HeartBar value={4} max={5} />
    <HeartBar value={7} max={10} />
  </div>
)

export const Sizes = () => (
  <div className="flex flex-col items-start gap-3">
    <HeartBar value={4} max={5} size="sm" />
    <HeartBar value={4} max={5} size="md" />
    <HeartBar value={4} max={5} size="lg" />
  </div>
)

export const Labeled = () => (
  <div className="flex flex-col items-start gap-3">
    <div className="flex items-center gap-3">
      <span className="font-display text-[10px] uppercase tracking-widest text-po-fg-muted">HP</span>
      <HeartBar value={5} max={5} color="danger" label="Health: 5 of 5" />
    </div>
    <div className="flex items-center gap-3">
      <span className="font-display text-[10px] uppercase tracking-widest text-po-fg-muted">Lives</span>
      <HeartBar value={2} max={3} color="primary" label="Lives: 2 of 3" />
    </div>
  </div>
)
