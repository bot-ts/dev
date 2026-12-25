bun run build:cli >/dev/null 2>&1 && bunx prisma generate >/dev/null 2>&1
P1="An economy bot: members earn 5 coins per message with a cooldown, /balance, /gift to give coins safely, /leaderboard top 10 with buttons to change page, and a daily interest cron of 1 percent"
P2="A moderation bot: /warn a member with a reason stored in database, /warnings to list them, automatic timeout after 3 warnings, a log channel configured with /setlog, and a text command to purge messages"
bun scripts/generate.ts "$P1" /tmp/a > /tmp/a.log 2>&1 &
bun scripts/generate.ts "$P2" /tmp/b > /tmp/b.log 2>&1 &
wait
for x in a b; do
  echo "@@ $x"; tail -4 /tmp/$x.log | cut -c1-900
  rm -rf ../fw; cp -a ../framework ../fw; cp -r /tmp/$x/src/. ../fw/src/
  (cd ../fw && bunx tsc --noEmit 2>&1 | grep -v "^ " | head -15; echo "@@ tsc done")
done
exit 1
