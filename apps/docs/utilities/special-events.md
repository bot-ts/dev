---
description: This section outlines the utilities for managing special events using a custom event emitter in Discord. It allows you to create and manage events efficiently without relying on the default client events, making it ideal for "quick & once" use cases.
---

# Special Events

```typescript
import * as util from "#core/util"
```

## `messageEmitter`

An instance of `EventEmitter` specifically designed to handle message events.

---

## `onceMessage` Function

Registers a callback for the **next** message received from a channel, a user, a member or a guild. It is removed after it is called.

```ts
// inside a command
util.onceMessage<"messageCreate">(message.channel, (reply) => {
  console.log(`Message received: ${reply.content}`)
})
```

---

## More default Client events

The `MoreClientEvents` interface extends the default Discord client events by adding custom events, such as `raw` and `afterReady`.

### Example:

```ts
export interface MoreClientEvents {
  raw: [packet: apiTypes.GatewayDispatchPayload]
  afterReady: [discord.Client<true>] // Wait for all "clientReady" asyncronous listeners before triggering
}
```

---
