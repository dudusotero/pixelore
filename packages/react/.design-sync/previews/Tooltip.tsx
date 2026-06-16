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
        <Button variant="primary">Attack</Button>
      </TooltipTrigger>
      <TooltipContent side="top">Basic strike — no cost</TooltipContent>
    </Tooltip>
  </TooltipProvider>
)
