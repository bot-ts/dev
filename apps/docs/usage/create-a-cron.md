# CRON

## Create a CRON Job

To create a scheduled task in your bot, also called a CRON job, use the CLI to set up a basic structure for the job. This simplifies scheduling and running periodic tasks within your bot environment.

### CLI Pattern

```bash
bot add cron
```

## Scheduling the Task

Once the CRON file is created, define the `schedule` parameter to set the execution frequency of the job. This can be configured in three ways:

### 1. Interval Key

These keys represent common intervals and simplify the scheduling process. Choose from:

- **secondly**: Executes every second
- **minutely**: Executes every minute
- **hourly**: Executes every hour
- **daily**: Executes once every day
- **weekly**: Executes once every week
- **monthly**: Executes once every month
- **yearly**: Executes once every year

#### Example:

```typescript
import { Cron } from "#core/cron"

export default new Cron({
  name: "dailyReport",
  description: "Generates a daily report",
  schedule: "daily", // runs every day
  async run() {
    // todo: code here
  },
})
```

---

### 2. Simple Interval

Define a custom interval for any unit of time with the following properties:

- **type**: Set to "second", "minute", "hour", "day", "week", "month", or "year".
- **duration**: Specifies the interval length in units of the `type`.

#### Example:

```typescript
import { Cron } from "#core/cron"

export default new Cron({
  name: "reminder-every-3-days",
  description: "Sends a reminder every three days",
  schedule: { type: "day", duration: 3 }, // runs every 3 days
  async run() {
    // todo: code here
  },
})
```

---

### 3. Advanced Interval

For more precise control over the timing, use the following properties:

- **second**: (0-59 or "\*")
- **minute**: (0-59 or "\*")
- **hour**: (0-23 or "\*")
- **dayOfMonth**: (1-31 or "\*")
- **month**: (1-12 or CronMonth enum or "\*")
- **dayOfWeek**: (0-6 or CronDayOfWeek enum or "\*")

#### Example:

```typescript
import { Cron, CronDayOfWeek } from "#core/cron"

export default new Cron({
  name: "weekend-check",
  description: "Runs every Saturday at 10:00 AM",
  schedule: {
    minute: 0,
    hour: 10,
    dayOfWeek: CronDayOfWeek.Saturday,
  },
  async run() {
    // todo: code here
  },
})
```

---

## Running on Startup

If you want your CRON job to run immediately when the bot starts, set the `runOnStart` property to `true`.

#### Example:

```typescript
import { Cron } from "#core/cron"

export default new Cron({
  name: "startup-check",
  description: "Runs on startup and then hourly",
  schedule: "hourly",
  runOnStart: true, // runs on startup
  async run() {
    // todo: code here
  },
})
```

---

## CRON Class Overview

Core schedules every cron job of your project when the bot is ready. An instance exposes:

| Member | Description |
| ------ | ----------- |
| `options` | The options given to the constructor |
| `ranCount` | How many times the job has run |
| `run()` | Run the job now |
| `start()` | Schedule the job, or resume it |
| `stop()` | Pause the schedule |
| `destroy()` | Remove the job from the scheduler |

The schedule uses the `BOT_TIMEZONE` of your `.env`. A disabled cron job (see [feature flags](feature-flags.md)) is skipped on schedule. The [dashboard](dashboard.md) can run a job on demand.
