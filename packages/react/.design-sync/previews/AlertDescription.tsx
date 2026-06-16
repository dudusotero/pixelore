import { Alert, AlertDescription, AlertTitle } from '@pixelore/react'

export const InDescription = () => (
  <Alert variant="info" className="w-full max-w-xl">
    <AlertTitle>Tip</AlertTitle>
    <AlertDescription>Press X to view the world map and fast-travel between towns.</AlertDescription>
  </Alert>
)

export const AcrossVariants = () => (
  <div className="flex w-full max-w-xl flex-col gap-3">
    <Alert variant="success">
      <AlertTitle>Item crafted</AlertTitle>
      <AlertDescription>A Steel Longsword was added to your inventory.</AlertDescription>
    </Alert>
    <Alert variant="warning">
      <AlertTitle>Inventory full</AlertTitle>
      <AlertDescription>Drop or sell an item before picking up more loot.</AlertDescription>
    </Alert>
    <Alert variant="danger">
      <AlertTitle>Connection lost</AlertTitle>
      <AlertDescription>Unsaved progress since the last checkpoint may be lost.</AlertDescription>
    </Alert>
  </div>
)
