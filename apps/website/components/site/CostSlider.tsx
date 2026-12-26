"use client"

import { useId, useState } from "react"
import type { Copy } from "@/lib/marketing/types"

const SUBSCRIPTION = 20

const Slider = ({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) => {
  const id = useId()

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output
          htmlFor={id}
          className="font-display text-3xl font-bold tabular-nums leading-none"
        >
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 h-8 w-full cursor-pointer accent-brand"
      />
    </div>
  )
}

/** One coin per euro */
const Coins = ({ label, amount }: { label: string; amount: number }) => (
  <div>
    <div className="flex items-baseline justify-between gap-4">
      <p className="font-medium">{label}</p>
      <p className="shrink-0 font-display text-4xl font-extrabold tabular-nums sm:text-5xl">
        {amount} €
      </p>
    </div>
    <div aria-hidden="true" className="mt-3 flex flex-wrap gap-1">
      {Array.from({ length: amount }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: identical coins
        <span key={index} className="coin size-3 rounded-full sm:size-3.5" />
      ))}
    </div>
  </div>
)

export const CostSlider = ({ copy }: { copy: Copy["slider"] }) => {
  const [months, setMonths] = useState(12)
  const [changes, setChanges] = useState(5)

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-20">
      <div>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl">
          {copy.title}
        </h2>
        <p className="mt-5 text-lg text-muted-foreground">{copy.text}</p>
        <div className="mt-10 space-y-8">
          <Slider
            label={copy.months}
            value={months}
            min={1}
            max={12}
            onChange={setMonths}
          />
          <Slider
            label={copy.changes}
            value={changes}
            min={0}
            max={20}
            onChange={setChanges}
          />
        </div>
      </div>
      <div className="flex flex-col gap-10 lg:min-h-[26rem]">
        <Coins label={copy.ours} amount={1 + changes} />
        <Coins label={copy.subscription} amount={months * SUBSCRIPTION} />
        <p className="mt-auto text-sm text-muted-foreground">{copy.note}</p>
      </div>
    </div>
  )
}
