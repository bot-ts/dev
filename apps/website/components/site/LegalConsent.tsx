import { Inlines } from "@/components/site/AssistantText"
import { translator } from "@/lib/i18n"
import { legalPath } from "@/lib/legal"
import type { Locale } from "@/lib/marketing/types"

export const LegalConsent = ({ locale }: { locale: Locale }) => (
  <p className="text-sm text-muted-foreground">
    <Inlines
      text={translator(locale)(
        "By continuing, you accept the [terms of sale]({terms}). The [privacy policy]({privacy}) explains how your data is used.",
        {
          terms: legalPath(locale, "terms"),
          privacy: legalPath(locale, "privacy"),
        },
      )}
    />
  </p>
)
