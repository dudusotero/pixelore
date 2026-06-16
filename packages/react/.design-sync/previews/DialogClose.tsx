import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@pixelore/react'

export const Close = () => (
  <Dialog defaultOpen>
    <DialogTrigger asChild>
      <Button variant="primary">Open quest log</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Quest log</DialogTitle>
        <DialogDescription>Three quests remain in the realm.</DialogDescription>
      </DialogHeader>
      <ul className="ml-6 list-disc font-body text-lg text-po-fg-muted">
        <li>Find the lost grimoire</li>
        <li>Rescue the merchant&apos;s pup</li>
        <li>Defeat the Pixel Dragon</li>
      </ul>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="ghost">Close</Button>
        </DialogClose>
        <Button variant="primary">Mark complete</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)
