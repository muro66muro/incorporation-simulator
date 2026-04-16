import type {
  BlueReturnType,
  SetupCostType,
  OptimizationPoint,
  OptimizationResult,
} from "./types";
import { calcIncorporation } from "./incorporation";
import { calcSoleProprietorTax } from "./selfEmployed";

const COARSE_STEP = 100_000; // 粗探索: 10万円刻み
const FINE_STEP = 10_000; // 精密探索: 1万円刻み
const BREAKEVEN_COARSE_STEP = 1_000_000; // 損益分岐点粗探索: 100万円刻み
const BREAKEVEN_FINE_STEP = 100_000; // 損益分岐点精密探索: 10万円刻み
const MAX_REVENUE_FOR_BREAKEVEN = 50_000_000; // 損益分岐点探索上限: 5000万円

/**
 * 最適な役員報酬額を二段階探索で求める
 *
 * 1. 粗探索: 0円〜(売上-経費)を10万円刻みで走査
 * 2. 精密探索: 最小負担ポイントの前後±10万円を1万円刻みで再走査
 */
export function findOptimalCompensation(
  revenue: number,
  expenses: number,
  blueReturnType: BlueReturnType,
  businessTaxRate: number,
  setupCostType: SetupCostType,
  annualRunningCost: number,
  includeNursing: boolean
): OptimizationResult {
  const maxCompensation = Math.max(0, revenue - expenses);

  // 個人事業主のトータル負担（比較用ライン）
  const sp = calcSoleProprietorTax(
    revenue,
    expenses,
    blueReturnType,
    businessTaxRate
  );

  if (maxCompensation === 0) {
    return {
      optimalCompensation: 0,
      optimalTotalBurden: calcIncorporation(
        revenue, expenses, 0, setupCostType, annualRunningCost, includeNursing
      ).totalBurden,
      optimalPersonalDisposable: 0,
      dataPoints: [],
      soleProprietorBurden: sp.totalBurden,
      breakevenRevenue: -1,
    };
  }

  // === 粗探索（10万円刻み） ===
  const coarsePoints: OptimizationPoint[] = [];
  let coarseBestIdx = 0;
  let coarseBestBurden = Infinity;

  for (let comp = 0; comp <= maxCompensation; comp += COARSE_STEP) {
    const inc = calcIncorporation(
      revenue, expenses, comp, setupCostType, annualRunningCost, includeNursing
    );
    const point: OptimizationPoint = {
      officerCompensation: comp,
      totalBurden: inc.totalBurden,
      personalDisposable: inc.personalDisposable,
      totalEconomicValue: inc.totalEconomicValue,
    };
    coarsePoints.push(point);
    if (inc.totalBurden < coarseBestBurden) {
      coarseBestBurden = inc.totalBurden;
      coarseBestIdx = coarsePoints.length - 1;
    }
  }

  // 最終ポイント（maxCompensationがステップの倍数でない場合）
  if (maxCompensation % COARSE_STEP !== 0) {
    const inc = calcIncorporation(
      revenue, expenses, maxCompensation, setupCostType, annualRunningCost, includeNursing
    );
    const point: OptimizationPoint = {
      officerCompensation: maxCompensation,
      totalBurden: inc.totalBurden,
      personalDisposable: inc.personalDisposable,
      totalEconomicValue: inc.totalEconomicValue,
    };
    coarsePoints.push(point);
    if (inc.totalBurden < coarseBestBurden) {
      coarseBestBurden = inc.totalBurden;
      coarseBestIdx = coarsePoints.length - 1;
    }
  }

  // === 精密探索（1万円刻み、最良点の前後±10万円） ===
  const bestCoarseComp = coarsePoints[coarseBestIdx].officerCompensation;
  const fineStart = Math.max(0, bestCoarseComp - COARSE_STEP);
  const fineEnd = Math.min(maxCompensation, bestCoarseComp + COARSE_STEP);

  let optimalCompensation = bestCoarseComp;
  let optimalTotalBurden = coarseBestBurden;
  let optimalPersonalDisposable = coarsePoints[coarseBestIdx].personalDisposable;

  for (let comp = fineStart; comp <= fineEnd; comp += FINE_STEP) {
    const inc = calcIncorporation(
      revenue, expenses, comp, setupCostType, annualRunningCost, includeNursing
    );
    if (inc.totalBurden < optimalTotalBurden) {
      optimalTotalBurden = inc.totalBurden;
      optimalCompensation = comp;
      optimalPersonalDisposable = inc.personalDisposable;
    }
  }

  // === 損益分岐点探索 ===
  const breakevenRevenue = findBreakevenRevenue(
    expenses,
    blueReturnType,
    businessTaxRate,
    setupCostType,
    annualRunningCost,
    includeNursing
  );

  return {
    optimalCompensation,
    optimalTotalBurden,
    optimalPersonalDisposable,
    dataPoints: coarsePoints,
    soleProprietorBurden: sp.totalBurden,
    breakevenRevenue,
  };
}

