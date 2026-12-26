/** Public bots whose dependencies or readme show they are built with bot.ts */
export const madeWith = [
  { id: "labTools", name: "Lab Tools", repo: "Les-Laboratoires/lab-tools" },
  {
    id: "unicornTrap",
    name: "Unicorn Trap",
    repo: "GhomKrosmonaute/unicorn-trap",
  },
  { id: "djsDocs", name: "djs-docs-bot", repo: "GhomKrosmonaute/djs-docs-bot" },
  { id: "eddy", name: "Eddy", repo: "loockeeer/eddy" },
  { id: "glink", name: "Glink", repo: "GhomKrosmonaute/Glink" },
  {
    id: "ruelStroud",
    name: "Ruel Stroud",
    repo: "GhomKrosmonaute/ruel-stroud",
  },
  { id: "uxi", name: "uxi", repo: "winthemers/uxi" },
  { id: "strad", name: "Strad", repo: "GhomKrosmonaute/Strad" },
  {
    id: "channelLimiter",
    name: "Channel Limiter",
    repo: "fallenreaper/discord-channel-limiter",
  },
  { id: "lgBot", name: "LG bot", repo: "raphdcst/lg-bot-v1" },
  { id: "aleks", name: "Aleks", repo: "TalentHubProject/aleks-bot" },
  { id: "enebot", name: "Enebot", repo: "energistix/enebot" },
] as const

export type MadeWithId = (typeof madeWith)[number]["id"]
