import type { errors as reference } from "@/lib/i18n/messages/fr/errors"

export const errors: Record<keyof typeof reference, string> = {
  "This request breaks the rules of the service":
    "Este pedido viola as regras do serviço",
  "This request is too large, split it into several":
    "Este pedido é grande demais, divida-o em vários",
  "A modification of this bot is already in progress":
    "Uma modificação deste bot já está em andamento",
  "Bot not found": "Bot não encontrado",
  "Job not found": "Tarefa não encontrada",
  "Link your GitHub account": "Vincule sua conta do GitHub",
  "Your GitHub authorization expired, link GitHub again":
    "A autorização do GitHub expirou, vincule o GitHub novamente",
  "Payments are not configured": "Os pagamentos não estão configurados",
  "Payments are unavailable, try again later":
    "Os pagamentos estão indisponíveis, tente mais tarde",
  "Sign in required": "É preciso entrar na conta",
  "The request is too large": "A solicitação é grande demais",
  "This bot has no files yet": "Este bot ainda não tem arquivos",
  "This job cannot be retried": "Esta tarefa não pode ser repetida",
  "Too many bots": "Bots demais",
  "Too many requests, try again later": "Solicitações demais, tente mais tarde",
  "Your prompt seems to contain a Discord bot token. Never share it, reset it if needed.":
    "Sua descrição parece conter o token de um bot do Discord. Nunca o compartilhe e redefina-o se precisar.",
  "Internal error": "Erro interno",
  "The model declined this request, rephrase it":
    "A IA recusou este pedido, reformule-o",
  "This bot has been deleted": "Este bot foi excluído",
  "The generation failed, please try again": "A geração falhou, tente de novo",
  "The generation timed out": "A geração demorou demais",
  "No file could be generated, try to rephrase your request":
    "Nenhum arquivo pôde ser gerado, tente reformular o pedido",
  "Nothing was changed, try to be more precise":
    "Nada foi alterado, tente dar mais detalhes",
  "The payment was not completed": "O pagamento não foi concluído",
}
