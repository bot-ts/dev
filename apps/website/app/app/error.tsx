"use client"

import { useTranslate } from "@/components/i18n/I18nProvider"
import { Button } from "@/components/ui/button"

export default function AppError({ reset }: { reset: () => void }) {
  const t = useTranslate()

  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-2xl font-bold">{t("Something went wrong")}</h1>
      <Button onClick={reset}>{t("Try again")}</Button>
    </div>
  )
}
