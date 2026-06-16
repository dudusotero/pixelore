import { Label, RadioGroup, RadioGroupItem } from '@pixelore/react'

export const InGroup = () => (
  <RadioGroup defaultValue="warrior" className="flex flex-col gap-2">
    <div className="flex items-center gap-2">
      <RadioGroupItem id="ri-w" value="warrior" />
      <Label htmlFor="ri-w">Warrior</Label>
    </div>
    <div className="flex items-center gap-2">
      <RadioGroupItem id="ri-m" value="mage" />
      <Label htmlFor="ri-m">Mage</Label>
    </div>
    <div className="flex items-center gap-2">
      <RadioGroupItem id="ri-r" value="rogue" disabled />
      <Label htmlFor="ri-r">Rogue (locked)</Label>
    </div>
  </RadioGroup>
)

export const Sizes = () => (
  <RadioGroup defaultValue="md" className="flex items-center gap-4">
    <RadioGroupItem size="sm" value="sm" />
    <RadioGroupItem size="md" value="md" />
    <RadioGroupItem size="lg" value="lg" />
  </RadioGroup>
)
