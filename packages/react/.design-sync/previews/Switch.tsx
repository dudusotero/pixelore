import { Label, Switch } from '@pixelore/react'

export const States = () => (
  <div className="flex flex-col gap-3">
    <div className="flex items-center gap-3">
      <Switch id="sw-1" />
      <Label htmlFor="sw-1">Music</Label>
    </div>
    <div className="flex items-center gap-3">
      <Switch id="sw-2" defaultChecked />
      <Label htmlFor="sw-2">Sound FX</Label>
    </div>
  </div>
)

export const Sizes = () => (
  <div className="flex items-center gap-4">
    <Switch size="sm" defaultChecked />
    <Switch size="md" defaultChecked />
    <Switch size="lg" defaultChecked />
  </div>
)

export const Disabled = () => (
  <div className="flex items-center gap-3">
    <Switch id="sw-3" disabled />
    <Label htmlFor="sw-3">Hard mode (unlock at Lv 50)</Label>
  </div>
)
