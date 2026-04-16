import { InputPanel } from "./components/InputPanel";
import { ComparisonSummary } from "./components/ComparisonSummary";
import { ComparisonPanel } from "./components/ComparisonPanel";
import { OptimizationChart } from "./components/OptimizationChart";
import { BreakevenDisplay } from "./components/BreakevenDisplay";
import { Disclaimer } from "./components/Disclaimer";

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            法人化シミュレーター
          </h1>
          <p className="text-gray-500 mt-2">
            個人事業主 vs 法人のトータル税負担を比較
          </p>
          <div className="inline-flex items-center gap-2 mt-3 px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-500">
            <span>FY2024（令和6年度）</span>
            <span>•</span>
            <span>東京都</span>
            <span>•</span>
            <span>資本金1,000万以下</span>
          </div>
        </header>

        <div className="space-y-6">
          <InputPanel />
          <ComparisonSummary />
          <ComparisonPanel />
          <OptimizationChart />
          <BreakevenDisplay />
          <Disclaimer />
        </div>

        <footer className="text-center text-xs text-gray-400 mt-8 pb-4">
          令和6年度ベース / 社会保険は協会けんぽ東京都支部の料率 / 国保は全国概算値
        </footer>
      </div>
    </div>
  );
}

export default App;
