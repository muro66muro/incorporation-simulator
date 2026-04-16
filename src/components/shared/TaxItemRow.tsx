import { formatYen } from "../../lib/format";

interface TaxItemRowProps {
  label: string;
  value: number;
  color?: string;
  indent?: boolean;
  bold?: boolean;
}

export function TaxItemRow({
  label,
  value,
  color,
  indent = false,
  bold = false,
}: TaxItemRowProps) {
  return (
    <div
      className={`flex justify-between items-center py-1 ${
        indent ? "pl-4" : ""
      } ${bold ? "font-semibold" : ""}`}
    >
      <span className="flex items-center gap-2 text-sm text-gray-700">
        {color && (
          <span
            className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: color }}
          />
        )}
        {label}
      </span>
      <span className={`text-sm tabular-nums ${bold ? "text-gray-900" : "text-gray-600"}`}>
        {formatYen(value)}
      </span>
    </div>
  );
}
