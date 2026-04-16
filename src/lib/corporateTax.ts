import type { CorporateTaxResult, SetupCostType } from "./types";
import { TAX_CONFIG } from "./taxConfig";

/**
 * 超過累進税額を計算する汎用関数
 * 各区間の上限までの部分に対応する税率を適用する。
 */
function calcProgressiveTax(
  income: number,
  brackets: readonly { limit: number; rate: number }[]
): number {
  if (income <= 0) return 0;
  let remaining = income;
  let tax = 0;
  let prevLimit = 0;

  for (const bracket of brackets) {
    const taxableInBracket = Math.min(remaining, bracket.limit - prevLimit);
    if (taxableInBracket <= 0) break;
    tax += taxableInBracket * bracket.rate;
    remaining -= taxableInBracket;
    prevLimit = bracket.limit;
  }

  return Math.floor(tax);
}

/**
 * 法人税等を計算する
 *
 * 課税所得 = 売上 - 経費 - 役員報酬 - 社保法人負担分 - 維持コスト
 *
 * 税目:
 * - 法人税（国税）: 超過累進 800万以下15%, 超23.2%
 * - 地方法人税（国税）: 法人税額 × 10.3%
 * - 法人住民税（地方税）: 法人税割(法人税額 × 7.0%) + 均等割(7万円)
 * - 法人事業税（地方税）: 超過累進 400万以下3.5%, 400-800万5.3%, 800万超7.0%
 * - 特別法人事業税（国税）: 基準法人所得割額（標準税率ベース） × 37%
 */
export function calcCorporateTax(
  revenue: number,
  expenses: number,
  officerCompensation: number,
  socialInsuranceCorporateShare: number,
  setupCostType: SetupCostType,
  annualRunningCost: number
): CorporateTaxResult {
  const setupCost = TAX_CONFIG.setupCostPresets[setupCostType];
  const safeRunningCost = Math.max(0, annualRunningCost);

  // 法人の課税所得
  const taxableIncome = Math.max(
    0,
    revenue - expenses - officerCompensation - socialInsuranceCorporateShare - safeRunningCost
  );

  // 法人税（超過累進）
  const corporateIncomeTax = calcProgressiveTax(
    taxableIncome,
    TAX_CONFIG.corporateIncomeTax
  );

  // 地方法人税 = 法人税額 × 10.3%
  const localCorporateTax = Math.floor(
    corporateIncomeTax * TAX_CONFIG.localCorporateTaxRate
  );

  // 法人住民税（法人税割）= 法人税額 × 7.0%
  const corporateResidentTaxIncome = Math.floor(
    corporateIncomeTax * TAX_CONFIG.inhabitantTaxRate
  );

  // 法人住民税（均等割）= 赤字でも発生
  const corporateResidentTaxPerCapita = TAX_CONFIG.perCapitaLevy;

  const corporateResidentTax =
    corporateResidentTaxIncome + corporateResidentTaxPerCapita;

  // 法人事業税（超過累進、標準税率）
  const corporateBusinessTax = calcProgressiveTax(
    taxableIncome,
    TAX_CONFIG.corporateBusinessTax
  );

  // 基準法人所得割額 = 法人事業税額（標準税率ベース）
  // 本シミュレーターでは標準税率のみ使用するため、法人事業税額がそのまま基準額
  const standardBusinessTaxBase = corporateBusinessTax;

  // 特別法人事業税 = 基準法人所得割額 × 37%
  const specialCorporateBusinessTax = Math.floor(
    standardBusinessTaxBase * TAX_CONFIG.specialCorporateBusinessTaxRate
  );

  // 法人税等合計
  const totalCorporateTax =
    corporateIncomeTax +
    localCorporateTax +
    corporateResidentTax +
    corporateBusinessTax +
    specialCorporateBusinessTax;

  // 法人の総コスト
  const totalCorporateCost =
    totalCorporateTax +
    socialInsuranceCorporateShare +
    setupCost +
    safeRunningCost;

  return {
    taxableIncome,
    corporateIncomeTax,
    localCorporateTax,
    corporateResidentTaxIncome,
    corporateResidentTaxPerCapita,
    corporateResidentTax,
    corporateBusinessTax,
    standardBusinessTaxBase,
    specialCorporateBusinessTax,
    totalCorporateTax,
    socialInsuranceCorporateShare,
    setupCost,
    annualRunningCost: safeRunningCost,
    totalCorporateCost,
  };
}
