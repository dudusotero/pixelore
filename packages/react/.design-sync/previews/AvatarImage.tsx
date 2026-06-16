import { Avatar, AvatarFallback, AvatarImage } from '@pixelore/react'

export const InContext = () => (
  <div className="flex items-center gap-3">
    <Avatar>
      <AvatarImage src="https://i.pravatar.cc/80?img=12" alt="" />
      <AvatarFallback>ES</AvatarFallback>
    </Avatar>
    <Avatar>
      <AvatarImage src="https://i.pravatar.cc/80?img=5" alt="" />
      <AvatarFallback>L</AvatarFallback>
    </Avatar>
  </div>
)

export const WithFallback = () => (
  <div className="flex items-center gap-3">
    <Avatar>
      <AvatarImage src="/hero.png" alt="" />
      <AvatarFallback>ES</AvatarFallback>
    </Avatar>
    <span className="font-body text-po-fg-muted">Falls back to initials</span>
  </div>
)
