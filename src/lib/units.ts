/**
 * Unit conversion tables and helpers.
 *
 * Linear categories (weight, length) convert through a base unit with a simple
 * factor. Temperature is affine rather than linear, so it gets its own pair of
 * to-base / from-base functions instead of a factor.
 */

export type CategoryId = 'weight' | 'length' | 'temperature';

export interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  /** Multiplier to the category's base unit. Unused for temperature. */
  factor?: number;
  /** Affine conversions (temperature) supply these instead of `factor`. */
  toBase?: (value: number) => number;
  fromBase?: (value: number) => number;
}

export interface CategoryDef {
  id: CategoryId;
  label: string;
  /** Short blurb rendered under the category chips. */
  hint: string;
  baseSymbol: string;
  units: UnitDef[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'weight',
    label: 'Weight',
    hint: 'Base unit: gram',
    baseSymbol: 'g',
    units: [
      { id: 'kg', label: 'Kilogram', symbol: 'kg', factor: 1000 },
      { id: 'g', label: 'Gram', symbol: 'g', factor: 1 },
      { id: 'lb', label: 'Pound', symbol: 'lbs', factor: 453.59237 },
      { id: 'oz', label: 'Ounce', symbol: 'oz', factor: 28.349523125 },
    ],
  },
  {
    id: 'length',
    label: 'Length',
    hint: 'Base unit: metre',
    baseSymbol: 'm',
    units: [
      { id: 'm', label: 'Metre', symbol: 'm', factor: 1 },
      { id: 'km', label: 'Kilometre', symbol: 'km', factor: 1000 },
      { id: 'cm', label: 'Centimetre', symbol: 'cm', factor: 0.01 },
      { id: 'ft', label: 'Foot', symbol: 'ft', factor: 0.3048 },
      { id: 'in', label: 'Inch', symbol: 'in', factor: 0.0254 },
      { id: 'mi', label: 'Mile', symbol: 'miles', factor: 1609.344 },
    ],
  },
  {
    id: 'temperature',
    label: 'Temperature',
    hint: 'Base unit: kelvin',
    baseSymbol: 'K',
    units: [
      {
        id: 'c',
        label: 'Celsius',
        symbol: '°C',
        toBase: (v) => v + 273.15,
        fromBase: (v) => v - 273.15,
      },
      {
        id: 'f',
        label: 'Fahrenheit',
        symbol: '°F',
        toBase: (v) => ((v - 32) * 5) / 9 + 273.15,
        fromBase: (v) => ((v - 273.15) * 9) / 5 + 32,
      },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v, fromBase: (v) => v },
    ],
  },
];

export function getCategory(id: CategoryId): CategoryDef {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

export function getUnit(category: CategoryDef, unitId: string): UnitDef {
  return category.units.find((u) => u.id === unitId) ?? category.units[0];
}

/** Convert `value` from one unit to another inside a single category. */
export function convert(value: number, from: UnitDef, to: UnitDef): number {
  if (!Number.isFinite(value)) return NaN;
  const base = from.toBase ? from.toBase(value) : value * (from.factor ?? 1);
  return to.fromBase ? to.fromBase(base) : base / (to.factor ?? 1);
}

/**
 * Format a converted number for display: grouped thousands, up to 6 significant
 * decimals, and scientific notation only when the value would otherwise render
 * as a wall of zeroes.
 */
export function formatResult(value: number): string {
  if (Number.isNaN(value)) return '—';
  if (!Number.isFinite(value)) return '∞';

  const abs = Math.abs(value);
  if (abs !== 0 && (abs < 1e-6 || abs >= 1e12)) {
    return value.toExponential(4).replace('e', ' × 10^');
  }

  const decimals = abs === 0 ? 0 : abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  const fixed = Number(value.toFixed(decimals));
  return fixed.toLocaleString(undefined, { maximumFractionDigits: decimals });
}

/** Human-readable "1 kg = 2.2046 lbs" line shown under the result. */
export function formatRate(from: UnitDef, to: UnitDef): string {
  const one = convert(1, from, to);
  return `1 ${from.symbol} = ${formatResult(one)} ${to.symbol}`;
}
