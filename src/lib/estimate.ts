export type EstimatePropertyType = "house" | "apartment" | "building";

export interface EstimateRange {
  min: number;
  max: number;
}

const MULTIPLIERS: Record<EstimatePropertyType, [number, number]> = {
  apartment: [11, 14],
  house: [12, 15],
  building: [12, 16],
};

/**
 * Indicative offer range formula (test formula):
 * annual rent x property multiplier range, rounded to nearest 1,000 EUR.
 */
export function computeIndicativeEstimate(
  propertyType: EstimatePropertyType,
  isRented: boolean,
  monthlyRent: number | null | undefined
): EstimateRange | null {
  if (!isRented || !monthlyRent || !Number.isFinite(monthlyRent) || monthlyRent <= 0) {
    return null;
  }

  const [minMult, maxMult] = MULTIPLIERS[propertyType] ?? MULTIPLIERS.house;
  const annualRent = monthlyRent * 12;

  return {
    min: Math.round((annualRent * minMult) / 1000) * 1000,
    max: Math.round((annualRent * maxMult) / 1000) * 1000,
  };
}
