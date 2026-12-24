// Reconstitution and syringe-unit arithmetic. Every argument carries its unit in
// its name, because the usual mistake is mg passed as mcg: a 1,000x error that
// still looks like a number.

/** Marks per mL on the two insulin syringe scales. */
export const UNITS_PER_ML = Object.freeze({ "U-100": 100, "U-40": 40 });

function need(values) {
  for (const [name, value] of Object.entries(values))
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0)
      throw new RangeError(`${name} must be a positive number, got ${value}`);
}

function perMl(scale) {
  if (!Object.hasOwn(UNITS_PER_ML, scale))
    throw new RangeError(`scale must be "U-100" or "U-40", got ${scale}`);
  return UNITS_PER_ML[scale];
}

export function mcgToMg(mcg) {
  need({ mcg });
  return mcg / 1000;
}

export function mgToMcg(mg) {
  need({ mg });
  return mg * 1000;
}

/** Syringe units to mL. Says nothing about how much drug is in that volume. */
export function unitsToMl(units, scale = "U-100") {
  need({ units });
  return units / perMl(scale);
}

export function mlToUnits(ml, scale = "U-100") {
  need({ ml });
  return ml * perMl(scale);
}

/** mg per mL after adding water to a vial. */
export function concentration({ vialMg, waterMl }) {
  need({ vialMg, waterMl });
  return vialMg / waterMl;
}

/** How much to draw for a dose. */
export function draw({ doseMcg, vialMg, waterMl, scale = "U-100" }) {
  need({ doseMcg, vialMg, waterMl });
  const ml = doseMcg / 1000 / concentration({ vialMg, waterMl });
  return { ml, units: mlToUnits(ml, scale) };
}

/** The reverse of draw(): the dose, in mcg, held in a number of units. */
export function doseInUnits({ units, vialMg, waterMl, scale = "U-100" }) {
  need({ units, vialMg, waterMl });
  return unitsToMl(units, scale) * concentration({ vialMg, waterMl }) * 1000;
}

/** Water (mL) to add so that a dose lands on a chosen syringe mark. */
export function waterForMark({ doseMcg, vialMg, units, scale = "U-100" }) {
  need({ doseMcg, vialMg, units });
  return (unitsToMl(units, scale) * vialMg) / (doseMcg / 1000);
}

/**
 * For vials labelled in IU. IU measure biological activity; syringe units
 * measure volume. The result has both, so the two are never confused.
 */
export function drawIu({ doseIu, vialIu, waterMl, scale = "U-100" }) {
  need({ doseIu, vialIu, waterMl });
  const ml = doseIu / (vialIu / waterMl);
  return { ml, units: mlToUnits(ml, scale) };
}

/**
 * Several compounds in one vial. One draw fixes every dose, in the ratio of the
 * vial. `doseMcg` is the dose of the first entry in `vialMg`, not the total.
 */
export function drawBlend({ doseMcg, vialMg, waterMl, scale = "U-100" }) {
  if (!Array.isArray(vialMg) || vialMg.length < 2)
    throw new RangeError("vialMg must list at least two compounds");
  vialMg.forEach((mg, i) => need({ [`vialMg[${i}]`]: mg }));
  const { ml, units } = draw({ doseMcg, vialMg: vialMg[0], waterMl, scale });
  return {
    ml,
    units,
    dosesMcg: vialMg.map((mg) => (ml * mg * 1000) / waterMl),
  };
}

/** Whole doses in a vial, before any loss in the syringe or vial. */
export function dosesPerVial({ doseMcg, vialMg }) {
  need({ doseMcg, vialMg });
  // 0.3 / 0.1 is 2.9999999999999996 in floating point, so a bare floor() says 2.
  return Math.floor((vialMg * 1000) / doseMcg + 1e-9);
}

/**
 * Reads a number as people type it. "0,5" is a half, "1,000" is a thousand.
 * Returns NaN for anything else. "1.000" is read as 1.
 */
export function parseAmount(text) {
  const s = String(text).trim();
  // Full groups of three after a comma, and no leading 0: thousands.
  if (/^[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/.test(s))
    return Number(s.replaceAll(",", ""));
  if (/^(\d+[.,]?\d*|[.,]\d+)$/.test(s)) return Number(s.replace(",", "."));
  return NaN;
}
