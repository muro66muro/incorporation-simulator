import type { IncorporationResult, SetupCostType } from "./types";
import { calcOfficerPersonalTax } from "./corporateOfficer";
import { calcOfficerSocialInsurance } from "./socialInsurance";
import { calcCorporateTax } from "./corporateTax";

/**
 * 法人化した場合のトータル計算
 *
 * フロー:
 * 1. 役員個人の税金を計算（給与所得として）
 * 2. 社会保険の法人負担分を取得
 * 3. 法人税等を計算（社保法人負担分を損金算入）
 * 4. トータルを集計
 */
export function calcIncorporation(
  revenue: number,
  expenses: number,
  officerCompensation: number,
  setupCostType: SetupCostType,
  annualRunningCost: number,
  includeNursing: boolean
): IncorporationResult {
  // 1. 役員個人の税金
  const officer = calcOfficerPersonalTax(officerCompensation, includeNursing);

  // 2. 社会保険の法人負担分
  const { corporate: socialInsuranceCorporateShare } =
    calcOfficerSocialInsurance(officerCompensation, includeNursing);

  // 3. 法人税等（社保法人負担分は損金算入）
  const corporate = calcCorporateTax(
    revenue,
    expenses,
    officerCompensation,
    socialInsuranceCorporateShare,
    setupCostType,
    annualRunningCost
  );

  // 4. トータル集計
  const totalTax = corporate.totalCorporateTax + officer.totalPersonalTax;
  const totalInsurance =
    officer.totalPersonalInsurance + socialInsuranceCorporateShare;
  const totalBurden =
    corporate.totalCorporateCost +
    officer.totalPersonalTax +
    officer.totalPersonalInsurance;

  // 内部留保 = 法人の課税所得 - 法人税等
  const retainedEarnings = Math.max(
    0,
    corporate.taxableIncome - corporate.totalCorporateTax
  );

  // 個人可処分額 = 役員の手取り
  const personalDisposable = officer.netIncome;

  // 経済価値計 = 個人可処分額 + 内部留保
  const totalEconomicValue = personalDisposable + retainedEarnings;

  return {
    revenue,
    expenses,
    officerCompensation,
    corporate,
    officer,
    totalTax,
    totalInsurance,
    totalBurden,
    retainedEarnings,
    personalDisposable,
    totalEconomicValue,
  };
}
