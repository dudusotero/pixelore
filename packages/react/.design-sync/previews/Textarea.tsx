import { Label, Textarea } from '@pixelore/react'

export const WithLabel = () => (
  <div className="flex w-full max-w-md flex-col gap-1.5">
    <Label htmlFor="lore">Quest Log</Label>
    <Textarea id="lore" placeholder="What did the merchant say?" />
  </div>
)

export const Invalid = () => (
  <div className="flex w-full max-w-md flex-col gap-1.5">
    <Textarea invalid defaultValue="too short" aria-describedby="ta-err" />
    <p id="ta-err" className="font-body text-base text-po-danger" role="status">
      Minimum 10 characters.
    </p>
  </div>
)
