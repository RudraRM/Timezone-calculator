import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CATEGORIES,
  type CategoryId,
  convert,
  formatRate,
  formatResult,
  getCategory,
  getUnit,
} from '../lib/units';
import { usePersistentState } from '../lib/storage';
import { fadeUp, stagger } from '../lib/motion';

interface UnitPair {
  from: string;
  to: string;
}

const DEFAULT_PAIRS: Record<CategoryId, UnitPair> = {
  weight: { from: 'kg', to: 'lb' },
  length: { from: 'm', to: 'ft' },
  temperature: { from: 'c', to: 'f' },
};

export default function UnitConverter() {
  const [categoryId, setCategoryId] = usePersistentState<CategoryId>('unit.category', 'weight');
  const [pairs, setPairs] = usePersistentState<Record<CategoryId, UnitPair>>(
    'unit.pairs',
    DEFAULT_PAIRS,
  );
  const [amount, setAmount] = usePersistentState<string>('unit.amount', '1');
  // Counts swaps so the button icon keeps spinning a half-turn each press.
  const [swapCount, setSwapCount] = useState(0);

  const category = getCategory(categoryId);
  const pair = pairs[categoryId] ?? DEFAULT_PAIRS[categoryId];
  const fromUnit = getUnit(category, pair.from);
  const toUnit = getUnit(category, pair.to);

  const parsed = amount.trim() === '' ? NaN : Number(amount);
  const isInvalid = amount.trim() !== '' && Number.isNaN(parsed);

  const result = useMemo(
    () => (Number.isNaN(parsed) ? NaN : convert(parsed, fromUnit, toUnit)),
    [parsed, fromUnit, toUnit],
  );

  function setPair(next: Partial<UnitPair>) {
    setPairs((prev) => ({ ...prev, [categoryId]: { ...pair, ...next } }));
  }

  function swap() {
    setPairs((prev) => ({ ...prev, [categoryId]: { from: pair.to, to: pair.from } }));
    setSwapCount((n) => n + 1);
  }

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
      {/* Category chips */}
      <motion.div variants={fadeUp}>
        <div
          role="radiogroup"
          aria-label="Conversion category"
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((c) => {
            const isActive = c.id === categoryId;
            return (
              <motion.button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setCategoryId(c.id)}
                whileTap={{ scale: 0.94 }}
                whileHover={{ scale: 1.03 }}
                transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                className={[
                  'relative rounded-full border px-5 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-transparent text-ink-900'
                    : 'border-white/10 bg-white/[0.03] text-white/60 hover:text-white',
                ].join(' ')}
              >
                {isActive && (
                  <motion.span
                    layoutId="category-pill"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-accent-soft to-accent-cyan"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                  />
                )}
                <span className="relative z-10">{c.label}</span>
              </motion.button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-white/35">{category.hint}</p>
      </motion.div>

      {/* Amount */}
      <motion.div variants={fadeUp} className="glass p-5 sm:p-6">
        <label
          htmlFor="amount"
          className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-white/45"
        >
          Amount
        </label>
        <input
          id="amount"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={amount}
          aria-invalid={isInvalid}
          aria-describedby={isInvalid ? 'amount-error' : undefined}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Type a number…"
          className="field tabular text-3xl font-light sm:text-4xl"
        />
        {isInvalid && (
          <p id="amount-error" role="alert" className="mt-2 text-xs text-rose-300">
            “{amount}” is not a number.
          </p>
        )}
      </motion.div>

      {/* From / swap / to */}
      <motion.div
        variants={fadeUp}
        className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]"
      >
        <UnitPicker
          id="from-unit"
          label="From"
          value={fromUnit.id}
          units={category.units}
          onChange={(id) => setPair({ from: id })}
        />

        <SwapButton onClick={swap} turns={swapCount} />

        <UnitPicker
          id="to-unit"
          label="To"
          value={toUnit.id}
          units={category.units}
          onChange={(id) => setPair({ to: id })}
        />
      </motion.div>

      {/* Result */}
      <motion.div variants={fadeUp} layout className="glass relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/25 blur-3xl"
        />
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/45">Result</p>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1" aria-live="polite">
          <motion.span
            key={`${formatResult(result)}-${toUnit.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="tabular text-4xl font-semibold leading-none text-white sm:text-6xl"
          >
            {formatResult(result)}
          </motion.span>
          <span className="text-xl font-light text-accent-soft sm:text-2xl">{toUnit.symbol}</span>
        </div>

        <p className="mt-4 text-sm text-white/45 tabular">{formatRate(fromUnit, toUnit)}</p>
      </motion.div>
    </motion.div>
  );
}

function UnitPicker({
  id,
  label,
  value,
  units,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  units: { id: string; label: string; symbol: string }[];
  onChange: (id: string) => void;
}) {
  return (
    <div className="glass p-4">
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-white/45"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field appearance-none bg-black/40 text-base"
      >
        {units.map((u) => (
          <option key={u.id} value={u.id} className="bg-ink-800">
            {u.label} ({u.symbol})
          </option>
        ))}
      </select>
    </div>
  );
}

function SwapButton({ onClick, turns }: { onClick: () => void; turns: number }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Swap the source and target units"
      whileTap={{ scale: 0.88 }}
      whileHover={{ scale: 1.08 }}
      transition={{ type: 'spring', stiffness: 500, damping: 24 }}
      className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.12] bg-white/[0.05] text-accent-soft shadow-glow backdrop-blur-xl hover:border-accent/50 sm:mb-4"
    >
      <motion.svg
        animate={{ rotate: turns * 180 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7 4v13" />
        <path d="m3.5 13.5 3.5 3.5 3.5-3.5" />
        <path d="M17 20V7" />
        <path d="m13.5 10.5 3.5-3.5 3.5 3.5" />
      </motion.svg>
    </motion.button>
  );
}
