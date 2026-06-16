import { Button } from '@pixelore/react'

export const Variants = () => (
  <div className="flex flex-wrap items-center justify-center gap-3">
    <Button variant="primary">Primary</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="accent">Accent</Button>
    <Button variant="success">Success</Button>
    <Button variant="danger">Danger</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="outline">Outline</Button>
  </div>
)

export const Sizes = () => (
  <div className="flex flex-wrap items-center justify-center gap-3">
    <Button size="sm">Small</Button>
    <Button size="md">Medium</Button>
    <Button size="lg">Large</Button>
  </div>
)

export const States = () => (
  <div className="flex flex-wrap items-center justify-center gap-3">
    <Button loading>Saving</Button>
    <Button variant="secondary" loading>
      Loading
    </Button>
    <Button disabled>Disabled</Button>
  </div>
)

export const WithIcons = () => (
  <div className="flex flex-wrap items-center justify-center gap-3">
    <Button leadingIcon={<span aria-hidden="true">▶</span>}>Start</Button>
    <Button variant="success" trailingIcon={<span aria-hidden="true">✓</span>}>
      Confirm
    </Button>
  </div>
)
