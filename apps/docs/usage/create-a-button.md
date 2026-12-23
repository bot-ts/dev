# Button

## Create a Button

To create a button in your project, it is recommended to use the provided CLI tool. This will ensure that your button is correctly generated and ready to implement.

### CLI Pattern

```bash
bot add button
```

A button is identified by its `name`, which is encoded in its custom id with its parameters.

### Example

For a "buy" button, you can obtain the following file at `src/buttons/buy.ts`, ready for implementation.

## Define Button Parameters

Once the button is created, you can define any parameters the button will receive. Here’s an example of a "buy" button that takes an `article` and a `quantity` as parameters:

```typescript
import { MessageFlags } from "discord.js"
import { Button } from "#core/button"

export type BuyButtonParams = {
  article: string
  quantity: number
}

export default new Button<BuyButtonParams>({
  name: "buy",
  description: "The buy button",
  builder: (builder) => builder.setLabel("Buy"),
  async run(interaction, { article, quantity }) {
    await interaction.deferUpdate()
    await interaction.followUp({
      content: `You clicked the buy button for ${quantity}x ${article}!`,
      flags: MessageFlags.Ephemeral,
    })
  },
})
```

---

## Using the Button

After creating the button handler, you can instantiate and use the button in your bot’s interactions. Here is an example of how to send a button within a message:

```typescript
import * as discord from "discord.js"
import buyButton from "#buttons/buy"

await channel.send({
  components: [
    new discord.ActionRowBuilder<discord.MessageActionRowComponentBuilder>().addComponents(
      buyButton.create({ article: "article 1", quantity: 3 }),
    ),
  ],
})
```

You can also use the button from an external function:

```typescript
import * as discord from "discord.js"
import { createButton } from "#core/button"
import buyButton from "#buttons/buy"

await channel.send({
  components: [
    new discord.ActionRowBuilder<discord.MessageActionRowComponentBuilder>().addComponents(
      createButton(buyButton, {
        article: "article 1",
        quantity: 3,
      }),
    ),
  ],
})
```

## Options

| Option | Description |
| ------ | ----------- |
| `name` | Required, unique |
| `description` | Required |
| `builder(builder, params)` | Customize the discord.js `ButtonBuilder` (label, style, emoji) |
| `run(interaction, params)` | Called when the button is clicked |
| `guildOnly`, `adminOnly`, `botOwnerOnly` | Restrictions |
| `cooldown` | `{ duration, type }`, triggered with `interaction.triggerCooldown()` |

The parameters are serialized into the custom id, which Discord limits to 100 characters: keep them short.
