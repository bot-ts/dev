import { styleText } from "node:util"
import { confirm, input, number, select } from "@inquirer/prompts"
import type { PackageJson } from "types-package-json"
import { cwd, getDatabaseDriverName, inputName, readJSON } from "#src/util"
import { COLUMN_TYPES, type Column } from "../../elements.js"
import { DiskFs } from "../../fs.js"
import {
  addCommandFor,
  answer,
  type CommonOptions,
  generate,
  handle,
  requireName,
} from "./shared.js"

interface Options extends CommonOptions {
  priority?: string
  column?: string[]
}

async function promptColumns() {
  const columns: Record<string, Column> = {}

  let addColumn = true,
    firstColumn = true

  while (addColumn) {
    const category = await select({
      message: `Choose the ${firstColumn ? "first" : "next"} column category`,
      choices: [
        {
          name: `Data column ${styleText("gray", "(default)")}`,
          value: "data",
        },
        { name: "Relation column", value: "relation" },
        {
          name: `Primary column ${styleText("gray", "(e.g. auto increments)")}`,
          value: "primary",
        },
      ],
      default: "data",
    })

    switch (category) {
      case "data": {
        const name = await inputName("Enter the column name", {
          column: true,
        })

        const typeFn = await select({
          message: "Enter the column type",
          choices: COLUMN_TYPES.map((t) => ({ name: t, value: t })),
        })

        const required = await confirm({
          message: "Is this column required?",
          default: false,
        })

        const unique = await confirm({
          message: "Is this column unique?",
          default: false,
        })

        columns[name] = {
          category,
          typeFn,
          required,
          unique,
        }
        break
      }
      case "relation": {
        const tableName = await input({
          message: "Enter the related table name",
          required: true,
          async validate(value) {
            if (!new DiskFs(cwd()).exists(`src/tables/${value}.ts`)) {
              return `Table ${value} does not exist`
            }

            return true
          },
        })

        // TODO: resolve the columns of the targetted table and use a select

        const tableColumn = await input({
          message: `Enter the related ${styleText(
            "blueBright",
            tableName,
          )}'s column name`,
          required: true,
        })

        // TODO: resolve the type of the column from the targetted table

        const typeFn = await select({
          message: `Enter the related ${styleText(
            "blueBright",
            `${tableName}.${tableColumn}`,
          )}'s type`,
          choices: COLUMN_TYPES.map((t) => ({ name: t, value: t })),
          default: "integer",
        })

        const name = await inputName("Enter the relation name", {
          defaultValue: `${tableName}_${tableColumn}`,
          column: true,
        })

        const deleteCascade = await confirm({
          message: "Should the relation cascade on delete?",
          default: false,
        })

        columns[name] = {
          category,
          tableName,
          tableColumn,
          typeFn,
          required: true,
          deleteCascade,
        }
        break
      }
      case "primary": {
        const name = await inputName("Enter the primary column name", {
          defaultValue: "id",
          column: true,
        })

        const auto = await confirm({
          message: "Is this column auto incrementing?",
          default: true,
        })

        if (!auto) {
          const typeFn = await select({
            message: "Enter the primary column type",
            choices: COLUMN_TYPES.map((t) => ({ name: t, value: t })),
          })

          columns[name] = {
            category,
            typeFn,
            required: true,
          }
        } else {
          columns[name] = { category, auto, required: true }
        }

        break
      }
    }

    const moreColumns = await confirm({
      message: "Do you want to add another column?",
      default: true,
    })

    addColumn = moreColumns
    firstColumn = false
  }

  return columns
}

/** name[:type][:required][:unique], or name:primary for an auto incremented key */
function parseColumn(flag: string): [string, Column] {
  const [name, type = "string", ...modifiers] = flag.split(":")

  if (type === "primary") return [name, { category: "primary" }]

  return [
    name,
    {
      category: "data",
      typeFn: type as Column["typeFn"],
      required: modifiers.includes("required"),
      unique: modifiers.includes("unique"),
    },
  ]
}

export const handler = handle(
  async (nameArg?: string, options: Options = {}) => {
    try {
      getDatabaseDriverName(readJSON<PackageJson>(cwd("package.json")))
    } catch {
      throw new Error(
        "No database is configured. Please run `bot config database` first.",
      )
    }

    const name =
      requireName(options, nameArg) ?? (await inputName("Enter the table name"))

    const description = await answer(options, options.description, "", () =>
      input({ message: "Enter the table description" }),
    )

    const priority = await answer<number | undefined>(
      options,
      options.priority === undefined ? undefined : Number(options.priority),
      0,
      () =>
        number({
          message: `Enter the computing priority for relations ${styleText(
            "gray",
            "(higher is computed first)",
          )}`,
          default: 0,
        }),
    )

    const columns = await answer<Record<string, Column>>(
      options,
      options.column && Object.fromEntries(options.column.map(parseColumn)),
      { id: { category: "primary" } },
      promptColumns,
    )

    await generate(options, {
      type: "table",
      name,
      description,
      params: { priority, columns },
    })
  },
)

export const command = addCommandFor("table")
  .description(
    "Add a database table\nMore info: https://ghom.gitbook.io/bot.ts/usage/use-database#create-a-table",
  )
  .option("--priority <priority>", "Computing priority for relations")
  .option(
    "--column <column...>",
    "Columns as name[:type][:required][:unique] or name:primary",
  )
  .action(handler)
