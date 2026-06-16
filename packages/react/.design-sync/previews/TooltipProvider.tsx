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
        <Button variant="accent">Save</Button>
      </TooltipTrigger>
      <TooltipContent side="top">Save your progress here</TooltipContent>
    </Tooltip>
  </TooltipProvider>
)
