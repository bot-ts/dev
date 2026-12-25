set -e
bun run build:cli && bunx prisma generate
bun scripts/generate.ts "An economy bot: members earn 5 coins per message with a cooldown, /balance, /gift to give coins safely, /leaderboard top 10 with buttons to change page, and a daily interest cron of 1 percent"
bun run build:vercel
