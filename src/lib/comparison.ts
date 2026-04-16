import type {
  SoleProprietorResult,
  IncorporationResult,
  ComparisonResult,
} from "./types";

/**
 * 個人事業主 vs 法人化の比較結果を生成
 *
 * 3軸で比較:
 * - totalBurdenDiff: 税社保負担の差（負=法人化有利）
 * - personalDisposableDiff: 個人可処分額の差（正=法人化有利）
 * - totalEconomicDiff: 経済価値の差（内部留保込み、正=法人化有利）
 */
export function compareResults(
  soleProprietor: SoleProprietorResult,
  incorporation: IncorporationResult
): ComparisonResult {
  // 税社保負担差: 法人のトータル負担 - 個人事業主のトータル負担
  // 負の値 = 法人化が有利（負担が少ない）
  const totalBurdenDiff =
    incorporation.totalBurden - soleProprietor.totalBurden;

  // 個人可処分額差: 法人の個人可処分額 - 個人事業主の手取り
  // 正の値 = 法人化が有利（手元に残る現金が多い）
  const personalDisposableDiff =
    incorporation.personalDisposable - soleProprietor.netIncome;

  // 経済価値差: 法人の経済価値計 - 個人事業主の手取り
  // 正の値 = 法人化が有利（内部留保を含む総価値が大きい）
  const totalEconomicDiff =
    incorporation.totalEconomicValue - soleProprietor.netIncome;

  return {
    soleProprietor,
    incorporation,
    totalBurdenDiff,
    personalDisposableDiff,
    totalEconomicDiff,
  };
}
