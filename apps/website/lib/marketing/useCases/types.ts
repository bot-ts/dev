import type { ChatLine, Question } from "@/lib/marketing/types"

export const useCaseIds = [
  "ticket",
  "leveling",
  "economy",
  "poll",
  "application",
] as const
export type UseCaseId = (typeof useCaseIds)[number]

export interface UseCase {
  slug: string
  label: string
  title: string
  description: string
  heading: string
  lead: string
  /** Fills the composer, ready to be edited */
  prompt: string
  channel: string
  lines: ChatLine[]
  /** What is worth telling in the description */
  details: { title: string; text: string }[]
  /** Changes to ask for later */
  next: string[]
  faq: Question[]
}

export type UseCases = Record<UseCaseId, UseCase>
