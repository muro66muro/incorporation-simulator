import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceDot,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useStore } from "../store";
import { formatYen } from "../lib/format";
import { SectionCard } from "./shared/SectionCard";

function formatAxisYen(value: number): string {
  if (value >= 10_000) {
    return `${Math.round(value / 10_000)}万`;
  }
  return `${value}`;
}

export function OptimizationChart() {
  const opt = useStore((s) => s.optimizationResult);
  const officerCompensation = useStore((s) => s.officerCompensation);

  if (opt.dataPoints.length === 0) {
    return (
      <SectionCard>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">
          役員報酬 vs トータル負担
        </h2>
        <p className="text-sm text-gray-500">
          利益がないため最適化グラフを表示できません
        </p>
      </SectionCard>
    );
  }

  return (
    <SectionCard>
      <h2 className="text-lg font-semibold text-gray-800 mb-3">
        役員報酬 vs トータル負担
      </h2>
      <p className="text-xs text-gray-400 mb-4">
        横軸: 役員報酬額 / 縦軸: トータル負担（税金+社保+設立費+維持費）
      </p>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart
          data={opt.dataPoints}
          margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="officerCompensation"
            tickFormatter={formatAxisYen}
            tick={{ fontSize: 12 }}
            label={{
              value: "役員報酬",
              position: "insideBottomRight",
              offset: -5,
              fontSize: 12,
            }}
          />
          <YAxis
            tickFormatter={formatAxisYen}
            tick={{ fontSize: 12 }}
            label={{
              value: "トータル負担",
              angle: -90,
              position: "insideLeft",
              offset: 10,
              fontSize: 12,
            }}
          />
          <Tooltip
            formatter={(value) => formatYen(Number(value))}
            labelFormatter={(label) => `役員報酬: ${formatYen(Number(label))}`}
          />
          <Legend />

          {/* 法人のトータル負担ライン */}
          <Line
            type="monotone"
            dataKey="totalBurden"
            name="法人（トータル負担）"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
          />

          {/* 個人事業主のトータル負担（水平線） */}
          <ReferenceLine
            y={opt.soleProprietorBurden}
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="6 4"
            label={{
              value: `個人事業主: ${formatYen(opt.soleProprietorBurden)}`,
              position: "right",
              fill: "#d97706",
              fontSize: 11,
            }}
          />

          {/* 最適ポイント */}
          <ReferenceDot
            x={opt.optimalCompensation}
            y={opt.optimalTotalBurden}
            r={6}
            fill="#ef4444"
            stroke="#fff"
            strokeWidth={2}
          />

          {/* 現在の報酬位置（垂直線） */}
          <ReferenceLine
            x={officerCompensation}
            stroke="#9ca3af"
            strokeDasharray="3 3"
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-3 rounded-full bg-red-500" />
          最適報酬: {formatYen(opt.optimalCompensation)}（負担: {formatYen(opt.optimalTotalBurden)}）
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-0.5 bg-gray-400" />
          現在の報酬: {formatYen(officerCompensation)}
        </span>
      </div>
    </SectionCard>
  );
}
