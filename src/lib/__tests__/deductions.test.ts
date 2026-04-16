import { describe, test, expect } from "vitest";
import { calcEmploymentDeduction, calcBasicDeduction } from "../deductions";

describe("calcEmploymentDeduction（給与所得控除）", () => {
  test("年収162.5万以下 → 55万円", () => {
    expect(calcEmploymentDeduction(1_000_000)).toBe(550_000);
    expect(calcEmploymentDeduction(1_625_000)).toBe(550_000);
  });

  test("年収180万以下 → 収入×40%-10万", () => {
    expect(calcEmploymentDeduction(1_700_000)).toBe(1_700_000 * 0.4 - 100_000);
  });

  test("年収360万以下 → 収入×30%+8万", () => {
    expect(calcEmploymentDeduction(3_000_000)).toBe(3_000_000 * 0.3 + 80_000);
  });

  test("年収660万以下 → 収入×20%+44万", () => {
    expect(calcEmploymentDeduction(5_000_000)).toBe(5_000_000 * 0.2 + 440_000);
  });

  test("年収850万以下 → 収入×10%+110万", () => {
    expect(calcEmploymentDeduction(8_000_000)).toBe(8_000_000 * 0.1 + 1_100_000);
  });

  test("年収850万超 → 195万円上限", () => {
    expect(calcEmploymentDeduction(10_000_000)).toBe(1_950_000);
    expect(calcEmploymentDeduction(30_000_000)).toBe(1_950_000);
  });
});

describe("calcBasicDeduction（基礎控除の逓減）", () => {
  test("所得2,400万以下 → 48万円", () => {
    expect(calcBasicDeduction(5_000_000)).toBe(480_000);
    expect(calcBasicDeduction(24_000_000)).toBe(480_000);
  });

  test("所得2,450万以下 → 32万円", () => {
    expect(calcBasicDeduction(24_200_000)).toBe(320_000);
  });

  test("所得2,500万以下 → 16万円", () => {
    expect(calcBasicDeduction(24_800_000)).toBe(160_000);
  });

  test("所得2,500万超 → 0円", () => {
    expect(calcBasicDeduction(25_000_001)).toBe(0);
    expect(calcBasicDeduction(30_000_000)).toBe(0);
  });
});
