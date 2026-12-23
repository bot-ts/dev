---
description: Powerful caching utilities to reduce database and API requests.
---

# Data Caching

To reduce the number of database or external API requests, you can use two caching utilities: the simple `cache` of `#core/util` for temporary values, and the `CachedQuery` class of [@ghom/query](https://www.npmjs.com/package/@ghom/query) for asynchronous requests. Tables also have their own [cache](use-database.md#caching).

## Simple Cache

The `Cache` class allows you to temporarily store and retrieve values using a key. It's useful for short-term storage and can ensure that default values are set if a key doesn't exist.

### Example Usage

```ts
import { cache } from "#core/util"

// Set a value in the cache
cache.set("key1", "some value")

// Get a value from the cache
const value = cache.get<string>("key1")

// Ensure a default value if the key is missing
const defaultValue = cache.ensure<string>("key2", "default")
```

### Methods

- **`get(key: string)`**: Retrieves the cached value for the given key. Returns `undefined` if the key doesn't exist.
- **`set(key: string, value: any)`**: Stores a value with the given key.
- **`delete(key: string)`**: Removes the value associated with the given key.
- **`ensure(key: string, defaultValue: T)`**: Retrieves the value for the key or sets it to `defaultValue` if the key is not found.

### Good practices

I recommend [creating a namespace](/usage/create-a-namespace.md) to define pairs of IDs and types to use when calling the cache to ensure consistency and clarity in the use of the simple cache.

```typescript
// src/namespaces/cache.ts

import { cache } from "#core/util"

export interface CacheKeys {
  lastChannelMessage: Record<string, string>
  lastUserMessage: Record<string, string>
  // etc.
}

export function get<K extends keyof CacheKeys>(key: K) {
  return cache.get<CacheKeys[K]>(key)
}

export function set<K extends keyof CacheKeys>(key: K, value: CacheKeys[K]) {
  cache.set(key, value)
}
```

{% hint style="info" %}
This good practice behavior will be built into the framework in the future.
{% endhint %}

---

## CachedQuery from `@ghom/query`

`CachedQuery` stores the response of a function for a given lifetime, so that repeated requests return the cached result. Add the package first:

{% tabs %}
{% tab title="npm" %}

```bash
npm install @ghom/query
```

{% endtab %}
{% tab title="yarn" %}

```bash
yarn add @ghom/query
```

{% endtab %}
{% tab title="pnpm" %}

```bash
pnpm add @ghom/query
```

{% endtab %}
{% tab title="bun" %}

```bash
bun add @ghom/query
```

{% endtab %}
{% endtabs %}

### Cache a slow API request

```typescript
// src/namespaces/calc.ts

import { CachedQuery } from "@ghom/query"

export const calcCache = new CachedQuery(
  async (expression: string) => {
    const url = `https://api.example.com/calc?q=${encodeURIComponent(expression)}`
    const response = await fetch(url)
    const json = (await response.json()) as { result: number }
    return json.result
  },
  600_000, // 10 minutes
)

const expression = "2+2"

// requests the API, then reuses the cached value
const result = await calcCache.get(expression, expression)

// forces a new request
const fresh = await calcCache.fetch(expression, expression)

// removes the cached value
calcCache.invalidate(expression)
```

The first argument of `get` and `fetch` is the cache key, the next ones are given to your function.

### Cache a SQL query

Use the cache of the table, in a namespace for example:

```typescript
// src/namespaces/players.ts

import playerTable from "#tables/players"

export async function getReadyPlayers(guildId: string) {
  return await playerTable.cache.get(`ready:${guildId}`, (query) => {
    return query.select("*").where("guildId", guildId).andWhere("ready", true)
  })
}

export async function setPlayerReady(
  guildId: string,
  playerId: string,
  ready: boolean,
) {
  await playerTable.cache.set((query) =>
    query.where("guildId", guildId).andWhere("id", playerId).update({ ready }),
  )
}
```

{% hint style="info" %}
The lifetime of the table caches is set by the `ormCaching` option of `src/config.ts`, or by the `caching` option of each table.
{% endhint %}

## Use Cases

- **`cache`**: quick lookups and temporary values, such as session data.
- **`CachedQuery`**: reducing API calls when the response does not change often.
- **`Table.cache`**: reducing database queries.
