# Dates and Durations

This section covers utilities for handling dates and durations using the `dayjs` library and the `tims` package. These tools allow you to manage time zones, format dates, and perform various date-related calculations easily.

---

```typescript
import { dayjs } from "#core/util"
```

## Locale Configuration

The locale for `dayjs` is determined by the environment variable `BOT_LOCALE`. When set, the corresponding locale file is imported, and `dayjs` is configured to use it. If the specified locale is incorrect, a warning is logged.

---

## Time Zone Support

`dayjs` is extended with time zone functionality using the `timezone` plugin. You can set a default time zone using the `BOT_TIMEZONE` environment variable.

---

## Plugins

The following plugins are extended in `dayjs` to enhance its capabilities:

- **UTC**: Handle UTC time formatting and manipulation.
- **Relative Time**: Display relative time (e.g., "2 hours ago").
- **Timezone**: Manage different time zones effectively.
- **To Object**: Convert date objects into simpler formats.

---

## Usage of `dayjs`

You can now utilize `dayjs` for various date manipulations and formatting:

### Example:

```ts
const now = dayjs() // Current date and time
const formatted = now.format("YYYY-MM-DD HH:mm:ss") // Format date
const utcDate = dayjs.utc(1) // Create a UTC date
```

---

## `tims` Package

The exports of the `tims` package are available from `#core/util` too, to display durations.

```ts
import { duration, since } from "#core/util"

const elapsed = since(new Date(2025, 0, 1))
const delay = duration(90_000)
```

---

## uptime

`util.uptime()` returns the time in milliseconds since the start of the bot.

```ts
import * as util from "#core/util"

const text = util.duration(util.uptime())
```