/**
 * 損益分岐点の売上額を二段階探索で求める
 *
 * 「最適役員報酬での法人化トータル負担 < 個人事業主トータル負担」
 * となる最低売上を探索する。
 *
 * @returns 損益分岐点の売上額。見つからなければ -1。
 */
function findBreakevenRevenue(
  expenses: number,
  blueReturnType: BlueReturnType,
  businessTaxRate: number,
  setupCostType: SetupCostType,
  annualRunningCost: number,
  includeNursing: boolean
): number {
  let prevDiff = Infinity;
  let crossoverStart = -1;

  // 粗探索: 100万円刻み
  for (
    let rev = expenses;
    rev <= MAX_REVENUE_FOR_BREAKEVEN;
    rev += BREAKEVEN_COARSE_STEP
  ) {
    const diff = calcBurdenDiff(
      rev, expenses, blueReturnType, businessTaxRate,
      setupCostType, annualRunningCost, includeNursing
    );
    if (prevDiff > 0 && diff <= 0) {
      crossoverStart = rev - BREAKEVEN_COARSE_STEP;
      break;
    }
    prevDiff = diff;
  }

  if (crossoverStart < 0) return -1;

  // 精密探索: 10万円刻み
  for (
    let rev = crossoverStart;
    rev <= crossoverStart + BREAKEVEN_COARSE_STEP;
    rev += BREAKEVEN_FINE_STEP
  ) {
    const diff = calcBurdenDiff(
      rev, expenses, blueReturnType, businessTaxRate,
      setupCostType, annualRunningCost, includeNursing
    );
    if (diff <= 0) return rev;
  }

  return crossoverStart + BREAKEVEN_COARSE_STEP;
}

/**
 * ある売上額での法人化トータル負担 - 個人事業主トータル負担 を計算
 * 法人化側は最適役員報酬（簡易探索）を使う
 */
function calcBurdenDiff(
  revenue: number,
  expenses: number,
  blueReturnType: BlueReturnType,
  businessTaxRate: number,
  setupCostType: SetupCostType,
  annualRunningCost: number,
  includeNursing: boolean
): number {
  const sp = calcSoleProprietorTax(revenue, expenses, blueReturnType, businessTaxRate);
  const maxComp = Math.max(0, revenue - expenses);

  // 簡易最適化: 粗い刻みで最小負担を探す
  let bestBurden = Infinity;
  const step = Math.max(COARSE_STEP, Math.floor(maxComp / 30));
  for (let comp = 0; comp <= maxComp; comp += step) {
    const inc = calcIncorporation(
      revenue, expenses, comp, setupCostType, annualRunningCost, includeNursing
    );
    if (inc.totalBurden < bestBurden) {
      bestBurden = inc.totalBurden;
    }
  }
  // 最終ポイント
  if (maxComp > 0) {
    const inc = calcIncorporation(
      revenue, expenses, maxComp, setupCostType, annualRunningCost, includeNursing
    );
    if (inc.totalBurden < bestBurden) {
      bestBurden = inc.totalBurden;
    }
  }

  return bestBurden - sp.totalBurden;
}
