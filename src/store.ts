import { create } from "zustand";
import type {
  BlueReturnType,
  SetupCostType,
  SoleProprietorResult,
  IncorporationResult,
  ComparisonResult,
  OptimizationResult,
} from "./lib/types";
import { calcSoleProprietorTax } from "./lib/selfEmployed";
import { calcIncorporation } from "./lib/incorporation";
import { compareResults } from "./lib/comparison";
import { findOptimalCompensation } from "./lib/optimizer";

// === 入力のデフォルト値 ===
const DEFAULT_REVENUE = 10_000_000;
const DEFAULT_EXPENSES = 3_000_000;
const DEFAULT_BLUE_RETURN: BlueReturnType = "blue65";
const DEFAULT_BUSINESS_TAX_RATE = 0.05;
const DEFAULT_OFFICER_COMPENSATION = 6_000_000;
const DEFAULT_SETUP_COST_TYPE: SetupCostType = "none";
const DEFAULT_ANNUAL_RUNNING_COST = 0;
const DEFAULT_INCLUDE_NURSING = false;

// === 型定義 ===
interface InputState {
  revenue: number;
  expenses: number;
  blueReturnType: BlueReturnType;
  businessTaxRate: number;
  officerCompensation: number;
  setupCostType: SetupCostType;
  annualRunningCost: number;
  includeNursingInsurance: boolean;
}

interface DerivedState {
  soleProprietorResult: SoleProprietorResult;
  incorporationResult: IncorporationResult;
  comparisonResult: ComparisonResult;
  optimizationResult: OptimizationResult;
}

interface IncorporationStore extends InputState, DerivedState {
  setRevenue: (v: number) => void;
  setExpenses: (v: number) => void;
  setBlueReturnType: (v: BlueReturnType) => void;
  setBusinessTaxRate: (v: number) => void;
  setOfficerCompensation: (v: number) => void;
  setSetupCostType: (v: SetupCostType) => void;
  setAnnualRunningCost: (v: number) => void;
  setIncludeNursingInsurance: (v: boolean) => void;
  applyOptimalCompensation: () => void;
}

// === 再計算ヘルパー ===
function recalculate(state: InputState): Omit<DerivedState, "optimizationResult"> {
  const sp = calcSoleProprietorTax(
    state.revenue,
    state.expenses,
    state.blueReturnType,
    state.businessTaxRate
  );
  const inc = calcIncorporation(
    state.revenue,
    state.expenses,
    state.officerCompensation,
    state.setupCostType,
    state.annualRunningCost,
    state.includeNursingInsurance
  );
  const cmp = compareResults(sp, inc);
  return {
    soleProprietorResult: sp,
    incorporationResult: inc,
    comparisonResult: cmp,
  };
}

function recalculateOptimization(state: InputState): OptimizationResult {
  return findOptimalCompensation(
    state.revenue,
    state.expenses,
    state.blueReturnType,
    state.businessTaxRate,
    state.setupCostType,
    state.annualRunningCost,
    state.includeNursingInsurance
  );
}

function recalculateAll(state: InputState): DerivedState {
  const { soleProprietorResult, incorporationResult, comparisonResult } =
    recalculate(state);
  const optimizationResult = recalculateOptimization(state);
  return {
    soleProprietorResult,
    incorporationResult,
    comparisonResult,
    optimizationResult,
  };
}

// === 初期状態 ===
const initialInput: InputState = {
  revenue: DEFAULT_REVENUE,
  expenses: DEFAULT_EXPENSES,
  blueReturnType: DEFAULT_BLUE_RETURN,
  businessTaxRate: DEFAULT_BUSINESS_TAX_RATE,
  officerCompensation: DEFAULT_OFFICER_COMPENSATION,
  setupCostType: DEFAULT_SETUP_COST_TYPE,
  annualRunningCost: DEFAULT_ANNUAL_RUNNING_COST,
  includeNursingInsurance: DEFAULT_INCLUDE_NURSING,
};

const initialDerived = recalculateAll(initialInput);

// === ストア ===
export const useStore = create<IncorporationStore>((set) => ({
  ...initialInput,
  ...initialDerived,

  setRevenue: (v) =>
    set((state) => {
      const next = { ...state, revenue: v };
      return { revenue: v, ...recalculateAll(next) };
    }),

  setExpenses: (v) =>
    set((state) => {
      const next = { ...state, expenses: v };
      return { expenses: v, ...recalculateAll(next) };
    }),

  setBlueReturnType: (v) =>
    set((state) => {
      const next = { ...state, blueReturnType: v };
      return { blueReturnType: v, ...recalculateAll(next) };
    }),

  setBusinessTaxRate: (v) =>
    set((state) => {
      const next = { ...state, businessTaxRate: v };
      return { businessTaxRate: v, ...recalculateAll(next) };
    }),

  // 報酬変更は比較結果のみ再計算（最適化グラフは変わらない）
  setOfficerCompensation: (v) =>
    set((state) => {
      const next = { ...state, officerCompensation: v };
      return { officerCompensation: v, ...recalculate(next) };
    }),

  setSetupCostType: (v) =>
    set((state) => {
      const next = { ...state, setupCostType: v };
      return { setupCostType: v, ...recalculateAll(next) };
    }),

  setAnnualRunningCost: (v) =>
    set((state) => {
      const next = { ...state, annualRunningCost: v };
      return { annualRunningCost: v, ...recalculateAll(next) };
    }),

  setIncludeNursingInsurance: (v) =>
    set((state) => {
      const next = { ...state, includeNursingInsurance: v };
      return { includeNursingInsurance: v, ...recalculateAll(next) };
    }),

  applyOptimalCompensation: () =>
    set((state) => {
      const optComp = state.optimizationResult.optimalCompensation;
      const next = { ...state, officerCompensation: optComp };
      return { officerCompensation: optComp, ...recalculate(next) };
    }),
}));
