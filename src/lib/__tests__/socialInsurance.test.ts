import { describe, test, expect } from "vitest";
import { calcOfficerSocialInsurance } from "../socialInsurance";

describe("calcOfficerSocialInsurance", () => {
  test("雇用保険は常に0（役員は対象外）", () => {
    const { personal } = calcOfficerSocialInsurance(6_000_000, false);
    expect(personal.employmentInsurance).toBe(0);
  });

  test("total = healthInsurance + pension（雇用保険なし）", () => {
    const { personal } = calcOfficerSocialInsurance(6_000_000, false);
    expect(personal.total).toBe(personal.healthInsurance + personal.pension);
  });

  test("法人負担分と個人負担分がほぼ同額（折半）", () => {
    const { personal, corporate } = calcOfficerSocialInsurance(6_000_000, false);
    // 端数の関係で完全に同額ではないが、差は月額の端数分×12以下
    expect(Math.abs(personal.total - corporate)).toBeLessThanOrEqual(12);
  });

  test("年収0の場合でもエラーにならない", () => {
    const { personal, corporate } = calcOfficerSocialInsurance(0, false);
    expect(personal.total).toBeGreaterThanOrEqual(0);
    expect(corporate).toBeGreaterThanOrEqual(0);
  });

  test("負の年収でもエラーにならない", () => {
    const { personal, corporate } = calcOfficerSocialInsurance(-1_000_000, false);
    expect(personal.total).toBeGreaterThanOrEqual(0);
    expect(corporate).toBeGreaterThanOrEqual(0);
  });

  test("標準報酬月額等級: 月額50万（年収600万）の場合", () => {
    // 月額報酬50万 → 標準報酬月額500,000円（健保・年金とも）
    const { personal } = calcOfficerSocialInsurance(6_000_000, false);
    // 健保: 500,000 × 9.98% = 49,900 → 折半で個人 24,950（端数切り上げ） → 年額299,400
    // 年金: 500,000 × 18.3% = 91,500 → 折半で個人 45,750（端数切り上げ） → 年額549,000
    expect(personal.healthInsurance).toBeGreaterThan(0);
    expect(personal.pension).toBeGreaterThan(0);
  });

  test("高額報酬でも健保は上限1,390,000で頭打ち", () => {
    const r1 = calcOfficerSocialInsurance(20_000_000, false);
    const r2 = calcOfficerSocialInsurance(30_000_000, false);
    // 健保の標準報酬月額は1,390,000円で上限
    expect(r1.personal.healthInsurance).toBe(r2.personal.healthInsurance);
  });

  test("高額報酬でも年金は上限650,000で頭打ち", () => {
    const r1 = calcOfficerSocialInsurance(10_000_000, false);
    const r2 = calcOfficerSocialInsurance(30_000_000, false);
    // 厚生年金の標準報酬月額は650,000円で上限
    expect(r1.personal.pension).toBe(r2.personal.pension);
  });

  test("介護保険ありの場合、健保料が増加する", () => {
    const withoutNursing = calcOfficerSocialInsurance(6_000_000, false);
    const withNursing = calcOfficerSocialInsurance(6_000_000, true);
    expect(withNursing.personal.healthInsurance).toBeGreaterThan(
      withoutNursing.personal.healthInsurance
    );
    // 年金は変わらない
    expect(withNursing.personal.pension).toBe(withoutNursing.personal.pension);
  });

  test("介護保険ありの場合、法人負担も増加する", () => {
    const withoutNursing = calcOfficerSocialInsurance(6_000_000, false);
    const withNursing = calcOfficerSocialInsurance(6_000_000, true);
    expect(withNursing.corporate).toBeGreaterThan(withoutNursing.corporate);
  });

  test("具体的な計算値の検証（年収600万、介護なし）", () => {
    // 月額50万 → 標準報酬月額 500,000円
    // 健保全体: floor(500,000 × 0.09980) = floor(49,900) = 49,900
    // 健保法人: floor(49,900 / 2) = 24,950
    // 健保個人: 49,900 - 24,950 = 24,950
    // 年金全体: floor(500,000 × 0.18300) = floor(91,500) = 91,500
    // 年金法人: floor(91,500 / 2) = 45,750
    // 年金個人: 91,500 - 45,750 = 45,750
    const { personal, corporate } = calcOfficerSocialInsurance(6_000_000, false);
    expect(personal.healthInsurance).toBe(24_950 * 12); // 299,400
    expect(personal.pension).toBe(45_750 * 12); // 549,000
    expect(corporate).toBe((24_950 + 45_750) * 12); // 848,400
  });
});
