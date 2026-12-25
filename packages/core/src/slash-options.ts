/**
 * Discord refuses the whole set of commands when a single one has a required
 * option after an optional one. Options are read by name, so their order is free.
 */
export function sortRequiredOptions(holder: {
  readonly options: readonly unknown[]
}) {
  const options = holder.options as {
    required?: boolean
    options?: unknown[]
  }[]

  for (const option of options) {
    if (option.options) sortRequiredOptions({ options: option.options })
  }

  options.sort((a, b) => Number(!!b.required) - Number(!!a.required))
}
