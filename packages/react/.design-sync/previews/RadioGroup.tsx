import { Label, RadioGroup, RadioGroupItem } from '@pixelore/react'

export const Default = () => (
  <RadioGroup defaultValue="warrior" className="flex flex-col gap-2">
    <div className="flex items-center gap-2">
      <RadioGroupItem id="r-w" value="warrior" />
      <Label htmlFor="r-w">Warrior</Label>
    </div>
    <div className="flex items-center gap-2">
      <RadioGroupItem id="r-m" value="mage" />
      <Label htmlFor="r-m">Mage</Label>
    </div>
    <div className="flex items-center gap-2">
      <RadioGroupItem id="r-r" value="rogue" />
      <Label htmlFor="r-r">Rogue</Label>
    </div>
  </RadioGroup>
)

export const DisabledOption = () => (
  <RadioGroup defaultValue="normal" className="flex flex-col gap-2">
    <div className="flex items-center gap-2">
      <RadioGroupItem id="d-n" value="normal" />
      <Label htmlFor="d-n">Normal</Label>
    </div>
    <div className="flex items-center gap-2">
      <RadioGroupItem id="d-h" value="hard" disabled />
      <Label htmlFor="d-h">Hard (locked)</Label>
    </div>
  </RadioGroup>
)
