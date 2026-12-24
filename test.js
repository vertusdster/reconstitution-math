import test from "node:test";
import assert from "node:assert/strict";
import * as m from "./index.js";

const near = (a, b, msg) =>
  assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), msg ?? `${a} != ${b}`);

test("worked examples, checked by hand", () => {
  // 5 mg in 2 mL is 2.5 mg/mL; 0.25 mg is 0.1 mL, 10 units.
  const d = m.draw({ doseMcg: 250, vialMg: 5, waterMl: 2 });
  near(d.ml, 0.1);
  near(d.units, 10);
  near(m.concentration({ vialMg: 5, waterMl: 2 }), 2.5);
  near(m.doseInUnits({ units: 10, vialMg: 5, waterMl: 2 }), 250);
  near(m.waterForMark({ doseMcg: 250, vialMg: 5, units: 10 }), 2);
  // 5,000 IU in 5 mL is 1,000 IU/mL; 500 IU is 0.5 mL.
  near(m.drawIu({ doseIu: 500, vialIu: 5000, waterMl: 5 }).units, 50);
});

test("U-40 marks hold 2.5 times the volume of U-100 marks", () => {
  near(m.unitsToMl(10, "U-40") / m.unitsToMl(10), 2.5);
  near(m.draw({ doseMcg: 250, vialMg: 5, waterMl: 2, scale: "U-40" }).units, 4);
});

test("a blend keeps the ratio of the vial", () => {
  const b = m.drawBlend({ doseMcg: 250, vialMg: [5, 10], waterMl: 3 });
  near(b.dosesMcg[0], 250);
  near(b.dosesMcg[1], 500);
  near(b.units, 15);
});

test("round trips hold over a wide range", () => {
  for (const doseMcg of [1, 20, 250, 2500, 15000])
    for (const vialMg of [1, 5, 10, 60])
      for (const waterMl of [0.5, 1, 2, 3])
        for (const scale of ["U-100", "U-40"]) {
          const { units } = m.draw({ doseMcg, vialMg, waterMl, scale });
          near(m.doseInUnits({ units, vialMg, waterMl, scale }), doseMcg);
          near(m.waterForMark({ doseMcg, vialMg, units, scale }), waterMl);
        }
});

test("dosesPerVial does not lose a dose to floating point", () => {
  assert.equal(Math.floor(0.3 / 0.1), 2); // the trap
  assert.equal(m.dosesPerVial({ doseMcg: 100, vialMg: 0.3 }), 3);
  for (let n = 1; n <= 500; n++)
    for (const doseMcg of [70, 100, 110, 250, 300])
      assert.equal(m.dosesPerVial({ doseMcg, vialMg: (n * doseMcg) / 1000 }), n);
  assert.equal(m.dosesPerVial({ doseMcg: 300, vialMg: 5 }), 16);
});

test("bad input throws instead of returning NaN, 0 or Infinity", () => {
  for (const bad of [0, -1, NaN, Infinity, "5", undefined, null]) {
    assert.throws(() => m.draw({ doseMcg: 250, vialMg: 5, waterMl: bad }), RangeError);
    assert.throws(() => m.mcgToMg(bad), RangeError);
  }
  assert.throws(() => m.unitsToMl(10, "U-50"), RangeError);
  assert.throws(() => m.unitsToMl(10, "toString"), RangeError);
  assert.throws(() => m.drawBlend({ doseMcg: 1, vialMg: [5], waterMl: 1 }), RangeError);
});

test("parseAmount reads commas both ways", () => {
  for (const [text, value] of [
    ["0.5", 0.5], ["0,5", 0.5], ["2,5", 2.5], ["0,250", 0.25], [",5", 0.5], [".5", 0.5],
    ["1,000", 1000], ["12,500", 12500], ["1,000,000", 1000000], ["1,000.5", 1000.5],
    [" 5 ", 5], ["5.", 5],
  ])
    assert.equal(m.parseAmount(text), value, text);
  for (const text of ["", ".", ",", "1.5.2", "1,5,2", "-1", "1e3", "5 mg", "abc"])
    assert.ok(Number.isNaN(m.parseAmount(text)), text);
});
