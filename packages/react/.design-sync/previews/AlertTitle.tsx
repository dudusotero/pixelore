import { Alert, AlertDescription, AlertTitle } from '@pixelore/react'

export const InTitle = () => (
  <Alert variant="info" className="w-full max-w-xl">
    <AlertTitle>Quest updated</AlertTitle>
    <AlertDescription>Speak to the elder in Oakvale to continue.</AlertDescription>
  </Alert>
)

export const AcrossVariants = () => (
  <div className="flex w-full max-w-xl flex-col gap-3">
    <Alert variant="success">
      <AlertTitle>Game saved</AlertTitle>
      <AlertDescription>Your progress is stored in slot 1.</AlertDescription>
    </Alert>
    <Alert variant="warning">
      <AlertTitle>Low HP</AlertTitle>
      <AlertDescription>Use a Heal potion before the next fight.</AlertDescription>
    </Alert>
    <Alert variant="danger">
      <AlertTitle>Game Over</AlertTitle>
      <AlertDescription>Your party has fallen in the Shadow Keep.</AlertDescription>
    </Alert>
  </div>
)

export const TitleOnly = () => (
  <Alert variant="info" className="w-full max-w-xl">
    <AlertTitle>Autosave enabled</AlertTitle>
  </Alert>
)
