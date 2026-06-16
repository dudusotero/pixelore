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
        <Button variant="success">Confirm</Button>
      </TooltipTrigger>
      <TooltipContent side="right">Press X to confirm</TooltipContent>
    </Tooltip>
  </TooltipProvider>
)
