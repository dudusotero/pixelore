import { Checkbox, Input, Label } from '@pixelore/react'

export const WithInput = () => (
  <div className="flex w-full max-w-sm flex-col gap-1.5">
    <Label htmlFor="lname-1">Player Name</Label>
    <Input id="lname-1" placeholder="LINK" />
  </div>
)

export const WithCheckbox = () => (
  <div className="flex items-center gap-2">
    <Checkbox id="lcb-1" defaultChecked />
    <Label htmlFor="lcb-1">Accept the quest</Label>
  </div>
)
