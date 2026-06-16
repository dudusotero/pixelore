import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@pixelore/react'

export const WithAction = () => (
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

export const TwoActions = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Leave dungeon?</CardTitle>
      <CardDescription>Unsaved progress will be lost.</CardDescription>
    </CardHeader>
    <CardFooter>
      <div className="flex gap-2">
        <Button size="sm" variant="ghost">
          Cancel
        </Button>
        <Button size="sm" variant="danger">
          Leave
        </Button>
      </div>
    </CardFooter>
  </Card>
)
