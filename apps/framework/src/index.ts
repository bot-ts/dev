import * as app from "#all"

try {
  await app.setup()
  await app.moduleHandler.init()
  await app.cronHandler.init()
  if (app.database.isConnected) await app.database.init()
  await app.buttonHandler.init()
  await app.commandHandler.init()
  await app.slashCommandHandler.init()
  await app.listenerHandler.init()
  await app.initPagination()
  await app.checkUpdates()

  await app.startDashboard()

  await app.client.login(app.env.BOT_TOKEN)
} catch (error: any) {
  app.error(error, "src/index.ts", true)
  process.exit(1)
}
