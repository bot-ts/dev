import type { Locale } from "@/lib/marketing/types"
import { de } from "@/lib/marketing/useCases/de"
import { en } from "@/lib/marketing/useCases/en"
import { es } from "@/lib/marketing/useCases/es"
import { fr } from "@/lib/marketing/useCases/fr"
import { pt } from "@/lib/marketing/useCases/pt"
import type { UseCases } from "@/lib/marketing/useCases/types"

export const useCases: Record<Locale, UseCases> = { en, fr, es, de, pt }
