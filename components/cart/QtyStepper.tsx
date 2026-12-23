"use client";

import { Minus, Plus } from "lucide-react";

interface QtyStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label: string;
  compact?: boolean;
}

export default function QtyStepper({ value, onChange, min = 1, max = 10, label, compact = false }: QtyStepperProps) {
  const btn = compact
    ? "grid h-11 w-11 place-items-center rounded-full border border-ink/15 text-ink hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-50"
    : "grid h-11 w-11 place-items-center rounded-full border border-ink/15 text-ink hover:border-ink/40 disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label={label}>
      <button
        type="button"
        className={btn}
        aria-label={`Decrease quantity of ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <span className="w-9 text-center font-mono text-sm font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={btn}
        aria-label={`Increase quantity of ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
