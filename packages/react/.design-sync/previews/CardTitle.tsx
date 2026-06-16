import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@pixelore/react'

export const Heading = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Hero stats</CardTitle>
      <CardDescription>Updated each turn.</CardDescription>
    </CardHeader>
    <CardContent>Lv 12 · HP 38 / 50</CardContent>
  </Card>
)

export const WithBadge = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <div className="flex items-center justify-between gap-3">
        <CardTitle>Slot 1</CardTitle>
        <Badge variant="accent">NEW</Badge>
      </div>
    </CardHeader>
    <CardContent>Press to select.</CardContent>
  </Card>
)
