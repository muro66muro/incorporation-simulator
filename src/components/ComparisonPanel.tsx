import { SectionCard } from "./shared/SectionCard";
import { SoleProprietorColumn } from "./SoleProprietorColumn";
import { CorporationColumn } from "./CorporationColumn";

export function ComparisonPanel() {
  return (
    <SectionCard>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">税金・社会保険の内訳</h2>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-8">
        <SoleProprietorColumn />
        <div className="hidden lg:block border-l border-gray-200" />
        <CorporationColumn />
      </div>
    </SectionCard>
  );
}
