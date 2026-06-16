import { Alert, AlertDescription, AlertTitle } from '@pixelore/react'

export const Variants = () => (
  <div className="flex w-full max-w-xl flex-col gap-3">
    <Alert variant="info">
      <AlertTitle>Tip</AlertTitle>
      <AlertDescription>Press X to view the world map.</AlertDescription>
    </Alert>
    <Alert variant="success">
      <AlertTitle>Saved</AlertTitle>
      <AlertDescription>Your game has been saved.</AlertDescription>
    </Alert>
    <Alert variant="warning">
      <AlertTitle>Low HP</AlertTitle>
      <AlertDescription>Use a Heal potion soon.</AlertDescription>
    </Alert>
    <Alert variant="danger">
      <AlertTitle>Game Over</AlertTitle>
      <AlertDescription>Your party has fallen.</AlertDescription>
    </Alert>
  </div>
)

export const TitleOnly = () => (
  <div className="flex w-full max-w-xl flex-col gap-3">
    <Alert variant="info">
      <AlertTitle>Autosave enabled</AlertTitle>
    </Alert>
  </div>
)
