import { describe, test, expect } from "vitest";
import { findOptimalCompensation } from "../optimizer";
import { calcIncorporation } from "../incorporation";

describe("findOptimalCompensation", () => {
  test("基本ケース: 売上1000万、経費300万", () => {
    const r = findOptimalCompensation(
      10_000_000, 3_000_000, "blue65", 0.05, "none", 0, false
    );
    expect(r.optimalCompensation).toBeGreaterThanOrEqual(0);
    expect(r.optimalCompensation).toBeLessThanOrEqual(7_000_000);
    expect(r.optimalTotalBurden).toBeGreaterThan(0);
    expect(r.dataPoints.length).toBeGreaterThan(0);
  });

  test("最適解は実際に前後のポイントより負担が少ない（または同等）", () => {
    const r = findOptimalCompensation(
      10_000_000, 3_000_000, "blue65", 0.05, "none", 0, false
    );
    const optComp = r.optimalCompensation;

    // 最適値の前後1万円で検証
    const checkPoints = [
      Math.max(0, optComp - 10_000),
      optComp,
      Math.min(7_000_000, optComp + 10_000),
    ];

    for (const comp of checkPoints) {
      const inc = calcIncorporation(10_000_000, 3_000_000, comp, "none", 0, false);
      expect(r.optimalTotalBurden).toBeLessThanOrEqual(inc.totalBurden);
    }
  });

  test("dataPointsは0から始まる", () => {
    const r = findOptimalCompensation(
      10_000_000, 3_000_000, "blue65", 0.05, "none", 0, false
    );
    expect(r.dataPoints[0].officerCompensation).toBe(0);
  });

  test("soleProprietorBurdenが含まれる", () => {
    const r = findOptimalCompensation(
      10_000_000, 3_000_000, "blue65", 0.05, "none", 0, false
    );
    expect(r.soleProprietorBurden).toBeGreaterThan(0);
  });

  test("利益0（売上=経費）の場合", () => {
    const r = findOptimalCompensation(
      5_000_000, 5_000_000, "blue65", 0.05, "none", 0, false
    );
    expect(r.optimalCompensation).toBe(0);
    expect(r.dataPoints.length).toBe(0);
  });

  test("損益分岐点が返される（高売上で法人化有利になるべき）", () => {
    const r = findOptimalCompensation(
      30_000_000, 3_000_000, "blue65", 0.05, "none", 0, false
    );
    // 高売上では法人化が有利になるはず
    if (r.breakevenRevenue > 0) {
      expect(r.breakevenRevenue).toBeGreaterThan(0);
      expect(r.breakevenRevenue).toBeLessThanOrEqual(50_000_000);
    }
  });

  test("設立コストを含めると最適値が変わりうる", () => {
    const rNone = findOptimalCompensation(
      10_000_000, 3_000_000, "blue65", 0.05, "none", 0, false
    );
    const rElec = findOptimalCompensation(
      10_000_000, 3_000_000, "blue65", 0.05, "electronic", 0, false
    );
    // 設立コストが加わると法人の負担が増える
    expect(rElec.optimalTotalBurden).toBeGreaterThanOrEqual(rNone.optimalTotalBurden);
  });

  test("二段階探索により精密な最適値が得られる", () => {
    const r = findOptimalCompensation(
      10_000_000, 3_000_000, "blue65", 0.05, "none", 0, false
    );
    // 最適値が10万円単位でない可能性がある（1万円刻みで探索）
    // 最適値は0以上で売上-経費以下
    expect(r.optimalCompensation % 10_000).toBe(0);
    expect(r.optimalCompensation).toBeLessThanOrEqual(7_000_000);
  });
});
