"use client"

import { Trash2 } from "lucide-react"
import { deleteAccountAction } from "@/app/app/actions"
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

export const DeleteAccount = () => {
  const t = useTranslate()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 text-destructive">
          <Trash2 className="size-4" /> {t("Delete my account")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("Delete your account?")}</DialogTitle>
          <DialogDescription>
            {t(
              "Your bots and their files are lost, and a Pro subscription stops at once. This cannot be undone.",
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <form action={deleteAccountAction}>
            <Button type="submit" variant="destructive">
              {t("Delete my account")}
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
