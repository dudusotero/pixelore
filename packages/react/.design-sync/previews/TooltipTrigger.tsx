import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@pixelore/react'

export const Open = () => (
  <TooltipProvider delayDuration={0}>
    <Tooltip defaultOpen>
      <TooltipTrigger asChild>
        <Button variant="secondary">Inventory</Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Press I to open your bag</TooltipContent>
    </Tooltip>
  </TooltipProvider>
)
