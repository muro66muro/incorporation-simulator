import type { SocialInsuranceBreakdown } from "./types";
import { TAX_CONFIG } from "./taxConfig";

/**
 * 標準報酬月額等級表（簡略版）
 * 協会けんぽの等級表を主要な区切りで簡略化。
 * 月額報酬を等級に当てはめ、等級の標準報酬月額で保険料を計算する。
 *
 * 健康保険: 1等級（58,000円）〜 50等級（1,390,000円）
 * 厚生年金: 1等級（88,000円）〜 32等級（650,000円）
 */

/** 健康保険の標準報酬月額等級（報酬月額の上限, 標準報酬月額） */
const HEALTH_GRADES: { upperLimit: number; standardMonthly: number }[] = [
  { upperLimit: 63_000, standardMonthly: 58_000 },
  { upperLimit: 73_000, standardMonthly: 68_000 },
  { upperLimit: 83_000, standardMonthly: 78_000 },
  { upperLimit: 93_000, standardMonthly: 88_000 },
  { upperLimit: 101_000, standardMonthly: 98_000 },
  { upperLimit: 107_000, standardMonthly: 104_000 },
  { upperLimit: 114_000, standardMonthly: 110_000 },
  { upperLimit: 122_000, standardMonthly: 118_000 },
  { upperLimit: 130_000, standardMonthly: 126_000 },
  { upperLimit: 138_000, standardMonthly: 134_000 },
  { upperLimit: 146_000, standardMonthly: 142_000 },
  { upperLimit: 155_000, standardMonthly: 150_000 },
  { upperLimit: 165_000, standardMonthly: 160_000 },
  { upperLimit: 175_000, standardMonthly: 170_000 },
  { upperLimit: 185_000, standardMonthly: 180_000 },
  { upperLimit: 195_000, standardMonthly: 190_000 },
  { upperLimit: 210_000, standardMonthly: 200_000 },
  { upperLimit: 230_000, standardMonthly: 220_000 },
  { upperLimit: 250_000, standardMonthly: 240_000 },
  { upperLimit: 270_000, standardMonthly: 260_000 },
  { upperLimit: 290_000, standardMonthly: 280_000 },
  { upperLimit: 310_000, standardMonthly: 300_000 },
  { upperLimit: 330_000, standardMonthly: 320_000 },
  { upperLimit: 350_000, standardMonthly: 340_000 },
  { upperLimit: 370_000, standardMonthly: 360_000 },
  { upperLimit: 395_000, standardMonthly: 380_000 },
  { upperLimit: 425_000, standardMonthly: 410_000 },
  { upperLimit: 455_000, standardMonthly: 440_000 },
  { upperLimit: 485_000, standardMonthly: 470_000 },
  { upperLimit: 515_000, standardMonthly: 500_000 },
  { upperLimit: 545_000, standardMonthly: 530_000 },
  { upperLimit: 575_000, standardMonthly: 560_000 },
  { upperLimit: 605_000, standardMonthly: 590_000 },
  { upperLimit: 635_000, standardMonthly: 620_000 },
  { upperLimit: 665_000, standardMonthly: 650_000 },
  { upperLimit: 695_000, standardMonthly: 680_000 },
  { upperLimit: 730_000, standardMonthly: 710_000 },
  { upperLimit: 770_000, standardMonthly: 750_000 },
  { upperLimit: 810_000, standardMonthly: 790_000 },
  { upperLimit: 855_000, standardMonthly: 830_000 },
  { upperLimit: 905_000, standardMonthly: 880_000 },
  { upperLimit: 955_000, standardMonthly: 930_000 },
  { upperLimit: 1_005_000, standardMonthly: 980_000 },
  { upperLimit: 1_055_000, standardMonthly: 1_030_000 },
  { upperLimit: 1_115_000, standardMonthly: 1_090_000 },
  { upperLimit: 1_175_000, standardMonthly: 1_150_000 },
  { upperLimit: 1_235_000, standardMonthly: 1_210_000 },
  { upperLimit: 1_295_000, standardMonthly: 1_270_000 },
  { upperLimit: 1_355_000, standardMonthly: 1_330_000 },
  { upperLimit: Infinity, standardMonthly: 1_390_000 },
];

/** 厚生年金の標準報酬月額上限 */
const PENSION_MAX_STANDARD_MONTHLY = 650_000;

/**
 * 月額報酬から健康保険の標準報酬月額を求める
 */
function findHealthStandardMonthly(monthlyCompensation: number): number {
  for (const grade of HEALTH_GRADES) {
    if (monthlyCompensation < grade.upperLimit) {
      return grade.standardMonthly;
    }
  }
  return 1_390_000;
}

/**
 * 月額報酬から厚生年金の標準報酬月額を求める
 * 厚生年金は健保の等級表の一部（88,000〜650,000円）を使用
 */
function findPensionStandardMonthly(monthlyCompensation: number): number {
  // 最低等級: 88,000円
  if (monthlyCompensation < 93_000) return 88_000;
  // 健保等級表から650,000円まで
  for (const grade of HEALTH_GRADES) {
    if (monthlyCompensation < grade.upperLimit) {
      return Math.min(grade.standardMonthly, PENSION_MAX_STANDARD_MONTHLY);
    }
  }
  return PENSION_MAX_STANDARD_MONTHLY;
}

/**
 * 役員の社会保険料を計算（標準報酬月額等級ベース）
 *
 * - 健康保険: 協会けんぽ東京都の料率
 * - 厚生年金: 全国一律料率
 * - 雇用保険: 役員は対象外（0）
 * - 法人負担分: 個人負担分と同額（折半）
 */
export function calcOfficerSocialInsurance(
  annualCompensation: number,
  includeNursing: boolean
): { personal: SocialInsuranceBreakdown; corporate: number } {
  const monthlyCompensation = Math.max(0, annualCompensation) / 12;

  // 標準報酬月額を等級表から取得
  const healthStandard = findHealthStandardMonthly(monthlyCompensation);
  const pensionStandard = findPensionStandardMonthly(monthlyCompensation);

  // 健康保険料（全体）= 標準報酬月額 × 全体料率
  const healthRate = includeNursing
    ? TAX_CONFIG.healthInsuranceWithNursingRate
    : TAX_CONFIG.healthInsuranceRate;
  const healthTotal = Math.floor(healthStandard * healthRate);
  // 折半（端数は個人負担）
  const healthCorporate = Math.floor(healthTotal / 2);
  const healthPersonal = healthTotal - healthCorporate;

  // 厚生年金保険料（全体）= 標準報酬月額 × 全体料率
  const pensionTotal = Math.floor(pensionStandard * TAX_CONFIG.pensionRate);
  // 折半（端数は個人負担）
  const pensionCorporate = Math.floor(pensionTotal / 2);
  const pensionPersonal = pensionTotal - pensionCorporate;

  // 年額に換算
  const personalHealth = healthPersonal * 12;
  const personalPension = pensionPersonal * 12;
  const corporateMonthly = healthCorporate + pensionCorporate;

  const personal: SocialInsuranceBreakdown = {
    healthInsurance: personalHealth,
    pension: personalPension,
    employmentInsurance: 0, // 役員は雇用保険対象外
    total: personalHealth + personalPension,
  };

  return {
    personal,
    corporate: corporateMonthly * 12,
  };
}
