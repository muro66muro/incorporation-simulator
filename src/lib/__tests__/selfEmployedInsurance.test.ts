import { describe, test, expect } from "vitest";
import { calcSelfEmployedInsurance } from "../selfEmployedInsurance";

describe("calcSelfEmployedInsurance", () => {
  test("国民年金は固定額 203,760円", () => {
    const r = calcSelfEmployedInsurance(5_000_000);
    expect(r.pension).toBe(203_760);
  });

  test("雇用保険は常に0", () => {
    const r = calcSelfEmployedInsurance(5_000_000);
    expect(r.employmentInsurance).toBe(0);
  });

  test("total = healthInsurance + pension", () => {
    const r = calcSelfEmployedInsurance(5_000_000);
    expect(r.total).toBe(r.healthInsurance + r.pension);
  });

  test("NHI: 所得0以下でも均等割は発生する", () => {
    const r = calcSelfEmployedInsurance(0);
    expect(r.healthInsurance).toBe(50_000); // 均等割のみ
    expect(r.pension).toBe(203_760);
  });

  test("NHI: 負の所得でも均等割は発生する", () => {
    const r = calcSelfEmployedInsurance(-500_000);
    expect(r.healthInsurance).toBe(50_000); // 均等割のみ
  });

  test("NHI: 所得割の計算（基礎控除43万を差し引く）", () => {
    // 事業所得500万 → (500万 - 43万) × 10% + 5万 = 45.7万 + 5万 = 50.7万
    const r = calcSelfEmployedInsurance(5_000_000);
    const expected = Math.floor((5_000_000 - 430_000) * 0.10) + 50_000;
    expect(r.healthInsurance).toBe(expected);
  });

  test("NHI: 年間上限89万を超えない", () => {
    const r = calcSelfEmployedInsurance(20_000_000);
    expect(r.healthInsurance).toBe(890_000);
  });

  test("NHI: 上限境界付近", () => {
    // 上限89万 = (所得 - 43万) × 10% + 5万 → 所得 = 884万で上限に達する
    const rBelow = calcSelfEmployedInsurance(8_000_000);
    const rAbove = calcSelfEmployedInsurance(9_000_000);
    expect(rBelow.healthInsurance).toBeLessThanOrEqual(890_000);
    expect(rAbove.healthInsurance).toBe(890_000);
  });
});
