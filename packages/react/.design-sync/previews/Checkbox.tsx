import { Checkbox, Label } from '@pixelore/react'

export const States = () => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center gap-2">
      <Checkbox id="cb-1" />
      <Label htmlFor="cb-1">Unchecked</Label>
    </div>
    <div className="flex items-center gap-2">
      <Checkbox id="cb-2" defaultChecked />
      <Label htmlFor="cb-2">Checked</Label>
    </div>
    <div className="flex items-center gap-2">
      <Checkbox id="cb-3" checked="indeterminate" />
      <Label htmlFor="cb-3">Some party selected</Label>
    </div>
  </div>
)

export const Sizes = () => (
  <div className="flex items-center gap-4">
    <Checkbox size="sm" defaultChecked />
    <Checkbox size="md" defaultChecked />
    <Checkbox size="lg" defaultChecked />
  </div>
)

export const Disabled = () => (
  <div className="flex items-center gap-2">
    <Checkbox id="cb-4" disabled defaultChecked />
    <Label htmlFor="cb-4">Cannot unequip</Label>
  </div>
)
