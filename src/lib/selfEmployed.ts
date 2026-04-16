import type { SoleProprietorResult, BlueReturnType } from "./types";
import { calcBasicDeduction } from "./deductions";
import { calcSelfEmployedInsurance } from "./selfEmployedInsurance";
import {
  calcIncomeTax,
  calcResidentTax,
  FIXED_TAX_CREDIT_INCOME,
  FIXED_TAX_CREDIT_RESIDENT,
} from "./incomeTax";

/** 青色申告特別控除の上限額 */
const BLUE_RETURN_AMOUNTS: Record<BlueReturnType, number> = {
  blue65: 650_000,
  blue55: 550_000,
  blue10: 100_000,
};

/** 事業主控除（個人事業税） */
const BUSINESS_TAX_EXEMPTION = 2_900_000;

function calcBlueReturnDeduction(
  blueReturnType: BlueReturnType,
  incomeBeforeBlue: number
): number {
  const maxDeduction = BLUE_RETURN_AMOUNTS[blueReturnType];
  return Math.min(maxDeduction, Math.max(0, incomeBeforeBlue));
}

/**
 * 個人事業税
 * 課税ベースは所得税と異なり、青色控除・社保・基礎控除は差し引かない。
 * 売上 - 経費 - 事業主控除(290万) で算出。
 */
function calcBusinessTax(
  incomeBeforeBlue: number,
  rate: number
): number {
  if (rate <= 0) return 0;
  const taxableBase = Math.max(0, incomeBeforeBlue - BUSINESS_TAX_EXEMPTION);
  return Math.floor(taxableBase * rate);
}

export function calcSoleProprietorTax(
  revenue: number,
  expenses: number,
  blueReturnType: BlueReturnType,
  businessTaxRate: number
): SoleProprietorResult {
  const safeRevenue = Math.max(0, revenue);
  const safeExpenses = Math.max(0, expenses);

  // 事業所得（青色控除前）= 売上 - 経費
  const incomeBeforeBlue = safeRevenue - safeExpenses;

  // 青色申告特別控除
  const blueReturnDeduction = calcBlueReturnDeduction(
    blueReturnType,
    incomeBeforeBlue
  );

  // 事業所得 = 売上 - 経費 - 青色控除
  const businessIncome = Math.max(0, incomeBeforeBlue - blueReturnDeduction);

  // 社会保険（国保+国民年金）
  const socialInsurance = calcSelfEmployedInsurance(businessIncome);

  // 基礎控除
  const basicDeduction = calcBasicDeduction(businessIncome);

  // 【所得税ベース】事業所得 - 社保 - 基礎控除
  const taxableIncome = Math.max(
    0,
    businessIncome - socialInsurance.total - basicDeduction
  );

  // 所得税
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

  // 【事業税ベース】売上 - 経費 - 事業主控除(290万)
  const businessTax = calcBusinessTax(incomeBeforeBlue, businessTaxRate);

  const totalTax = incomeTax + residentTax + businessTax;
  const totalInsurance = socialInsurance.total;
  const totalBurden = totalTax + totalInsurance;
  const netIncome = safeRevenue - safeExpenses - totalBurden;

  return {
    revenue: safeRevenue,
    expenses: safeExpenses,
    incomeBeforeBlue,
    blueReturnDeduction,
    businessIncome,
    socialInsurance,
    basicDeduction,
    taxableIncome,
    incomeTax,
    residentTax,
    businessTax,
    totalTax,
    totalInsurance,
    totalBurden,
    netIncome,
  };
}
