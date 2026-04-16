import type { OfficerPersonalTaxResult } from "./types";
import { calcEmploymentDeduction, calcBasicDeduction } from "./deductions";
import { calcOfficerSocialInsurance } from "./socialInsurance";
import {
  calcIncomeTax,
  calcResidentTax,
  FIXED_TAX_CREDIT_INCOME,
  FIXED_TAX_CREDIT_RESIDENT,
} from "./incomeTax";

/**
 * 役員報酬に対する個人の税金を計算する
 *
 * 役員報酬は「給与所得」として扱われるため：
 * - 給与所得控除が適用できる（個人事業主にはないメリット）
 * - 社会保険は協会けんぽ+厚生年金（雇用保険は役員対象外）
 */
export function calcOfficerPersonalTax(
  compensation: number,
  includeNursing: boolean
): OfficerPersonalTaxResult {
  const safeCompensation = Math.max(0, compensation);

  // 給与所得控除
  const employmentDeduction = calcEmploymentDeduction(safeCompensation);

  // 給与所得 = 役員報酬 - 給与所得控除
  const employmentIncome = Math.max(0, safeCompensation - employmentDeduction);

  // 社会保険（協会けんぽ+厚生年金、雇用保険なし）
  const { personal: socialInsurance } = calcOfficerSocialInsurance(
    safeCompensation,
    includeNursing
  );

  // 基礎控除
  const basicDeduction = calcBasicDeduction(employmentIncome);

  // 課税所得 = 給与所得 - 社保 - 基礎控除
  const taxableIncome = Math.max(
    0,
    employmentIncome - socialInsurance.total - basicDeduction
  );

  // 所得税 + 復興特別所得税
  const baseIncomeTax = calcIncomeTax(taxableIncome);
  const reconstructionTax = Math.floor(baseIncomeTax * 0.021);
  const incomeTaxBeforeCredit = baseIncomeTax + reconstructionTax;
  const taxCredit = Math.min(incomeTaxBeforeCredit, FIXED_TAX_CREDIT_INCOME);
  const incomeTax = incomeTaxBeforeCredit - taxCredit;

  // 住民税（定額減税1万円を控除）
  const residentTaxBeforeCredit = calcResidentTax(taxableIncome);
  const residentTaxCredit = Math.min(
    residentTaxBeforeCredit,
    FIXED_TAX_CREDIT_RESIDENT
  );
  const residentTax = residentTaxBeforeCredit - residentTaxCredit;

  const totalPersonalTax = incomeTax + residentTax;
  const totalPersonalInsurance = socialInsurance.total;
  const netIncome = safeCompensation - totalPersonalTax - totalPersonalInsurance;

  return {
    compensation: safeCompensation,
    employmentDeduction,
    employmentIncome,
    basicDeduction,
    socialInsurance,
    taxableIncome,
    incomeTax,
    residentTax,
    totalPersonalTax,
    totalPersonalInsurance,
    netIncome,
  };
}
