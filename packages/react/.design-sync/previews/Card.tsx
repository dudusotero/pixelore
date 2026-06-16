import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@pixelore/react'

export const Anatomy = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Hero stats</CardTitle>
      <CardDescription>Updated each turn.</CardDescription>
    </CardHeader>
    <CardContent>Lv 12 · HP 38 / 50</CardContent>
    <CardFooter>
      <Button size="sm">Save</Button>
    </CardFooter>
  </Card>
)

export const WithAvatar = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback>ES</AvatarFallback>
        </Avatar>
        <div>
          <CardTitle>Eduardo</CardTitle>
          <CardDescription>Lvl 99 · Frontend</CardDescription>
        </div>
      </div>
    </CardHeader>
    <CardContent>Joined the party.</CardContent>
  </Card>
)

export const Interactive = () => (
  <Card interactive className="w-full max-w-sm">
    <CardHeader>
      <div className="flex items-center justify-between gap-3">
        <div>
          <CardTitle>Slot 1</CardTitle>
          <CardDescription>Press to select.</CardDescription>
        </div>
        <Badge variant="accent">NEW</Badge>
      </div>
    </CardHeader>
  </Card>
)
