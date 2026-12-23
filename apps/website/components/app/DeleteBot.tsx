"use client"

import { Trash2 } from "lucide-react"
import { deleteBotAction } from "@/app/app/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export const DeleteBot = ({ botId, name }: { botId: string; name: string }) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button variant="ghost" className="w-full gap-2 text-destructive">
        <Trash2 className="size-4" /> Delete bot
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Delete {name}?</DialogTitle>
        <DialogDescription>
          Its files and history are deleted. Pushed repositories are kept.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <form action={deleteBotAction.bind(null, botId)}>
          <Button type="submit" variant="destructive">
            Delete
          </Button>
        </form>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)
