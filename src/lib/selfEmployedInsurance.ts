import type { SocialInsuranceBreakdown } from "./types";

/** 国民健康保険（簡易的な全国概算） */
const NHI_INCOME_RATE = 0.10; // 所得割率（医療分+後期高齢者支援金分の合計概算）
const NHI_BASE_DEDUCTION = 430_000; // 基礎控除
const NHI_PER_CAPITA = 50_000; // 均等割（医療分+支援金分の合計概算）
const NHI_MAX_ANNUAL = 890_000; // 年間上限（医療65万+支援金24万、40歳未満・介護分なし）

/** 国民年金（令和6年度） */
const NATIONAL_PENSION_MONTHLY = 16_980;
const NATIONAL_PENSION_ANNUAL = NATIONAL_PENSION_MONTHLY * 12; // 203,760

function calcNationalHealthInsurance(businessIncome: number): number {
  // 所得が0以下でも均等割は発生する
  const incomeBase = Math.max(0, businessIncome - NHI_BASE_DEDUCTION);
  const calculated = Math.floor(incomeBase * NHI_INCOME_RATE) + NHI_PER_CAPITA;
  return Math.min(calculated, NHI_MAX_ANNUAL);
}

export function calcSelfEmployedInsurance(
  businessIncome: number
): SocialInsuranceBreakdown {
  const healthInsurance = calcNationalHealthInsurance(businessIncome);
  const pension = NATIONAL_PENSION_ANNUAL;
  const employmentInsurance = 0;

  return {
    healthInsurance,
    pension,
    employmentInsurance,
    total: healthInsurance + pension,
  };
}
