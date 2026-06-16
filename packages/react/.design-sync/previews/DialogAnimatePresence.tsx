import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@pixelore/react'

export const AnimatePresence = () => (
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
        <Button variant="ghost">Close</Button>
        <Button variant="primary">Mark complete</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)
