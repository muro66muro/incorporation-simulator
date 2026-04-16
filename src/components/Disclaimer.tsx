import { SectionCard } from "./shared/SectionCard";

const DISCLAIMERS = [
  "対象: 資本金1,000万円以下の中小普通法人（外形標準課税対象外）",
  "所在地: 東京都を前提（法人住民税率・健保料率は都道府県で異なります）",
  "法人住民税の均等割7万円は資本金1,000万円以下・従業員50人以下の最低区分",
  "役員報酬は定期同額給与（原則年1回のみ変更可能）",
  "法人住民税均等割は赤字でも発生します",
  "法人事業税の損金算入（翌期の法人税ベースへの影響）は単年度比較のため未反映",
  "消費税（インボイス・簡易課税等）は未対応 — 本ツールは直接税+社会保険の比較です",
  "配偶者控除・扶養控除等の各種所得控除は未対応",
  "退職金・配当等の法人からの資金引出方法は未対応",
  "内部留保は法人口座にある資金であり、引出時に追加課税（配当課税等）が発生します",
  "国保は全国概算値（自治体により最大2倍の差があります）",
  "使用人兼務役員の雇用保険適用は未対応",
  "社会保険は協会けんぽ東京都支部の料率を使用",
  "令和6年度（FY2024）準拠（税制改正時に更新が必要です）",
];

export function Disclaimer() {
  return (
    <SectionCard className="bg-amber-50 border-amber-200">
      <h2 className="text-sm font-semibold text-amber-800 mb-2">
        注意事項・前提条件
      </h2>
      <ul className="space-y-1">
        {DISCLAIMERS.map((text, i) => (
          <li key={i} className="text-xs text-amber-700 flex gap-2">
            <span className="flex-shrink-0">•</span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-amber-800 font-semibold mt-3">
        本シミュレーションは概算です。正確な試算は税理士にご相談ください。
      </p>
    </SectionCard>
  );
}
