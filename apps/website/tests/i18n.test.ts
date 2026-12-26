import { expect, test } from "bun:test"
import { translator } from "@/lib/i18n"
import { negotiateLocale } from "@/lib/i18n/locale"
import * as de from "@/lib/i18n/messages/de"
import * as es from "@/lib/i18n/messages/es"
import * as fr from "@/lib/i18n/messages/fr"
import * as pt from "@/lib/i18n/messages/pt"

const placeholders = (text: string) =>
  [...text.matchAll(/\{\w+\}/g)].map(String).sort()
const code = (text: string) => [...text.matchAll(/`[^`]+`/g)].map(String).sort()

test("the language comes from the browser", () => {
  expect(negotiateLocale("fr-FR,fr;q=0.9,en;q=0.8")).toBe("fr")
  expect(negotiateLocale("pt-BR")).toBe("pt")
  expect(negotiateLocale("ja,en;q=0.5,de;q=0.7")).toBe("de")
  expect(negotiateLocale("de;q=0,es")).toBe("es")
  expect(negotiateLocale("ja")).toBe("en")
  expect(negotiateLocale(null)).toBe("en")
})

test("unknown texts stay as they are", () => {
  const t = translator("fr")
  expect(t("Close")).toBe("Fermer")
  expect(t.dynamic("Something new")).toBe("Something new")
  expect(translator("en")("Close")).toBe("Close")
})

for (const [locale, scopes] of Object.entries({ fr, es, de, pt })) {
  test(`the ${locale} messages keep the values and the code`, () => {
    for (const messages of Object.values(scopes)) {
      for (const [key, text] of Object.entries(messages)) {
        expect(text.trim(), key).not.toBe("")
        expect(placeholders(text), key).toEqual(placeholders(key))
        expect(code(text), key).toEqual(code(key))
      }
    }
  })
}
