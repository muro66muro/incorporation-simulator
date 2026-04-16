import { useStore } from "../store";
import { formatYen } from "../lib/format";
import { NumericInput } from "./shared/NumericInput";
import { SectionCard } from "./shared/SectionCard";
import type { BlueReturnType, SetupCostType } from "../lib/types";

const MAX = 50_000_000;
const STEP = 100_000;

const BUSINESS_TAX_OPTIONS = [
  { value: 0.05, label: "第1種（5%）", desc: "物品販売・飲食・コンサル等" },
  { value: 0.04, label: "第2種（4%）", desc: "畜産業・水産業・薪炭製造業" },
  { value: 0.03, label: "第3種（3%）", desc: "あんま・はり・柔道整復等" },
  { value: 0, label: "非課税（0%）", desc: "文筆業・漫画家など" },
];

const BLUE_RETURN_OPTIONS: { value: BlueReturnType; label: string }[] = [
  { value: "blue65", label: "e-Tax / 電子帳簿保存（65万円控除）" },
  { value: "blue55", label: "紙提出・複式簿記（55万円控除）" },
  { value: "blue10", label: "簡易簿記（10万円控除）" },
];

const SETUP_COST_OPTIONS: { value: SetupCostType; label: string }[] = [
  { value: "electronic", label: "電子定款（20.2万円）" },
  { value: "paper", label: "紙定款（24.2万円）" },
  { value: "professional", label: "専門家依頼（35万円）" },
  { value: "none", label: "含めない" },
];

export function InputPanel() {
  const revenue = useStore((s) => s.revenue);
  const expenses = useStore((s) => s.expenses);
  const blueReturnType = useStore((s) => s.blueReturnType);
  const businessTaxRate = useStore((s) => s.businessTaxRate);
  const officerCompensation = useStore((s) => s.officerCompensation);
  const setupCostType = useStore((s) => s.setupCostType);
  const annualRunningCost = useStore((s) => s.annualRunningCost);
  const includeNursingInsurance = useStore((s) => s.includeNursingInsurance);
  const optimizationResult = useStore((s) => s.optimizationResult);

  const setRevenue = useStore((s) => s.setRevenue);
  const setExpenses = useStore((s) => s.setExpenses);
  const setBlueReturnType = useStore((s) => s.setBlueReturnType);
  const setBusinessTaxRate = useStore((s) => s.setBusinessTaxRate);
  const setOfficerCompensation = useStore((s) => s.setOfficerCompensation);
  const setSetupCostType = useStore((s) => s.setSetupCostType);
  const setAnnualRunningCost = useStore((s) => s.setAnnualRunningCost);
  const setIncludeNursingInsurance = useStore((s) => s.setIncludeNursingInsurance);
  const applyOptimalCompensation = useStore((s) => s.applyOptimalCompensation);

  const maxCompensation = Math.max(0, revenue - expenses);

  return (
    <SectionCard>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">入力</h2>
      <div className="space-y-4">
        {/* 売上 */}
        <NumericInput
          label="売上（年間）"
          value={revenue}
          min={0}
          max={MAX}
          step={STEP}
          onChange={setRevenue}
        />

        {/* 経費 */}
        <NumericInput
          label="経費（年間・役員報酬を除く）"
          value={expenses}
          min={0}
          max={MAX}
          step={STEP}
          onChange={setExpenses}
        />

        {/* 個人事業主設定 */}
        <div className="border-t border-gray-100 pt-4 space-y-3">
          <p className="text-xs text-gray-400">個人事業主の設定</p>

          {/* 青色申告区分 */}
          <fieldset>
            <legend className="text-sm text-gray-600 mb-1">青色申告区分</legend>
            <div className="space-y-1">
              {BLUE_RETURN_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="blueReturnType"
                    value={opt.value}
                    checked={blueReturnType === opt.value}
                    onChange={() => setBlueReturnType(opt.value)}
                    className="accent-blue-600"
                  />
                  <span className="text-sm text-gray-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* 事業税率 */}
          <div>
            <label
              htmlFor="business-tax-rate"
              className="text-sm text-gray-600 block mb-1"
            >
              個人事業税の業種区分
            </label>
            <select
              id="business-tax-rate"
              value={businessTaxRate}
              onChange={(e) => setBusinessTaxRate(Number(e.target.value))}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {BUSINESS_TAX_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} — {opt.desc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 法人設定 */}
        <div className="border-t border-gray-100 pt-4 space-y-3">
          <p className="text-xs text-gray-400">法人の設定</p>

          {/* 役員報酬 */}
          <div>
            <NumericInput
              label="役員報酬（年額）"
              value={officerCompensation}
              min={0}
              max={Math.max(0, MAX)}
              step={STEP}
              onChange={(v) =>
                setOfficerCompensation(Math.min(v, maxCompensation))
              }
            />
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={applyOptimalCompensation}
                className="px-3 py-1.5 text-xs bg-blue-50 text-blue-700 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
              >
                最適化（{formatYen(optimizationResult.optimalCompensation)}）
              </button>
              {officerCompensation > maxCompensation && (
                <span className="text-xs text-amber-600">
                  役員報酬が利益を超えています
                </span>
              )}
            </div>
          </div>

          {/* 設立コスト */}
          <fieldset>
            <legend className="text-sm text-gray-600 mb-1">
              法人設立コスト（初年度）
            </legend>
            <div className="flex flex-wrap gap-2">
              {SETUP_COST_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`px-3 py-1.5 text-xs rounded-lg border cursor-pointer transition-colors ${
                    setupCostType === opt.value
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="setupCostType"
                    value={opt.value}
                    checked={setupCostType === opt.value}
                    onChange={() => setSetupCostType(opt.value)}
                    className="sr-only"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          {/* 年間維持コスト */}
          <NumericInput
            label="年間維持コスト（税理士費等）"
            value={annualRunningCost}
            min={0}
            max={5_000_000}
            step={10_000}
            onChange={setAnnualRunningCost}
            showSlider={false}
          />

          {/* 介護保険 */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeNursingInsurance}
              onChange={(e) => setIncludeNursingInsurance(e.target.checked)}
              className="accent-blue-600"
            />
            <span className="text-sm text-gray-700">
              介護保険を含める（40〜64歳）
            </span>
          </label>
        </div>
      </div>
    </SectionCard>
  );
}
