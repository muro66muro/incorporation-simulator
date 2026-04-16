import { describe, test, expect } from "vitest";
import { calcOfficerPersonalTax } from "../corporateOfficer";

describe("calcOfficerPersonalTax", () => {
  test("基本ケース: 報酬600万", () => {
    const r = calcOfficerPersonalTax(6_000_000, false);
    expect(r.compensation).toBe(6_000_000);
    expect(r.employmentDeduction).toBeGreaterThan(0);
    expect(r.employmentIncome).toBe(6_000_000 - r.employmentDeduction);
    expect(r.totalPersonalTax).toBeGreaterThan(0);
    expect(r.totalPersonalInsurance).toBeGreaterThan(0);
    expect(r.netIncome).toBe(
      6_000_000 - r.totalPersonalTax - r.totalPersonalInsurance
    );
  });

  test("給与所得控除が適用される", () => {
    const r = calcOfficerPersonalTax(6_000_000, false);
    // 年収660万以下: 収入×20%+44万 = 120万+44万 = 164万
    expect(r.employmentDeduction).toBe(6_000_000 * 0.2 + 440_000);
  });

  test("報酬0の場合", () => {
    const r = calcOfficerPersonalTax(0, false);
    expect(r.compensation).toBe(0);
    expect(r.incomeTax).toBe(0);
    expect(r.residentTax).toBe(0);
    expect(r.netIncome).toBeLessThanOrEqual(0);
  });

  test("負の報酬は0にガード", () => {
    const r = calcOfficerPersonalTax(-1_000_000, false);
    expect(r.compensation).toBe(0);
  });

  test("totalPersonalTax = incomeTax + residentTax", () => {
    const r = calcOfficerPersonalTax(6_000_000, false);
    expect(r.totalPersonalTax).toBe(r.incomeTax + r.residentTax);
  });

  test("totalPersonalInsurance = socialInsurance.total", () => {
    const r = calcOfficerPersonalTax(6_000_000, false);
    expect(r.totalPersonalInsurance).toBe(r.socialInsurance.total);
  });

  test("雇用保険は0（役員は対象外）", () => {
    const r = calcOfficerPersonalTax(6_000_000, false);
    expect(r.socialInsurance.employmentInsurance).toBe(0);
  });

  test("介護保険ありの場合、社保が増加", () => {
    const withoutNursing = calcOfficerPersonalTax(6_000_000, false);
    const withNursing = calcOfficerPersonalTax(6_000_000, true);
    expect(withNursing.totalPersonalInsurance).toBeGreaterThan(
      withoutNursing.totalPersonalInsurance
    );
  });

  test("高額報酬: 2000万", () => {
    const r = calcOfficerPersonalTax(20_000_000, false);
    expect(r.employmentDeduction).toBe(1_950_000); // 上限195万
    expect(r.netIncome).toBeGreaterThan(0);
    expect(r.netIncome).toBeLessThan(20_000_000);
  });

  test("netIncome = compensation - totalPersonalTax - totalPersonalInsurance", () => {
    const r = calcOfficerPersonalTax(8_000_000, false);
    expect(r.netIncome).toBe(
      r.compensation - r.totalPersonalTax - r.totalPersonalInsurance
    );
  });
});
