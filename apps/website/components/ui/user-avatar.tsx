"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export const UserAvatar = ({
  user,
  className,
}: {
  user: { name?: string | null; image?: string | null }
  className: string
}) => {
  return (
    <Avatar className={className}>
      <AvatarFallback>{user.name?.[0]}</AvatarFallback>
      {user.image && (
        <AvatarImage src={user.image} alt={`${user.name ?? "User"}'s avatar`} />
      )}
    </Avatar>
  )
}
