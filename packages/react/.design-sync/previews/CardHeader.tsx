import {
  Avatar,
  AvatarFallback,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@pixelore/react'

export const TitleAndDescription = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Hero stats</CardTitle>
      <CardDescription>Updated each turn.</CardDescription>
    </CardHeader>
    <CardContent>Lv 12 · HP 38 / 50</CardContent>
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
