/** Bump it when the notice changes: visitors have to accept it again */
export const TERMS_VERSION = 1

export const MAX_QUESTION_LENGTH = 1000
export const MAX_MESSAGES = 9

export interface AssistantMessage {
  role: "user" | "assistant"
  content: string
}
