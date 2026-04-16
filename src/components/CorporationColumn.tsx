import { useStore } from "../store";
import { TaxItemRow } from "./shared/TaxItemRow";

export function CorporationColumn() {
  const inc = useStore((s) => s.incorporationResult);
  const c = inc.corporate;
  const o = inc.officer;

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-800 mb-3">法人</h3>

      {/* 法人税等 */}
      <div className="space-y-0.5">
        <p className="text-xs text-gray-400 mb-1">法人税等</p>
        <TaxItemRow label="法人税" value={c.corporateIncomeTax} color="#ef4444" />
        <TaxItemRow label="地方法人税" value={c.localCorporateTax} color="#dc2626" />
        <TaxItemRow
          label="法人住民税"
          value={c.corporateResidentTax}
          color="#f97316"
        />
        <TaxItemRow
          label="法人事業税"
          value={c.corporateBusinessTax}
          color="#eab308"
        />
        <TaxItemRow
          label="特別法人事業税"
          value={c.specialCorporateBusinessTax}
          color="#d97706"
        />
        <TaxItemRow
          label="社保法人負担"
          value={c.socialInsuranceCorporateShare}
          color="#14b8a6"
        />
        {c.setupCost > 0 && (
          <TaxItemRow label="設立コスト" value={c.setupCost} color="#6b7280" />
        )}
        {c.annualRunningCost > 0 && (
          <TaxItemRow
            label="維持コスト"
            value={c.annualRunningCost}
            color="#9ca3af"
          />
        )}
      </div>

      {/* 役員個人 */}
      <div className="mt-3 space-y-0.5">
        <p className="text-xs text-gray-400 mb-1">役員個人</p>
        <TaxItemRow label="所得税" value={o.incomeTax} color="#3b82f6" />
        <TaxItemRow label="住民税" value={o.residentTax} color="#8b5cf6" />
        <TaxItemRow
          label="健保+厚年"
          value={o.totalPersonalInsurance}
          color="#10b981"
        />
      </div>

      {/* 合計 */}
      <div className="mt-3 pt-3 border-t border-gray-100 space-y-0.5">
        <TaxItemRow label="負担合計" value={inc.totalBurden} bold />
        <TaxItemRow label="個人可処分額" value={inc.personalDisposable} bold />
        {inc.retainedEarnings > 0 && (
          <TaxItemRow label="法人内部留保" value={inc.retainedEarnings} />
        )}
        <TaxItemRow label="経済価値計" value={inc.totalEconomicValue} bold />
      </div>
    </div>
  );
}
