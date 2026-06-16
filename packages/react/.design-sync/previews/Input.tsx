import { Input, Label } from '@pixelore/react'

export const WithLabel = () => (
  <div className="flex w-full max-w-sm flex-col gap-1.5">
    <Label htmlFor="player-1">Player Name</Label>
    <Input id="player-1" placeholder="LINK" />
  </div>
)

export const Invalid = () => (
  <div className="flex w-full max-w-sm flex-col gap-1.5">
    <Label htmlFor="email-1">Email</Label>
    <Input id="email-1" invalid defaultValue="not-an-email" aria-describedby="email-1-error" />
    <p id="email-1-error" className="font-body text-base text-po-danger" role="status">
      Please enter a valid email.
    </p>
  </div>
)

export const Types = () => (
  <div className="flex w-full max-w-sm flex-col gap-2">
    <Input type="email" placeholder="you@domain.com" />
    <Input type="number" placeholder="999" />
    <Input type="password" placeholder="••••••" />
  </div>
)

export const Disabled = () => (
  <Input className="w-full max-w-sm" disabled placeholder="Read only" />
)
