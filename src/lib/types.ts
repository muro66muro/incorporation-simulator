// ========================================
// 共通型
// ========================================
export type BlueReturnType = "blue65" | "blue55" | "blue10";

export interface SocialInsuranceBreakdown {
  healthInsurance: number;
  pension: number;
  employmentInsurance: number;
  total: number;
}

// ========================================
// 入力型
// ========================================
export type SetupCostType = "electronic" | "paper" | "professional" | "none";

export interface SimulationInputs {
  /** 年間売上 */
  revenue: number;
  /** 経費（役員報酬を含まない事業経費） */
  expenses: number;
  /** 青色申告区分（個人事業主側） */
  blueReturnType: BlueReturnType;
  /** 個人事業税率 */
  businessTaxRate: number;
  /** 役員報酬額（法人側パラメータ） */
  officerCompensation: number;
  /** 法人設立コスト種別 */
  setupCostType: SetupCostType;
  /** 年間維持コスト（税理士費等） */
  annualRunningCost: number;
  /** 介護保険を含めるか（40-64歳） */
  includeNursingInsurance: boolean;
}

// ========================================
// 個人事業主側の計算結果
// ========================================
export interface SoleProprietorResult {
  revenue: number;
  expenses: number;
  /** 事業所得（青色控除前）= 売上 - 経費 */
  incomeBeforeBlue: number;
  blueReturnDeduction: number;
  /** 事業所得 = 売上 - 経費 - 青色控除 */
  businessIncome: number;
  socialInsurance: SocialInsuranceBreakdown;
  basicDeduction: number;
  taxableIncome: number;
  incomeTax: number;
  residentTax: number;
  /** 個人事業税 */
  businessTax: number;
  /** 税金合計（所得税+住民税+事業税） */
  totalTax: number;
  /** 社会保険料合計（国保+国民年金） */
  totalInsurance: number;
  /** トータル負担（税金+社会保険料） */
  totalBurden: number;
  /** 手取り = 売上 - 経費 - トータル負担 */
  netIncome: number;
}

// ========================================
// 法人側の計算結果
// ========================================

/** 法人本体の税金 */
export interface CorporateTaxResult {
  /** 法人の課税所得 = 売上 - 経費 - 役員報酬 - 社保法人負担 - 維持費 */
  taxableIncome: number;
  /** 法人税 */
  corporateIncomeTax: number;
  /** 地方法人税 = 法人税額 × 10.3% */
  localCorporateTax: number;
  /** 法人住民税（法人税割） */
  corporateResidentTaxIncome: number;
  /** 法人住民税（均等割）最低7万円 */
  corporateResidentTaxPerCapita: number;
  /** 法人住民税合計 */
  corporateResidentTax: number;
  /** 法人事業税（所得割3段階） */
  corporateBusinessTax: number;
  /** 基準法人所得割額（標準税率ベース、特別法人事業税の課税標準） */
  standardBusinessTaxBase: number;
  /** 特別法人事業税 = 基準法人所得割額 × 37% */
  specialCorporateBusinessTax: number;
  /** 法人税等合計 */
  totalCorporateTax: number;
  /** 社会保険の法人負担分 */
  socialInsuranceCorporateShare: number;
  /** 法人設立コスト */
  setupCost: number;
  /** 年間維持コスト */
  annualRunningCost: number;
  /** 法人の総コスト = 法人税等 + 社保法人負担 + 設立コスト + 維持コスト */
  totalCorporateCost: number;
}

/** 役員（個人）の税金 */
export interface OfficerPersonalTaxResult {
  /** 役員報酬（額面） */
  compensation: number;
  /** 給与所得控除 */
  employmentDeduction: number;
  /** 給与所得 */
  employmentIncome: number;
  basicDeduction: number;
  socialInsurance: SocialInsuranceBreakdown;
  taxableIncome: number;
  incomeTax: number;
  residentTax: number;
  /** 個人の税金合計 */
  totalPersonalTax: number;
  /** 個人の社会保険料合計 */
  totalPersonalInsurance: number;
  /** 個人の手取り = 役員報酬 - 個人税金 - 個人社保 */
  netIncome: number;
}

/** 法人化した場合のトータル結果 */
export interface IncorporationResult {
  revenue: number;
  expenses: number;
  officerCompensation: number;
  corporate: CorporateTaxResult;
  officer: OfficerPersonalTaxResult;
  /** トータル税負担 = 法人税等 + 個人税金 */
  totalTax: number;
  /** トータル社保 = 個人社保 + 法人社保負担 */
  totalInsurance: number;
  /** トータル負担 = 法人総コスト + 個人税金 + 個人社保 */
  totalBurden: number;
  /** 法人に残る利益（内部留保）= 法人課税所得 - 法人税等 */
  retainedEarnings: number;
  /** 個人可処分額 = 役員手取り */
  personalDisposable: number;
  /** 経済価値計 = 個人可処分額 + 内部留保 */
  totalEconomicValue: number;
}

// ========================================
// 比較結果
// ========================================
export interface ComparisonResult {
  soleProprietor: SoleProprietorResult;
  incorporation: IncorporationResult;
  /** 税社保負担の差（負=法人化有利） */
  totalBurdenDiff: number;
  /** 個人可処分額の差（正=法人化有利） */
  personalDisposableDiff: number;
  /** 経済価値の差（内部留保込み、正=法人化有利） */
  totalEconomicDiff: number;
}

// ========================================
// 最適化結果
// ========================================
export interface OptimizationPoint {
  officerCompensation: number;
  totalBurden: number;
  personalDisposable: number;
  totalEconomicValue: number;
}

export interface OptimizationResult {
  /** 最適な役員報酬額（トータル負担最小） */
  optimalCompensation: number;
  /** 最適時のトータル負担 */
  optimalTotalBurden: number;
  /** 最適時の個人可処分額 */
  optimalPersonalDisposable: number;
  /** グラフ描画用のデータポイント */
  dataPoints: OptimizationPoint[];
  /** 個人事業主のトータル負担（比較用ライン） */
  soleProprietorBurden: number;
  /** 損益分岐点の売上額（法人化有利になる売上、-1 = 分岐点なし） */
  breakevenRevenue: number;
}
