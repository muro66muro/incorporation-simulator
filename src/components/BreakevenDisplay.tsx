import { useStore } from "../store";
import { formatYen } from "../lib/format";
import { SectionCard } from "./shared/SectionCard";

export function BreakevenDisplay() {
  const opt = useStore((s) => s.optimizationResult);

  return (
    <SectionCard>
      <h2 className="text-lg font-semibold text-gray-800 mb-2">損益分岐点</h2>
      {opt.breakevenRevenue > 0 ? (
        <p className="text-sm text-gray-700">
          税・社会保険料の総負担ベースで、売上約{" "}
          <span className="font-bold text-blue-600">
            {formatYen(opt.breakevenRevenue)}
          </span>{" "}
          以上から法人化が有利になる見込みです。
        </p>
      ) : (
        <p className="text-sm text-gray-500">
          現在の条件では、探索範囲内（〜5,000万円）で法人化が有利になる売上の分岐点が見つかりませんでした。
        </p>
      )}
      <p className="text-xs text-gray-400 mt-2">
        ※最適な役員報酬額での比較。経費・青色区分・事業税率は現在の入力値を使用。
      </p>
    </SectionCard>
  );
}
