import { describe, test, expect } from "vitest";
import { calcSoleProprietorTax } from "../selfEmployed";

describe("calcSoleProprietorTax", () => {
  test("基本ケース: 売上1000万、経費300万、青色65万、事業税5%", () => {
    const r = calcSoleProprietorTax(10_000_000, 3_000_000, "blue65", 0.05);
    expect(r.revenue).toBe(10_000_000);
    expect(r.expenses).toBe(3_000_000);
    expect(r.incomeBeforeBlue).toBe(7_000_000);
    expect(r.blueReturnDeduction).toBe(650_000);
    expect(r.businessIncome).toBe(6_350_000);
    expect(r.totalTax).toBeGreaterThan(0);
    expect(r.totalInsurance).toBeGreaterThan(0);
    expect(r.totalBurden).toBe(r.totalTax + r.totalInsurance);
    expect(r.netIncome).toBe(7_000_000 - r.totalBurden);
  });

  test("事業税は売上-経費-290万控除で計算（青色控除は含まない）", () => {
    const r = calcSoleProprietorTax(10_000_000, 3_000_000, "blue65", 0.05);
    // 事業税ベース = (1000万 - 300万 - 290万) = 410万
    const expectedBusinessTax = Math.floor(4_100_000 * 0.05);
    expect(r.businessTax).toBe(expectedBusinessTax);
  });

  test("事業税率0%の場合、事業税は0", () => {
    const r = calcSoleProprietorTax(10_000_000, 3_000_000, "blue65", 0);
    expect(r.businessTax).toBe(0);
  });

  test("売上-経費が290万以下の場合、事業税は0", () => {
    const r = calcSoleProprietorTax(5_000_000, 2_500_000, "blue65", 0.05);
    // 事業所得（青色前）= 250万 < 290万
    expect(r.businessTax).toBe(0);
  });

  test("青色申告: 65万/55万/10万の各控除額", () => {
    const r65 = calcSoleProprietorTax(10_000_000, 3_000_000, "blue65", 0.05);
    const r55 = calcSoleProprietorTax(10_000_000, 3_000_000, "blue55", 0.05);
    const r10 = calcSoleProprietorTax(10_000_000, 3_000_000, "blue10", 0.05);
    expect(r65.blueReturnDeduction).toBe(650_000);
    expect(r55.blueReturnDeduction).toBe(550_000);
    expect(r10.blueReturnDeduction).toBe(100_000);
    // 控除が大きいほど所得税が少ない
    expect(r65.incomeTax).toBeLessThanOrEqual(r55.incomeTax);
    expect(r55.incomeTax).toBeLessThanOrEqual(r10.incomeTax);
  });

  test("青色控除は事業所得（控除前）を超えない", () => {
    const r = calcSoleProprietorTax(1_000_000, 700_000, "blue65", 0.05);
    // 事業所得（控除前）= 30万 < 65万
    expect(r.blueReturnDeduction).toBe(300_000);
    expect(r.businessIncome).toBe(0);
  });

  test("赤字（経費>売上）の場合", () => {
    const r = calcSoleProprietorTax(3_000_000, 5_000_000, "blue65", 0.05);
    expect(r.incomeBeforeBlue).toBe(-2_000_000);
    expect(r.blueReturnDeduction).toBe(0);
    expect(r.businessIncome).toBe(0);
    expect(r.incomeTax).toBe(0);
    expect(r.businessTax).toBe(0);
    // 国保の均等割と年金は発生する
    expect(r.totalInsurance).toBeGreaterThan(0);
    expect(r.netIncome).toBeLessThan(0);
  });

  test("負の売上は0にガード", () => {
    const r = calcSoleProprietorTax(-1_000_000, 0, "blue65", 0.05);
    expect(r.revenue).toBe(0);
  });

  test("totalTax = incomeTax + residentTax + businessTax", () => {
    const r = calcSoleProprietorTax(10_000_000, 3_000_000, "blue65", 0.05);
    expect(r.totalTax).toBe(r.incomeTax + r.residentTax + r.businessTax);
  });

  test("高所得ケース: 売上3000万", () => {
    const r = calcSoleProprietorTax(30_000_000, 5_000_000, "blue65", 0.05);
    expect(r.totalBurden).toBeGreaterThan(0);
    expect(r.netIncome).toBeGreaterThan(0);
    expect(r.netIncome).toBeLessThan(25_000_000);
  });
});
