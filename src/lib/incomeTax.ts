/** 所得税の累進税率（7段階） */
const TAX_BRACKETS: { limit: number; rate: number; deduction: number }[] = [
  { limit: 1_950_000, rate: 0.05, deduction: 0 },
  { limit: 3_300_000, rate: 0.1, deduction: 97_500 },
  { limit: 6_950_000, rate: 0.2, deduction: 427_500 },
  { limit: 9_000_000, rate: 0.23, deduction: 636_000 },
  { limit: 18_000_000, rate: 0.33, deduction: 1_536_000 },
  { limit: 40_000_000, rate: 0.4, deduction: 2_796_000 },
  { limit: Infinity, rate: 0.45, deduction: 4_796_000 },
];

/** 令和6年度 定額減税（本人分のみ） */
export const FIXED_TAX_CREDIT_INCOME = 30_000;
export const FIXED_TAX_CREDIT_RESIDENT = 10_000;

export function calcIncomeTax(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  // NTA規定: 課税所得は1,000円未満切り捨て
  const taxableBase = Math.floor(taxableIncome / 1_000) * 1_000;
  for (const bracket of TAX_BRACKETS) {
    if (taxableBase <= bracket.limit) {
      return Math.floor(taxableBase * bracket.rate - bracket.deduction);
    }
  }
  return 0;
}

/** 住民税の概算（所得割10% + 均等割5,000円） */
export function calcResidentTax(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  // 住民税の課税所得は所得税と若干異なるが、簡易計算として同一とする
  const incomeRate = Math.floor(taxableIncome * 0.1);
  const perCapita = 5_000;
  return incomeRate + perCapita;
}

/** 消費税推定 */
export function estimateConsumptionTax(netAfterDirectTax: number): number {
  if (netAfterDirectTax <= 0) return 0;
  const consumptionRatio = 0.84;
  const foodRatio = 0.25;
  const consumption = netAfterDirectTax * consumptionRatio;
  const foodTax = consumption * foodRatio * 0.08;
  const otherTax = consumption * (1 - foodRatio) * 0.1;
  return Math.floor(foodTax + otherTax);
}
