# reconstitution-math

The arithmetic for turning a dose into a mark on an insulin syringe: concentration, volume, units, IU, blends, and the amount of water to add. Plain JavaScript, no dependencies, types included.

It does arithmetic only. It does not know whether a dose is right for anyone, and it is not medical advice.

## Why it exists

The formula is three lines long. The mistakes are in the units:

| Mistake | Size of the error | What this library does |
|---|---|---|
| mg passed where mcg was meant | 1,000 times | The unit is part of every argument name: `doseMcg`, `vialMg` |
| U-40 syringe read as U-100 | 2.5 times | `scale` is explicit, and an unknown scale throws |
| IU confused with syringe units | depends on the vial | `drawIu()` takes IU and returns mL and units separately |
| Blend total entered as one drug's dose | 2 times in an equal blend | `drawBlend()` takes the first drug's dose and returns all of them |
| `"0,5"` typed on a comma keyboard | 10 times if the comma is dropped | `parseAmount()` reads decimal and thousands commas |
| `Math.floor(0.3 / 0.1)` is 2 | one dose per vial | `dosesPerVial()` allows for floating point |

## Use

Not on npm yet. Copy `index.js`, or install from GitHub:

```sh
npm install github:vertusdster/reconstitution-math
```

```js
import { draw, waterForMark, drawBlend } from "reconstitution-math";

// 5 mg vial, 2 mL of water, 250 mcg dose
draw({ doseMcg: 250, vialMg: 5, waterMl: 2 });
// { ml: 0.1, units: 10 }

// How much water puts that dose on the 20-unit mark?
waterForMark({ doseMcg: 250, vialMg: 5, units: 20 });
// 4

// Two compounds in one vial, 5 mg and 10 mg: the draw sets both doses
drawBlend({ doseMcg: 250, vialMg: [5, 10], waterMl: 3 }).dosesMcg;
// [250, 500]
```

Results are not rounded, so expect the occasional `0.30000000000000004`. Round when you display them, not before.

Zero, negative, missing or non-numeric input throws a `RangeError`.

## The formulas

```
concentration (mg/mL) = vial (mg) / water (mL)
volume (mL)           = dose (mg) / concentration (mg/mL)
units                 = volume (mL) * 100     U-100 syringe
units                 = volume (mL) * 40      U-40 syringe
water (mL)            = units / 100 * vial (mg) / dose (mg)
```

IU to mg is left out on purpose. The factor is different for every substance, so there is no general function for it.

## Functions

| Function | Returns |
|---|---|
| `draw({ doseMcg, vialMg, waterMl, scale? })` | `{ ml, units }` |
| `doseInUnits({ units, vialMg, waterMl, scale? })` | mcg |
| `waterForMark({ doseMcg, vialMg, units, scale? })` | mL |
| `drawIu({ doseIu, vialIu, waterMl, scale? })` | `{ ml, units }` |
| `drawBlend({ doseMcg, vialMg: [a, b, ...], waterMl, scale? })` | `{ ml, units, dosesMcg }` |
| `dosesPerVial({ doseMcg, vialMg })` | whole doses |
| `concentration({ vialMg, waterMl })` | mg/mL |
| `mcgToMg`, `mgToMcg`, `unitsToMl`, `mlToUnits` | a number |
| `parseAmount(text)` | a number, or `NaN` |

## Tests

```sh
npm test
```

## See it working

[mcgcalc.com](https://mcgcalc.com/) is a free calculator by the same author that uses these formulas.

MIT licensed. Corrections are welcome, ideally with a worked example.
