import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@pixelore/react'

export const Subtitle = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Hero stats</CardTitle>
      <CardDescription>Updated each turn.</CardDescription>
    </CardHeader>
    <CardContent>Lv 12 · HP 38 / 50</CardContent>
  </Card>
)

export const Longer = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Slot 1</CardTitle>
      <CardDescription>Press to select this party member and view their full equipment loadout.</CardDescription>
    </CardHeader>
  </Card>
)
