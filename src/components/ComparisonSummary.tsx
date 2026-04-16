import { useStore } from "../store";
import { formatYen } from "../lib/format";
import { SectionCard } from "./shared/SectionCard";

function DiffBadge({
  label,
  diff,
  positiveIsBetter,
  note,
}: {
  label: string;
  diff: number;
  positiveIsBetter: boolean;
  note?: string;
}) {
  const isBetter = positiveIsBetter ? diff > 0 : diff < 0;
  const absDiff = Math.abs(diff);
  const sign = diff > 0 ? "+" : diff < 0 ? "-" : "±";

  return (
    <div className="flex-1 min-w-[200px]">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p
        className={`text-lg font-bold ${
          isBetter
            ? "text-green-600"
            : diff === 0
            ? "text-gray-500"
            : "text-red-600"
        }`}
      >
        {sign}
        {formatYen(absDiff)}
      </p>
      <p className="text-xs text-gray-400 mt-0.5">
        {isBetter ? "法人化が有利" : diff === 0 ? "同額" : "個人事業主が有利"}
        {note && ` ${note}`}
      </p>
    </div>
  );
}

export function ComparisonSummary() {
  const cmp = useStore((s) => s.comparisonResult);

  return (
    <SectionCard>
      <h2 className="text-lg font-semibold text-gray-800 mb-3">比較サマリー</h2>
      <div className="flex flex-wrap gap-4">
        <DiffBadge
          label="税・社保負担の差"
          diff={cmp.totalBurdenDiff}
          positiveIsBetter={false}
        />
        <DiffBadge
          label="個人可処分額の差"
          diff={cmp.personalDisposableDiff}
          positiveIsBetter={true}
        />
        <DiffBadge
          label="経済価値の差（内部留保込み）"
          diff={cmp.totalEconomicDiff}
          positiveIsBetter={true}
          note="※引出時に追加課税あり"
        />
      </div>
    </SectionCard>
  );
}
