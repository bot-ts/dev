const key = "bot-ts:draft"

/** Carries the description of a bot from the public pages to the app, through the sign in */
export const draft = {
  save(prompt: string) {
    try {
      sessionStorage.setItem(key, prompt)
      return true
    } catch {
      return false
    }
  },
  read() {
    try {
      return sessionStorage.getItem(key)
    } catch {
      return null
    }
  },
  clear() {
    try {
      sessionStorage.removeItem(key)
    } catch {}
  },
}
