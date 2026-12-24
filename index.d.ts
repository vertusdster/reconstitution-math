export type SyringeScale = "U-100" | "U-40";
export interface Draw {
  ml: number;
  units: number;
}

export const UNITS_PER_ML: Readonly<Record<SyringeScale, number>>;
export function mcgToMg(mcg: number): number;
export function mgToMcg(mg: number): number;
export function unitsToMl(units: number, scale?: SyringeScale): number;
export function mlToUnits(ml: number, scale?: SyringeScale): number;
export function concentration(o: { vialMg: number; waterMl: number }): number;
export function draw(o: {
  doseMcg: number;
  vialMg: number;
  waterMl: number;
  scale?: SyringeScale;
}): Draw;
export function doseInUnits(o: {
  units: number;
  vialMg: number;
  waterMl: number;
  scale?: SyringeScale;
}): number;
export function waterForMark(o: {
  doseMcg: number;
  vialMg: number;
  units: number;
  scale?: SyringeScale;
}): number;
export function drawIu(o: {
  doseIu: number;
  vialIu: number;
  waterMl: number;
  scale?: SyringeScale;
}): Draw;
export function drawBlend(o: {
  doseMcg: number;
  vialMg: number[];
  waterMl: number;
  scale?: SyringeScale;
}): Draw & { dosesMcg: number[] };
export function dosesPerVial(o: { doseMcg: number; vialMg: number }): number;
export function parseAmount(text: string | number): number;
