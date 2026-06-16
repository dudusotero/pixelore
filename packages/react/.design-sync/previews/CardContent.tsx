import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
} from '@pixelore/react'

export const Body = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Hero stats</CardTitle>
      <CardDescription>Updated each turn.</CardDescription>
    </CardHeader>
    <CardContent>Lv 12 · HP 38 / 50</CardContent>
  </Card>
)

export const RichBody = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Loadout</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="flex flex-col gap-2 font-body text-po-fg">
        <p>Sword of Dawn · ATK 12</p>
        <Separator />
        <p>Iron Shield · DEF 8</p>
      </div>
    </CardContent>
  </Card>
)
