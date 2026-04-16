import { useStore } from "../store";
import { TaxItemRow } from "./shared/TaxItemRow";

export function SoleProprietorColumn() {
  const sp = useStore((s) => s.soleProprietorResult);

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-800 mb-3">
        個人事業主
      </h3>

      <div className="space-y-0.5">
        <p className="text-xs text-gray-400 mb-1">税金</p>
        <TaxItemRow label="所得税" value={sp.incomeTax} color="#3b82f6" />
        <TaxItemRow label="住民税" value={sp.residentTax} color="#8b5cf6" />
        <TaxItemRow label="個人事業税" value={sp.businessTax} color="#f59e0b" />
      </div>

      <div className="mt-3 space-y-0.5">
        <p className="text-xs text-gray-400 mb-1">社会保険</p>
        <TaxItemRow
          label="国民健康保険"
          value={sp.socialInsurance.healthInsurance}
          color="#10b981"
        />
        <TaxItemRow
          label="国民年金"
          value={sp.socialInsurance.pension}
          color="#06b6d4"
        />
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 space-y-0.5">
        <TaxItemRow label="負担合計" value={sp.totalBurden} bold />
        <TaxItemRow label="手取り" value={sp.netIncome} bold />
      </div>
    </div>
  );
}
