---
description: Powerful logging utilities to enhance your server terminal output.
---

# Logger

## Use the default logger

You can use the logger of the core to write messages in the server terminal with the theme of the system. These messages also appear in the **Logs** page of the [dashboard](dashboard.md).

```typescript
import logger from "#core/logger"

async function riskyAction() {
  try {
    // some problematic action
  } catch (error) {
    logger.error(error as Error)
  }
}
```

The other methods are `logger.log()` for information, `logger.warn()` for warnings and `logger.success()`.

## Create a logger namespace

If you need a logger for a specific behavior or theme, you can create one using the class present in the [@ghom/logger](https://www.npmjs.com/package/@ghom/logger) lib. For example in a namespace supposed to represent a websocket exchange:

```typescript
import { Logger } from "#core/logger"

const logger = new Logger({ section: "websocket" })

export function wsInit() {
  // init websocket connection...

  logger.log("Successfully initialized")
}
```

## Update the default system logger configuration

You can update the default logger configuration with the `logger` option of your `src/config.ts` file. Here is an example of a configuration that removes the logger styles (only `#core/config` can be imported as a value in this file):

```typescript
import { Config } from "#core/config"

export const config = new Config({
  // ...
  logger: {
    pattern: (text, _config, secondaryText) => `${text} - ${secondaryText}`,
  },
})

export default config.options
```
