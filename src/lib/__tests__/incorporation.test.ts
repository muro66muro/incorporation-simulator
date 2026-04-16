import { describe, test, expect } from "vitest";
import { calcIncorporation } from "../incorporation";
import { calcSoleProprietorTax } from "../selfEmployed";
import { compareResults } from "../comparison";

describe("calcIncorporation", () => {
  test("基本ケース: 売上1000万、経費300万、報酬600万", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    expect(r.revenue).toBe(10_000_000);
    expect(r.expenses).toBe(3_000_000);
    expect(r.officerCompensation).toBe(6_000_000);
    expect(r.totalTax).toBeGreaterThan(0);
    expect(r.totalInsurance).toBeGreaterThan(0);
    expect(r.totalBurden).toBeGreaterThan(0);
  });

  test("totalTax = 法人税等 + 個人税金", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    expect(r.totalTax).toBe(
      r.corporate.totalCorporateTax + r.officer.totalPersonalTax
    );
  });

  test("totalInsurance = 個人社保 + 法人社保負担", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    expect(r.totalInsurance).toBe(
      r.officer.totalPersonalInsurance +
      r.corporate.socialInsuranceCorporateShare
    );
  });

  test("totalBurden = 法人総コスト + 個人税金 + 個人社保", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    expect(r.totalBurden).toBe(
      r.corporate.totalCorporateCost +
      r.officer.totalPersonalTax +
      r.officer.totalPersonalInsurance
    );
  });

  test("内部留保 = 法人課税所得 - 法人税等", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    expect(r.retainedEarnings).toBe(
      Math.max(0, r.corporate.taxableIncome - r.corporate.totalCorporateTax)
    );
  });

  test("personalDisposable = 役員の手取り", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    expect(r.personalDisposable).toBe(r.officer.netIncome);
  });

  test("totalEconomicValue = 個人可処分額 + 内部留保", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    expect(r.totalEconomicValue).toBe(
      r.personalDisposable + r.retainedEarnings
    );
  });

  test("社保法人負担分が法人の課税所得計算で控除されている", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    // 法人課税所得 = 売上 - 経費 - 報酬 - 社保法人負担 - 維持費
    expect(r.corporate.taxableIncome).toBe(
      Math.max(0,
        10_000_000 - 3_000_000 - 6_000_000 -
        r.corporate.socialInsuranceCorporateShare - 0
      )
    );
  });

  test("報酬0の場合、役員個人の税金は0に近い", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 0, "none", 0, false);
    expect(r.officer.incomeTax).toBe(0);
    expect(r.officer.residentTax).toBe(0);
  });

  test("報酬=売上-経費の場合、法人利益は0", () => {
    const r = calcIncorporation(10_000_000, 3_000_000, 7_000_000, "none", 0, false);
    // 社保法人負担分の控除もあるため、課税所得は0になるはず
    expect(r.corporate.taxableIncome).toBe(0);
    // 均等割は発生
    expect(r.corporate.corporateResidentTaxPerCapita).toBe(70_000);
  });
});

describe("compareResults", () => {
  test("比較結果の3軸が正しい", () => {
    const sp = calcSoleProprietorTax(10_000_000, 3_000_000, "blue65", 0.05);
    const inc = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    const cmp = compareResults(sp, inc);

    expect(cmp.totalBurdenDiff).toBe(inc.totalBurden - sp.totalBurden);
    expect(cmp.personalDisposableDiff).toBe(
      inc.personalDisposable - sp.netIncome
    );
    expect(cmp.totalEconomicDiff).toBe(
      inc.totalEconomicValue - sp.netIncome
    );
  });

  test("元データが参照できる", () => {
    const sp = calcSoleProprietorTax(10_000_000, 3_000_000, "blue65", 0.05);
    const inc = calcIncorporation(10_000_000, 3_000_000, 6_000_000, "none", 0, false);
    const cmp = compareResults(sp, inc);

    expect(cmp.soleProprietor).toBe(sp);
    expect(cmp.incorporation).toBe(inc);
  });
});
