"use client"

import { Trash2 } from "lucide-react"
import { deleteBotAction } from "@/app/app/actions"
import { useTranslate } from "@/components/i18n/I18nProvider"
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

export const DeleteBot = ({ botId, name }: { botId: string; name: string }) => {
  const t = useTranslate()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="w-full gap-2 text-destructive">
          <Trash2 className="size-4" /> {t("Delete bot")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Delete {name}?", { name })}</DialogTitle>
          <DialogDescription>
            {t(
              "Its files and history are deleted. Pushed repositories are kept.",
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <form action={deleteBotAction.bind(null, botId)}>
            <Button type="submit" variant="destructive">
              {t("Delete")}
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
