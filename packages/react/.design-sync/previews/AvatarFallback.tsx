import { Avatar, AvatarFallback } from '@pixelore/react'

export const Initials = () => (
  <div className="flex items-center gap-3">
    <Avatar>
      <AvatarFallback>ES</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarFallback>L</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarFallback aria-hidden="true">🛡</AvatarFallback>
    </Avatar>
  </div>
)

export const Sizes = () => (
  <div className="flex items-center gap-3">
    <Avatar className="h-8 w-8">
      <AvatarFallback>S</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarFallback>M</AvatarFallback>
    </Avatar>
    <Avatar className="h-14 w-14">
      <AvatarFallback>L</AvatarFallback>
    </Avatar>
  </div>
)
